(function () {
  'use strict';
  window.MYSQL_CHAPTERS = window.MYSQL_CHAPTERS || [];

  window.MYSQL_CHAPTERS.push(
    {
      id: 'transactions-locks',
      num: '15',
      unit: 'advanced',
      title: '事务与锁',
      subtitle: '转账不能只写两条 UPDATE。事务边界、隔离级别、快照读、锁定读、死锁重试，决定并发下数据是否可信。这一章把 ACID 落到可执行语句上。',
      level: '进阶',
      minutes: 55,
      objectives: [
        '正确使用 START TRANSACTION、COMMIT、ROLLBACK 与 SAVEPOINT',
        '区分四种隔离级别与脏读/不可重复读/幻读',
        '使用 FOR UPDATE、FOR SHARE、NOWAIT、SKIP LOCKED',
        '定位死锁并设计可重试的事务'
      ],
      sections: [
        {
          id: 'acid',
          title: '事务与 ACID',
          blocks: [
            { type: 'p', text: '事务是一组要么全部成功、要么全部失败的操作。InnoDB 通过 undo/redo、锁与 MVCC 提供 ACID：原子性、一致性、隔离性、持久性。' },
            { type: 'code', caption: '转账：事务的基本形状', sql: "START TRANSACTION;\n\nUPDATE accounts SET balance = balance - 100 WHERE id = 1 AND balance >= 100;\n-- 检查影响行数是否为 1；若为 0，说明余额不足\n\nUPDATE accounts SET balance = balance + 100 WHERE id = 2;\n\nCOMMIT;\n-- 任一步失败或校验不通过时执行 ROLLBACK;" },
            { type: 'p', text: 'MySQL 默认 `autocommit=1`，每条语句自动提交。执行 `START TRANSACTION` 后，autocommit 暂时被挂起，直到 COMMIT/ROLLBACK。' },
            { type: 'code', caption: '保存点：部分回滚', sql: 'START TRANSACTION;\n\nINSERT INTO reviews (product_id, user_id, rating, content)\nVALUES (1, 6, 5, \'第一段写入\');\n\nSAVEPOINT after_review;\n\nUPDATE users SET points = points + 10 WHERE id = 6;\n\nROLLBACK TO SAVEPOINT after_review;\n-- 用户积分更新被撤销，评论插入保留\n\nCOMMIT;' },
            { type: 'table', caption: '会隐式提交的语句（部分）', head: ['类别', '示例'], rows: [
              ['DDL', '`CREATE`、`ALTER`、`DROP`、`TRUNCATE`、`RENAME`'],
              ['账号与权限', '`CREATE USER`、`GRANT`、`REVOKE`'],
              ['锁表', '`LOCK TABLES`、`UNLOCK TABLES`'],
              ['管理', '`FLUSH`、`RESET`、`ANALYZE TABLE`'],
              ['事务控制', '再次 `START TRANSACTION` 会隐式提交前一个']
            ]},
            { type: 'note', tone: 'danger', title: 'DDL 不能回滚', text: '在事务中执行 `ALTER TABLE` 会隐式提交之前的所有修改，且 DDL 本身无法回滚。 migration 脚本要把 DDL 与 DML 分开评估。' }
          ]
        },
        {
          id: 'isolation',
          title: '隔离级别与并发现象',
          blocks: [
            { type: 'table', caption: '四种隔离级别', head: ['级别', '脏读', '不可重复读', '幻读', 'MySQL 默认'], rows: [
              ['READ UNCOMMITTED', '可能', '可能', '可能', '否'],
              ['READ COMMITTED', '不可能', '可能', '可能', '否'],
              ['REPEATABLE READ', '不可能', '不可能', 'InnoDB 用 MVCC/间隙锁大幅避免', '是'],
              ['SERIALIZABLE', '不可能', '不可能', '不可能', '否；并发最低']
            ]},
            { type: 'p', text: 'InnoDB 默认 `REPEATABLE READ`。普通 SELECT 是快照读，使用事务第一次读建立的一致性视图；`UPDATE`、`DELETE`、`SELECT ... FOR UPDATE` 是当前读，会读最新已提交版本并加锁。' },
            { type: 'code', caption: '查看与设置隔离级别', sql: "SELECT @@transaction_isolation;\n\n-- 影响当前会话后续的所有事务\nSET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED;\n\n-- 只影响下一个事务\nSET TRANSACTION ISOLATION LEVEL SERIALIZABLE;\nSTART TRANSACTION;" },
            { type: 'code', caption: '同一事务内两次快照读', sql: 'START TRANSACTION;\n\nSELECT points FROM users WHERE id = 1; -- 1200\n-- 另一个会话提交 UPDATE users SET points = 9999 WHERE id = 1;\nSELECT points FROM users WHERE id = 1; -- REPEATABLE READ 下仍是 1200\n\nCOMMIT;' },
            { type: 'note', tone: 'info', title: '快照读与当前读', text: '同一个事务里，普通 SELECT 可能看到旧快照，而 `SELECT ... FOR UPDATE` 看到最新数据。混用时容易产生“查到的和改的不是同一版”的错觉，明确每一步的读类型。' }
          ]
        },
        {
          id: 'locking-reads',
          title: '锁定读：FOR UPDATE 与 FOR SHARE',
          blocks: [
            { type: 'p', text: '普通 SELECT 不加锁。要在事务中锁定选中的行，使用 `FOR UPDATE`（排他锁）或 `FOR SHARE`（共享锁，8.0 语法，旧版为 `LOCK IN SHARE MODE`）。' },
            { type: 'code', caption: '锁定库存行再判断', sql: "START TRANSACTION;\n\nSELECT stock\nFROM products\nWHERE id = 1\nFOR UPDATE;\n\n-- 在应用层判断 stock >= 1\nUPDATE products SET stock = stock - 1 WHERE id = 1;\n\nCOMMIT;" },
            { type: 'code', caption: 'NOWAIT 与 SKIP LOCKED', sql: "-- 拿不到锁立即报错，不等待\nSELECT * FROM orders WHERE status = 'pending' FOR UPDATE NOWAIT;\n\n-- 跳过已被其他事务锁定的行，适合任务队列\nSELECT id FROM orders\nWHERE status = 'pending'\nORDER BY id\nLIMIT 10\nFOR UPDATE SKIP LOCKED;" },
            { type: 'table', caption: '锁等待选项', head: ['选项', '行为', '适用'], rows: [
              ['默认', '等待 `innodb_lock_wait_timeout`', '一般业务'],
              ['`NOWAIT`', '立即返回错误', '不能阻塞的接口'],
              ['`SKIP LOCKED`', '跳过锁定行', '队列消费、批处理'],
              ['`FOR SHARE`', '共享锁，其他事务可读不可改', '读后依赖数据不变']
            ]},
            { type: 'note', tone: 'warn', title: '锁的范围取决于索引', text: '`FOR UPDATE` 在唯一索引等值命中时锁单行；若条件列无索引，可能扫描并锁定大量行，甚至接近表锁。锁定读之前先看执行计划。' }
          ]
        },
        {
          id: 'deadlocks',
          title: '死锁：检测、分析、重试',
          blocks: [
            { type: 'p', text: '两个事务互相等待对方持有的锁，就形成死锁。InnoDB 会自动检测并回滚其中一个事务，报 `Deadlock found when trying to get lock`。这不是数据库 bug，而是并发设计需要处理的正常异常。' },
            { type: 'code', caption: '死锁现场', sql: '-- 会话 A\nSTART TRANSACTION;\nUPDATE accounts SET balance = balance - 10 WHERE id = 1;\nUPDATE accounts SET balance = balance + 10 WHERE id = 2;\n\n-- 会话 B（几乎同时）\nSTART TRANSACTION;\nUPDATE accounts SET balance = balance - 10 WHERE id = 2;\nUPDATE accounts SET balance = balance + 10 WHERE id = 1;' },
            { type: 'code', caption: '查看最近一次死锁', sql: 'SHOW ENGINE INNODB STATUS\\G\n\n-- 关注 LATEST DETECTED DEADLOCK 段：\n-- 两个事务分别持有什么锁、等待什么锁、最后执行的 SQL' },
            { type: 'list', ordered: true, items: [
              '**统一加锁顺序**：所有事务按相同顺序访问资源，例如先小 ID 后大 ID。',
              '**缩短事务**：不要在事务中做网络调用、等待用户输入或大批量计算。',
              '**减少锁范围**：用主键/唯一索引定位，避免无索引条件。',
              '**一次锁定必要行**：用 `SELECT ... FOR UPDATE` 明确锁定，而不是多次零散更新。',
              '**应用层重试**：捕获死锁错误后回滚并重试整个事务，指数退避，限制次数。'
            ]},
            { type: 'note', tone: 'danger', title: '不要只重试最后一条语句', text: '死锁回滚的是整个事务。捕获错误后必须从 `START TRANSACTION` 重新执行全部步骤，并保证操作幂等（例如用唯一键或版本号防重复）。' }
          ]
        },
        {
          id: 'long-transactions',
          title: '长事务、MVCC 与 XA',
          blocks: [
            { type: 'p', text: '长事务会阻止 undo 清理，导致 history list 增长、表空间膨胀，并让快照读看到很旧的数据。它还持有锁、增加死锁概率、放大主从延迟。' },
            { type: 'code', caption: '找出长事务', sql: "SELECT trx_id, trx_state, trx_started,\n       TIMESTAMPDIFF(SECOND, trx_started, NOW()) AS seconds,\n       trx_mysql_thread_id, trx_query\nFROM information_schema.INNODB_TRX\nORDER BY trx_started;" },
            { type: 'p', text: '跨多个数据库资源的强一致事务可以用 XA。XA 分 prepare 与 commit 两阶段，复杂度高，通常只在异构系统必须强一致时使用。' },
            { type: 'code', caption: 'XA 事务骨架', sql: "XA START 'xid-001';\nUPDATE accounts SET balance = balance - 100 WHERE id = 1;\nUPDATE accounts SET balance = balance + 100 WHERE id = 2;\nXA END 'xid-001';\nXA PREPARE 'xid-001';\nXA COMMIT 'xid-001';" },
            { type: 'note', tone: 'warn', title: '优先用幂等与补偿', text: '大多数互联网业务不需要 XA。本地事务 + 消息队列 + 幂等消费者 + 补偿任务，通常比分布式事务更容易运维。' }
          ]
        },
        {
          id: 'patterns',
          title: '事务设计模式',
          blocks: [
            { type: 'code', caption: '乐观锁：版本号', sql: "-- 假设 products 表有 version 列（示例库未添加）\nUPDATE products\nSET stock = stock - 1, version = version + 1\nWHERE id = 1 AND stock >= 1 AND version = 7;\n\n-- 影响行数为 0 表示被其他事务改过或库存不足，应用层重试/提示" },
            { type: 'code', caption: '幂等：唯一键防重复', sql: "CREATE TABLE payment_requests (\n  request_id CHAR(36) PRIMARY KEY,\n  order_id BIGINT UNSIGNED NOT NULL,\n  amount DECIMAL(12,2) NOT NULL,\n  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP\n);\n\nINSERT INTO payment_requests (request_id, order_id, amount)\nVALUES ('req-20260305-001', 10, 3699.00)\nON DUPLICATE KEY UPDATE request_id = request_id;" },
            { type: 'list', items: [
              '**短事务**：把非数据库操作移出事务边界。',
              '**明确锁顺序**：批量更新按主键排序。',
              '**幂等键**：支付、消息消费、回调都用唯一业务键防重。',
              '**可重试**：死锁、锁等待超时、连接中断要有重试与告警。',
              '**监控**：长事务、锁等待、死锁次数、复制延迟都要有指标。'
            ]},
            { type: 'note', tone: 'info', title: '默认隔离级别够用吗', text: '大多数 MySQL 业务用默认 REPEATABLE READ 即可。需要 READ COMMITTED 时，要理解间隙锁变化与 binlog 格式影响，不要只改级别不做回归测试。' }
          ]
        }
      ],
      exercises: [
        {
          q: '写一个事务：给账户 1 扣 100 元、账户 2 加 100 元，并保证余额不足时不扣款。',
          level: 2,
          tag: '事务',
          answer: 'START TRANSACTION;\n\nUPDATE accounts\nSET balance = balance - 100\nWHERE id = 1 AND balance >= 100;\n\n-- 应用层检查 ROW_COUNT() = 1，否则 ROLLBACK\nUPDATE accounts\nSET balance = balance + 100\nWHERE id = 2;\n\nCOMMIT;',
          explain: '条件 `balance >= 100` 是并发安全的扣款方式；检查影响行数为 0 就回滚。两个 UPDATE 必须在同一事务中，且中间不要做网络调用。'
        },
        {
          q: '用 SAVEPOINT 实现：插入一条评论后设置保存点，再更新积分；若积分更新失败，只回滚积分。',
          level: 2,
          tag: 'SAVEPOINT',
          answer: 'START TRANSACTION;\n\nINSERT INTO reviews (product_id, user_id, rating, content)\nVALUES (2, 6, 5, \'保存点示例\');\n\nSAVEPOINT after_review;\n\nUPDATE users SET points = points + 10 WHERE id = 6;\n\n-- 若需要撤销积分更新：\nROLLBACK TO SAVEPOINT after_review;\n\nCOMMIT;',
          explain: '`ROLLBACK TO SAVEPOINT` 只撤销保存点之后的修改，不回滚整个事务。保存点不会释放已持有的锁，事务最终仍要 COMMIT/ROLLBACK。'
        },
        {
          q: '把“脏读、不可重复读、幻读”分别对应到隔离级别，并说明 MySQL 默认级别。',
          level: 2,
          tag: '隔离级别',
          answerText: 'READ UNCOMMITTED 允许脏读、不可重复读、幻读；READ COMMITTED 禁止脏读，但允许不可重复读和幻读；REPEATABLE READ 禁止脏读与不可重复读，InnoDB 通过 MVCC 与间隙锁大幅避免幻读；SERIALIZABLE 全部避免但并发最低。MySQL InnoDB 默认 REPEATABLE READ。',
          explain: '隔离级别的定义是“最低保证”，具体行为还受存储引擎、锁与查询类型影响。普通 SELECT 是快照读，锁定读是当前读。'
        },
        {
          q: '写一个任务队列取件查询：从 pending 订单中取 10 条并锁定，跳过已被其他消费者锁定的行。',
          level: 3,
          tag: 'SKIP LOCKED',
          answer: "START TRANSACTION;\n\nSELECT id, order_no\nFROM orders\nWHERE status = 'pending'\nORDER BY id\nLIMIT 10\nFOR UPDATE SKIP LOCKED;\n\n-- 处理订单后 UPDATE ... SET status = 'paid' ...\nCOMMIT;",
          explain: '`SKIP LOCKED` 避免多个消费者互相等待，适合队列型任务。必须配合事务：提交后锁释放，其他消费者才能看到这些行。'
        },
        {
          q: '事务 A 先锁行 1 再锁行 2，事务 B 先锁行 2 再锁行 1，会发生什么？如何降低概率？',
          level: 2,
          tag: '死锁',
          answerText: '可能形成死锁：A 持有行 1 等行 2，B 持有行 2 等行 1。InnoDB 检测到后会回滚其中一个事务并报 1213。降低概率：所有事务按相同顺序（如主键升序）加锁、缩短事务、用索引缩小锁范围，并在应用层捕获死锁后重试整个事务。',
          explain: '死锁不可能完全消灭，只能降低概率并优雅处理。重试必须从 START TRANSACTION 开始，不能只重试报错的那条 UPDATE。'
        },
        {
          q: '查询当前运行超过 60 秒的事务，列出事务 ID、开始时间、线程 ID 和 SQL。',
          level: 3,
          tag: '监控',
          answer: 'SELECT trx_id, trx_started,\n       TIMESTAMPDIFF(SECOND, trx_started, NOW()) AS seconds,\n       trx_mysql_thread_id, trx_query\nFROM information_schema.INNODB_TRX\nWHERE TIMESTAMPDIFF(SECOND, trx_started, NOW()) > 60\nORDER BY trx_started;',
          explain: '`INNODB_TRX` 显示当前活跃事务。`trx_query` 可能为 NULL（事务空闲但未提交），这类“空长事务”同样会阻塞 purge，需要结合 PROCESSLIST 处理。'
        }
      ]
    },

    {
      id: 'users-privileges',
      num: '16',
      unit: 'advanced',
      title: '用户、角色与权限',
      subtitle: '数据库安全的第一道门不是防火墙，而是账号权限。这一章从 CREATE USER 到 GRANT、角色、动态权限，再到最小权限与防注入。',
      level: '进阶',
      minutes: 45,
      objectives: [
        '创建、修改、锁定与删除数据库账号',
        '按库、表、列授予和回收权限',
        '用角色批量管理权限并设置默认角色',
        '落实最小权限与防 SQL 注入'
      ],
      sections: [
        {
          id: 'accounts',
          title: '账号：创建、认证与锁定',
          blocks: [
            { type: 'p', text: 'MySQL 账号由“用户名 + 主机”组成，`app@10.%` 与 `app@localhost` 是两个不同账号。认证插件决定密码如何校验，8.0 默认 `caching_sha2_password`，8.4 默认禁用 `mysql_native_password`。' },
            { type: 'code', kind: 'syntax', caption: '账号 DDL', sql: "CREATE USER [IF NOT EXISTS] 'user'@'host'\n  IDENTIFIED BY 'password'\n  [PASSWORD EXPIRE ...]\n  [ACCOUNT LOCK | UNLOCK];\n\nALTER USER 'user'@'host' IDENTIFIED BY 'new_password';\nRENAME USER 'old'@'host' TO 'new'@'host';\nDROP USER 'user'@'host';" },
            { type: 'code', caption: '创建应用账号与只读账号', sql: "CREATE USER 'shop_app'@'10.%' IDENTIFIED BY 'Str0ng-Passw0rd!'\n  PASSWORD EXPIRE INTERVAL 180 DAY;\n\nCREATE USER 'shop_ro'@'10.%' IDENTIFIED BY 'An0ther-Str0ng-Pass!';" },
            { type: 'p', text: '不要用 `%` 作为生产应用账号的主机通配，除非网络层已经严格限制。`%` 表示任意主机，账号一旦泄露，攻击面更大。' },
            { type: 'note', tone: 'danger', title: '不要把密码写进脚本或历史记录', text: '命令行 `-p密码` 会出现在进程列表和 shell 历史。使用交互式 `-p`、`mysql_config_editor` 或密钥管理服务。应用配置中的密码也应加密存储并定期轮换。' }
          ]
        },
        {
          id: 'grants',
          title: 'GRANT / REVOKE：权限的粒度',
          blocks: [
            { type: 'table', caption: '权限层级', head: ['层级', '语法示例', '适用'], rows: [
              ['全局', '`GRANT PROCESS ON *.* TO ...`', '运维账号'],
              ['数据库', '`GRANT SELECT ON shop_db.* TO ...`', '只读账号'],
              ['表', '`GRANT SELECT, INSERT ON shop_db.orders TO ...`', '细粒度业务账号'],
              ['列', '`GRANT SELECT (id, status) ON shop_db.orders TO ...`', '敏感字段隔离'],
              ['例程', '`GRANT EXECUTE ON PROCEDURE shop_db.p TO ...`', '存储过程'],
              ['角色', '`GRANT analyst TO ...`', '批量权限']
            ]},
            { type: 'code', caption: '按最小权限授权', sql: "GRANT SELECT, INSERT, UPDATE, DELETE\n  ON shop_db.orders TO 'shop_app'@'10.%';\n\nGRANT SELECT, INSERT, UPDATE\n  ON shop_db.order_items TO 'shop_app'@'10.%';\n\nGRANT SELECT\n  ON shop_db.* TO 'shop_ro'@'10.%';\n\nFLUSH PRIVILEGES; -- 通常不必要，GRANT 已即时生效" },
            { type: 'code', caption: '查看与回收权限', sql: "SHOW GRANTS FOR 'shop_app'@'10.%';\n\nREVOKE DELETE ON shop_db.orders FROM 'shop_app'@'10.%';\n\n-- 回收全部权限但保留账号\nREVOKE ALL PRIVILEGES, GRANT OPTION FROM 'shop_app'@'10.%';" },
            { type: 'p', text: '`FLUSH PRIVILEGES` 只在直接修改 `mysql` 系统表后需要，正常 GRANT/REVOKE 会立即生效。不要把它当成“让权限生效”的万能命令。' },
            { type: 'note', tone: 'warn', title: 'GRANT OPTION 很危险', text: '`WITH GRANT OPTION` 允许被授权者继续把权限授予别人，可能造成权限扩散。除 DBA 外不要授予，且要定期审计 `SHOW GRANTS`。' }
          ]
        },
        {
          id: 'roles',
          title: '角色：把权限打包',
          blocks: [
            { type: 'p', text: '角色是“可以授予账号的权限集合”。MySQL 8.0 原生支持角色，适合给开发、分析师、只读服务分配不同权限包。' },
            { type: 'code', caption: '创建角色并分配', sql: "CREATE ROLE 'role_readonly', 'role_analyst';\n\nGRANT SELECT ON shop_db.* TO 'role_readonly';\nGRANT SELECT ON shop_db.* TO 'role_analyst';\nGRANT EXECUTE ON PROCEDURE shop_db.add_points TO 'role_analyst';\n\nGRANT 'role_readonly' TO 'shop_ro'@'10.%';\nGRANT 'role_analyst' TO 'analyst'@'10.%';" },
            { type: 'code', caption: '默认角色与激活', sql: "SET DEFAULT ROLE 'role_readonly' TO 'shop_ro'@'10.%';\n\n-- 当前会话激活角色\nSET ROLE 'role_analyst';\nSELECT CURRENT_ROLE();\n\n-- 查看角色授权\nSHOW GRANTS FOR 'analyst'@'10.%' USING 'role_analyst';" },
            { type: 'p', text: '角色授权不会自动激活，默认角色在登录时生效。`mandatory_roles` 可以强制所有账号拥有某些角色，适合统一审计/只读权限，但配置要非常谨慎。' },
            { type: 'note', tone: 'info', title: '动态权限', text: 'MySQL 8.0 引入动态权限（如 `SYSTEM_VARIABLES_ADMIN`、`CONNECTION_ADMIN`），比 `SUPER` 更细。能用动态权限就不要给 `SUPER`。' }
          ]
        },
        {
          id: 'security',
          title: '最小权限与防注入',
          blocks: [
            { type: 'list', ordered: true, items: [
              '**应用账号只拥有所需库表权限**，不要用 root 连接业务。',
              '**读写分离账号**：报表只读账号禁止写；后台任务账号单独授权。',
              '**限制来源主机**：优先内网网段，不用 `%`。',
              '**强制 TLS**：`REQUIRE SSL` 或 `REQUIRE X509`，避免明文传输。',
              '**密码策略**：长度、复杂度、过期与失败锁定，使用 `validate_password` 组件。',
              '**审计**：定期导出账号权限，检查离职账号、测试账号与多余 GRANT。'
            ]},
            { type: 'code', caption: '要求 SSL 的账号', sql: "ALTER USER 'shop_app'@'10.%' REQUIRE SSL;\n\n-- 查看连接是否加密\nSHOW STATUS LIKE 'Ssl_cipher';" },
            { type: 'p', text: '防 SQL 注入的第一原则是**不要把用户输入拼进 SQL**。使用应用层参数化查询（预处理语句），让驱动把参数作为值发送，而不是 SQL 文本。' },
            { type: 'code', caption: '服务端预处理语句', sql: "PREPARE stmt FROM 'SELECT id, username FROM users WHERE id = ?';\nSET @uid = 1;\nEXECUTE stmt USING @uid;\nDEALLOCATE PREPARE stmt;" },
            { type: 'note', tone: 'danger', title: '预处理语句不是万能', text: '表名、列名、ORDER BY 方向不能作为普通参数绑定。动态标识符要用白名单映射，绝不能直接拼接用户输入。' }
          ]
        },
        {
          id: 'operations',
          title: '账号运维与审计',
          blocks: [
            { type: 'code', caption: '账号状态与权限清单', sql: "SELECT user, host, account_locked, password_expired, plugin\nFROM mysql.user\nORDER BY user, host;\n\nSELECT GRANTEE, PRIVILEGE_TYPE, TABLE_SCHEMA, TABLE_NAME\nFROM information_schema.SCHEMA_PRIVILEGES\nWHERE GRANTEE LIKE \"'shop_%'\";" },
            { type: 'code', caption: '修改密码与解锁', sql: "ALTER USER 'shop_app'@'10.%' IDENTIFIED BY 'New-Str0ng-Pass!';\nALTER USER 'shop_app'@'10.%' ACCOUNT UNLOCK;\nALTER USER 'shop_app'@'10.%' PASSWORD EXPIRE;" },
            { type: 'p', text: '定期做权限复核：谁有 `SUPER`/`SYSTEM_USER`、谁有 `WITH GRANT OPTION`、哪些账号从不登录、哪些账号来源是 `%`。把结果纳入变更流程，而不是等审计时临时查。' },
            { type: 'note', tone: 'warn', title: '系统表不是日常接口', text: '`mysql.user` 的结构可能随版本变化，直接 UPDATE 风险很高。优先用 `ALTER USER`、`GRANT`、`REVOKE` 等受支持语句。' }
          ]
        }
      ],
      exercises: [
        {
          q: '创建一个只能从 `10.%` 网段登录的应用账号 `shop_app`，并授予 shop_db 中 orders 和 order_items 的增删改查权限。',
          level: 2,
          tag: '账号',
          answer: "CREATE USER 'shop_app'@'10.%' IDENTIFIED BY 'Str0ng-Passw0rd!';\n\nGRANT SELECT, INSERT, UPDATE, DELETE\n  ON shop_db.orders TO 'shop_app'@'10.%';\nGRANT SELECT, INSERT, UPDATE, DELETE\n  ON shop_db.order_items TO 'shop_app'@'10.%';",
          explain: '按表授权比 `shop_db.*` 更小。生产密码应由密钥管理系统生成并轮换；示例密码不要复用。'
        },
        {
          q: '创建一个只读账号 `shop_ro`，只能查询 shop_db 所有表，并要求使用 SSL。',
          level: 2,
          tag: '只读',
          answer: "CREATE USER 'shop_ro'@'10.%' IDENTIFIED BY 'An0ther-Str0ng-Pass!'\n  REQUIRE SSL;\n\nGRANT SELECT ON shop_db.* TO 'shop_ro'@'10.%';",
          explain: '`REQUIRE SSL` 强制加密连接；若客户端不支持 TLS 会连接失败。只读账号只保留 `SELECT`，不要再授予写权限或管理权限。'
        },
        {
          q: '创建角色 `role_analyst`，授予 shop_db 的 SELECT 权限和存储过程 `add_points` 的执行权限，并分配给用户 `analyst`。',
          level: 2,
          tag: '角色',
          answer: "CREATE ROLE 'role_analyst';\n\nGRANT SELECT ON shop_db.* TO 'role_analyst';\nGRANT EXECUTE ON PROCEDURE shop_db.add_points TO 'role_analyst';\n\nGRANT 'role_analyst' TO 'analyst'@'10.%';\nSET DEFAULT ROLE 'role_analyst' TO 'analyst'@'10.%';",
          explain: '角色权限在激活后生效；`SET DEFAULT ROLE` 让登录时自动激活。查看时用 `SHOW GRANTS FOR ... USING ...` 展开角色权限。'
        },
        {
          q: '回收 `shop_app` 对 orders 的 DELETE 权限，并确认剩余权限。',
          level: 1,
          tag: 'REVOKE',
          answer: "REVOKE DELETE ON shop_db.orders FROM 'shop_app'@'10.%';\nSHOW GRANTS FOR 'shop_app'@'10.%';",
          explain: '`REVOKE` 只回收指定权限，不影响账号与其他授权。修改后让应用做一次删除操作验证会被拒绝，避免“以为回收了”。'
        },
        {
          q: '如何检查一个账号有没有 `WITH GRANT OPTION`？',
          level: 2,
          tag: '审计',
          answer: "SHOW GRANTS FOR 'shop_app'@'10.%';\n\n-- 输出中出现 WITH GRANT OPTION 即表示可转授权限\nSELECT GRANTEE, PRIVILEGE_TYPE, IS_GRANTABLE\nFROM information_schema.USER_PRIVILEGES\nWHERE GRANTEE = \"'shop_app'@'10.%'\";",
          explain: '`IS_GRANTABLE = YES` 表示该权限可继续授予他人。DBA 应定期审计所有带 GRANT OPTION 的账号。'
        },
        {
          q: '为什么“把用户输入拼接进 SQL”即使做了转义仍然危险？正确做法是什么？',
          level: 2,
          tag: '安全',
          answerText: '手工转义容易漏掉字符集、引号、注释、数字上下文等边界，攻击者仍可能构造注入。正确做法是使用参数化查询/预处理语句，把 SQL 结构与数据分离；标识符（表名、列名、排序方向）无法参数化时，用白名单映射，绝不直接拼接。',
          explain: 'ORM 也不是自动安全：拼接原生 SQL、`ORDER BY ${...}`、动态表名仍可能注入。安全边界在于“数据永不进入 SQL 语法结构”。'
        }
      ]
    },

    {
      id: 'json-fulltext-gis',
      num: '17',
      unit: 'advanced',
      title: 'JSON、全文检索与 GIS',
      subtitle: '三类“非普通标量”的数据：JSON 存灵活结构，FULLTEXT 做文本搜索，空间类型处理坐标与距离。重点不是函数数量，而是知道何时不该用它们。',
      level: '进阶',
      minutes: 50,
      objectives: [
        '用 JSON 路径与函数读写、筛选、展开 JSON',
        '用生成列与多值索引给 JSON 加速',
        '用 FULLTEXT 与 ngram 做中文搜索',
        '用空间类型与 ST_Distance_Sphere 计算距离'
      ],
      sections: [
        {
          id: 'json-basics',
          title: 'JSON 类型与路径',
          blocks: [
            { type: 'p', text: 'MySQL 的 `JSON` 列会校验格式，并以二进制内部格式存储。路径以 `$` 开头：`$.key` 取对象字段，`$[0]` 取数组元素，`$[*]` 匹配数组全部元素。' },
            { type: 'code', caption: 'JSON 读取', sql: "SELECT id, username,\n       profile->'$.gender' AS gender_json,\n       profile->>'$.gender' AS gender_text,\n       profile->'$.tags' AS tags_json,\n       JSON_LENGTH(profile->'$.tags') AS tag_count\nFROM users\nWHERE profile IS NOT NULL\nORDER BY id;" },
            { type: 'table', caption: '常用 JSON 函数', head: ['函数', '作用'], rows: [
              ['`JSON_EXTRACT(doc,path)`', '提取 JSON 值；`->` 是简写'],
              ['`JSON_UNQUOTE(json)`', '去掉 JSON 字符串引号；`->>` 是组合简写'],
              ['`JSON_SET` / `JSON_INSERT` / `JSON_REPLACE`', '设置 / 仅插入 / 仅替换'],
              ['`JSON_REMOVE(doc,path)`', '删除路径'],
              ['`JSON_CONTAINS(doc,val[,path])`', '是否包含某个 JSON 值'],
              ['`JSON_CONTAINS_PATH`', '路径是否存在'],
              ['`JSON_KEYS` / `JSON_LENGTH` / `JSON_TYPE`', '键 / 长度 / 类型'],
              ['`JSON_MERGE_PATCH`', 'RFC 7396 合并（后者覆盖）'],
              ['`JSON_MERGE_PRESERVE`', '保留重复键的旧式合并'],
              ['`JSON_TABLE`', '把 JSON 展开成关系行']
            ]},
            { type: 'code', caption: '更新 JSON：只改一个字段', sql: "SELECT JSON_SET(profile,\n                 '$.gender', 'F',\n                 '$.vip', TRUE\n       ) AS updated_profile\nFROM users WHERE id = 1;\n\nUPDATE users\nSET profile = JSON_SET(profile, '$.city_tier', 1)\nWHERE id = 1;" },
            { type: 'note', tone: 'warn', title: 'JSON 不等于免设计', text: '把订单、用户、商品全塞进一个 JSON 列，会失去外键、约束、类型校验和高效 JOIN。JSON 适合扩展属性与半结构化数据，核心关系仍应拆表。' }
          ]
        },
        {
          id: 'json-index',
          title: '给 JSON 建索引与 JSON_TABLE',
          blocks: [
            { type: 'p', text: '直接对 JSON 列建普通索引通常不可行。常用两种加速方式：为固定路径创建生成列并建索引；或对数组使用多值索引（8.0.17+）。' },
            { type: 'code', caption: '生成列 + 普通索引', sql: "ALTER TABLE users\n  ADD COLUMN gender VARCHAR(1)\n    GENERATED ALWAYS AS (profile->>'$.gender') VIRTUAL,\n  ADD INDEX idx_users_gender (gender);\n\nSELECT id, username FROM users WHERE gender = 'F';" },
            { type: 'code', caption: '多值索引', sql: "ALTER TABLE users\n  ADD INDEX idx_users_tags\n    ((CAST(profile->'$.tags' AS CHAR(20) ARRAY)));\n\nSELECT id, username\nFROM users\nWHERE JSON_CONTAINS(profile->'$.tags', '\"数码\"');\n\n-- 也可用 MEMBER OF\nSELECT id FROM users\nWHERE '数码' MEMBER OF (profile->'$.tags');" },
            { type: 'code', caption: 'JSON_TABLE 展开数组', sql: "SELECT u.id, u.username, jt.tag\nFROM users AS u\nJOIN JSON_TABLE(\n  u.profile,\n  '$.tags[*]' COLUMNS (\n    tag VARCHAR(20) PATH '$'\n  )\n) AS jt ON TRUE\nWHERE u.id IN (1, 2, 3)\nORDER BY u.id, jt.tag;" },
            { type: 'note', tone: 'info', title: '多值索引的代价', text: '多值索引会为数组中的每个元素建立索引项，写入放大的程度取决于数组长度。数组元素很多或更新频繁时，先评估写成本。' }
          ]
        },
        {
          id: 'fulltext',
          title: 'FULLTEXT：文本检索',
          blocks: [
            { type: 'p', text: '`FULLTEXT` 索引支持 `MATCH(col) AGAINST(query)` 的自然语言模式、布尔模式和查询扩展模式。InnoDB 从 MySQL 5.6 起支持全文索引。' },
            { type: 'code', caption: '创建全文索引并查询', sql: "ALTER TABLE products\n  ADD FULLTEXT INDEX ft_products_name (name);\n\nSELECT name,\n       MATCH(name) AGAINST('手机') AS relevance\nFROM products\nWHERE MATCH(name) AGAINST('手机')\nORDER BY relevance DESC;" },
            { type: 'p', text: '默认解析器对中文按空格/标点分词，中文连续文本往往效果差。使用 ngram 解析器按 n 元组切分，适合中文；`ngram_token_size` 默认 2。' },
            { type: 'code', caption: '中文 ngram 全文索引', sql: "ALTER TABLE products\n  ADD FULLTEXT INDEX ft_products_name_ngram (name)\n  WITH PARSER ngram;\n\nSELECT name\nFROM products\nWHERE MATCH(name) AGAINST('手机' IN BOOLEAN MODE);" },
            { type: 'table', caption: '布尔模式操作符', head: ['操作符', '含义'], rows: [
              ['`+word`', '必须包含'],
              ['`-word`', '必须不包含'],
              ['`word*`', '前缀匹配'],
              ['`\"exact phrase\"`', '短语匹配'],
              ['`>word` / `<word`', '提高 / 降低相关性'],
              ['`(a b)`', '分组']
            ]},
            { type: 'note', tone: 'warn', title: '全文索引不是 LIKE 的替代品', text: '短词、停用词、分词方式都会影响结果。搜索产品名用 FULLTEXT 可能合适，精确编码匹配仍应用普通索引或 `=`。' }
          ]
        },
        {
          id: 'gis',
          title: '空间类型与距离计算',
          blocks: [
            { type: 'p', text: 'MySQL 支持 `GEOMETRY`、`POINT`、`LINESTRING`、`POLYGON` 等空间类型。空间数据可以带 SRID（空间参考系），常见经纬度使用 EPSG:4326。' },
            { type: 'code', caption: '空间表与邻近查询', sql: "CREATE TABLE stores (\n  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,\n  name VARCHAR(80) NOT NULL,\n  location POINT NOT NULL SRID 4326,\n  SPATIAL INDEX sp_stores_location (location)\n) ENGINE=InnoDB;\n\nINSERT INTO stores (name, location) VALUES\n  ('上海店', ST_GeomFromText('POINT(121.4737 31.2304)', 4326)),\n  ('北京店', ST_GeomFromText('POINT(116.4074 39.9042)', 4326));\n\nSELECT name,\n       ST_Distance_Sphere(location,\n         ST_GeomFromText('POINT(121.47 31.23)', 4326)) AS meters\nFROM stores\nORDER BY meters\nLIMIT 3;" },
            { type: 'table', caption: '常用空间函数', head: ['函数', '作用'], rows: [
              ['`ST_GeomFromText(wkt[,srid])`', '从 WKT 创建几何'],
              ['`ST_AsText(g)`', '转 WKT'],
              ['`ST_SRID(g)`', '读取/校验 SRID'],
              ['`ST_Distance(a,b)`', '平面距离（按 SRID 单位）'],
              ['`ST_Distance_Sphere(a,b)`', '球面距离，米'],
              ['`ST_Contains` / `ST_Within`', '包含 / 位于内部'],
              ['`ST_Intersects`', '是否相交'],
              ['`ST_Buffer(g,d)`', '缓冲区']
            ]},
            { type: 'note', tone: 'info', title: '空间索引的前提', text: '空间索引要求列 `NOT NULL`。InnoDB 与 MyISAM 都支持空间索引，新项目应使用 InnoDB。纬度/经度顺序不要写反：WKT 是 `POINT(lon lat)`，经度在前。' }
          ]
        },
        {
          id: 'choosing',
          title: '三种类型的选型边界',
          blocks: [
            { type: 'table', caption: '什么时候用', head: ['数据类型', '适合', '不适合'], rows: [
              ['JSON', '扩展属性、事件载荷、稀疏字段', '核心关系、频繁 JOIN、强约束'],
              ['FULLTEXT', '文章/商品名搜索、相关性排序', '精确编码、短词、复杂业务过滤'],
              ['GIS', '附近门店、围栏、距离排序', '普通经纬度展示、无需空间查询']
            ]},
            { type: 'p', text: '三者都可以和普通列共存：JSON 生成列可以索引，全文索引可与普通 WHERE 组合，空间索引可先做边界框过滤再精确算距离。不要为了一个功能把整张表改成 JSON。' },
            { type: 'note', tone: 'tip', title: '先量数据，再选方案', text: '数据量小的时候，`LIKE` 和全表计算距离都能跑；数据量大时，才需要全文索引、空间索引与生成列。选型要基于查询模式与增长预期。' }
          ]
        }
      ],
      exercises: [
        {
          q: '查询 alice（id=1）的性别、标签数组和标签数量。',
          level: 1,
          tag: 'JSON',
          answer: "SELECT username,\n       profile->>'$.gender' AS gender,\n       profile->'$.tags' AS tags,\n       JSON_LENGTH(profile->'$.tags') AS tag_count\nFROM users\nWHERE id = 1;",
          result: 'alice | F | ["数码", "阅读"] | 2',
          explain: '`->>` 返回去引号的文本，`->` 返回 JSON 值。`JSON_LENGTH` 对数组返回元素个数，对对象返回键数。'
        },
        {
          q: '找出标签中包含“数码”的用户。',
          level: 2,
          tag: 'JSON 筛选',
          answer: "SELECT id, username\nFROM users\nWHERE JSON_CONTAINS(profile->'$.tags', '\"数码\"');",
          result: 'alice、carol、henry',
          explain: '`JSON_CONTAINS` 的候选值必须是合法 JSON：字符串要写成 `"数码"`（带双引号）。也可以使用 `\'数码\' MEMBER OF (profile->\'$.tags\')`。'
        },
        {
          q: '用 JSON_SET 给用户 7 的 profile 增加 `vip: true`，并返回修改后的结果（不落库）。',
          level: 2,
          tag: 'JSON 更新',
          answer: "SELECT JSON_SET(profile, '$.vip', TRUE) AS updated\nFROM users\nWHERE id = 7;",
          result: '新增 "vip": true，其余字段保留',
          explain: '`JSON_SET` 会新增不存在路径或覆盖存在路径。要真正保存需 `UPDATE users SET profile = JSON_SET(...)`；`JSON_INSERT` 只在路径不存在时插入。'
        },
        {
          q: '用 JSON_TABLE 统计每位用户有多少个标签（包含没有标签的用户）。',
          level: 3,
          tag: 'JSON_TABLE',
          answer: "SELECT u.id, u.username, COUNT(jt.tag) AS tag_count\nFROM users AS u\nLEFT JOIN JSON_TABLE(\n  u.profile,\n  '$.tags[*]' COLUMNS (tag VARCHAR(20) PATH '$')\n) AS jt ON TRUE\nGROUP BY u.id, u.username\nORDER BY u.id;",
          result: 'alice 2、bob 1、carol 2、dave 1、erin 1、frank 0、grace 2、henry 2',
          explain: '`JSON_TABLE` 把数组展开成行，`LEFT JOIN` 保留没有 profile/tags 的用户，`COUNT(jt.tag)` 对空值计 0。'
        },
        {
          q: '为 products.name 创建 ngram 全文索引，并搜索包含“手机”的商品。',
          level: 2,
          tag: '全文检索',
          answer: "ALTER TABLE products\n  ADD FULLTEXT INDEX ft_products_name_ngram (name)\n  WITH PARSER ngram;\n\nSELECT name\nFROM products\nWHERE MATCH(name) AGAINST('手机' IN BOOLEAN MODE);",
          result: '星尘 X1 手机、轻羽 A2 手机',
          explain: 'ngram 解析器适合中文。已存在同名全文索引时先删除；`ngram_token_size` 会影响可搜索的最小词长。'
        },
        {
          q: '创建 stores 表并插入上海、北京两个坐标，查询距离上海人民广场最近的店（米）。',
          level: 3,
          tag: 'GIS',
          answer: "CREATE TABLE stores (\n  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,\n  name VARCHAR(80) NOT NULL,\n  location POINT NOT NULL SRID 4326,\n  SPATIAL INDEX sp_stores_location (location)\n) ENGINE=InnoDB;\n\nINSERT INTO stores (name, location) VALUES\n  ('上海店', ST_GeomFromText('POINT(121.4737 31.2304)', 4326)),\n  ('北京店', ST_GeomFromText('POINT(116.4074 39.9042)', 4326));\n\nSELECT name,\n       ST_Distance_Sphere(location,\n         ST_GeomFromText('POINT(121.47 31.23)', 4326)) AS meters\nFROM stores\nORDER BY meters\nLIMIT 1;",
          result: '上海店，距离约几百米',
          explain: '`ST_Distance_Sphere` 返回米；WKT 坐标顺序是经度在前、纬度在后。生产环境还可用 `ST_Within` 先做外接矩形过滤，再用距离排序。'
        }
      ]
    },

    {
      id: 'administration',
      num: '18',
      unit: 'advanced',
      title: '管理与运维',
      subtitle: '会写 SQL 只是开始。还要能看进程、查状态、做备份、读复制延迟、升级版本。这一章把 SHOW、information_schema、备份恢复与复制串起来。',
      level: '进阶',
      minutes: 55,
      objectives: [
        '用 SHOW 与系统库定位实例状态',
        '安全终止会话与维护表',
        '设计逻辑备份、物理备份与 PITR',
        '检查复制状态并理解 GTID'
      ],
      sections: [
        {
          id: 'show',
          title: 'SHOW 与系统变量',
          blocks: [
            { type: 'table', caption: '高频 SHOW 命令', head: ['命令', '用途'], rows: [
              ['`SHOW DATABASES` / `SHOW TABLES`', '库表清单'],
              ['`SHOW CREATE TABLE t`', '完整建表语句'],
              ['`SHOW INDEX FROM t`', '索引与基数'],
              ['`SHOW PROCESSLIST`', '当前连接与执行语句'],
              ['`SHOW STATUS LIKE ...`', '运行状态计数器'],
              ['`SHOW VARIABLES LIKE ...`', '配置变量'],
              ['`SHOW ENGINE INNODB STATUS`', 'InnoDB 引擎状态、死锁'],
              ['`SHOW WARNINGS` / `SHOW ERRORS`', '上一条语句的告警/错误'],
              ['`SHOW BINARY LOGS`', '二进制日志清单'],
              ['`SHOW REPLICA STATUS`', '复制状态']
            ]},
            { type: 'code', caption: '查看变量与状态', sql: "SHOW VARIABLES LIKE 'max_connections';\nSHOW VARIABLES LIKE 'innodb_buffer_pool_size';\nSHOW STATUS LIKE 'Threads_connected';\nSHOW STATUS LIKE 'Innodb_buffer_pool_read_requests';\n\nSELECT @@version, @@sql_mode, @@time_zone;" },
            { type: 'code', caption: 'SET 的三种作用域', sql: "SET SESSION sql_mode = 'STRICT_TRANS_TABLES';\nSET GLOBAL max_connections = 500;\nSET PERSIST max_connections = 500;       -- 运行时生效并写入 mysqld-auto.cnf\nSET PERSIST_ONLY max_connections = 500;  -- 只写配置，重启后生效\nRESET PERSIST max_connections;" },
            { type: 'note', tone: 'warn', title: 'SET GLOBAL 重启即失效', text: '`SET GLOBAL` 只改运行时值；要持久化用 `SET PERSIST`。但 `PERSIST` 也不是编排工具，生产配置仍应进入配置管理与变更评审。' }
          ]
        },
        {
          id: 'metadata',
          title: 'information_schema、performance_schema 与 sys',
          blocks: [
            { type: 'table', caption: '三个系统库', head: ['库', '内容', '典型用途'], rows: [
              ['`information_schema`', '元数据视图', '表结构、索引、权限、进程、事务'],
              ['`performance_schema`', '性能事件与等待', '语句耗时、锁等待、IO'],
              ['`sys`', '基于前两者的易读视图', '快速诊断、排序后的摘要']
            ]},
            { type: 'code', caption: '表大小与索引大小', sql: "SELECT TABLE_NAME,\n       TABLE_ROWS,\n       ROUND((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024, 2) AS total_mb,\n       ROUND(INDEX_LENGTH / 1024 / 1024, 2) AS index_mb\nFROM information_schema.TABLES\nWHERE TABLE_SCHEMA = 'shop_db'\nORDER BY DATA_LENGTH + INDEX_LENGTH DESC;" },
            { type: 'code', caption: '慢语句摘要与锁等待', sql: 'SELECT DIGEST_TEXT, COUNT_STAR, ROUND(SUM_TIMER_WAIT / 1e12, 2) AS total_seconds\nFROM performance_schema.events_statements_summary_by_digest\nORDER BY SUM_TIMER_WAIT DESC\nLIMIT 10;\n\nSELECT * FROM sys.innodb_lock_waits\\G' },
            { type: 'p', text: '`TABLE_ROWS` 对 InnoDB 是估算值，表大小也可能包含碎片。要精确行数用 `COUNT(*)`；要回收碎片用 `OPTIMIZE TABLE` 或重建表，但要评估锁与空间。' },
            { type: 'note', tone: 'info', title: '性能模式有开销', text: '`performance_schema` 默认开启，采集有少量开销。诊断时用它，不要在生产高峰随意打开所有 instrument 与 consumer。' }
          ]
        },
        {
          id: 'process-maintenance',
          title: '会话、锁与表维护',
          blocks: [
            { type: 'code', caption: '查看并终止会话', sql: "SHOW FULL PROCESSLIST;\n\n-- 只取消当前语句，连接保留\nKILL QUERY 12345;\n\n-- 终止整个连接\nKILL CONNECTION 12345;" },
            { type: 'p', text: '终止连接前先确认 User、Host、db、Time 和 Info。误杀复制线程或长事务可能引发更大的问题；生产环境优先联系业务确认。' },
            { type: 'code', caption: '表维护', sql: "ANALYZE TABLE orders;          -- 更新统计信息\nCHECK TABLE orders;            -- 检查表\nOPTIMIZE TABLE orders;         -- 重建表、回收空间（可能锁表/耗时）\nCHECKSUM TABLE orders;         -- 校验和\n\nFLUSH TABLES;\nFLUSH LOGS;" },
            { type: 'table', caption: '维护命令的代价', head: ['命令', '作用', '风险'], rows: [
              ['`ANALYZE TABLE`', '更新索引统计', '轻量，但大表也有 IO'],
              ['`CHECK TABLE`', '检查一致性', '可能耗时'],
              ['`OPTIMIZE TABLE`', '重建表/回收空间', '大表锁与磁盘空间'],
              ['`REPAIR TABLE`', '修复表', 'InnoDB 支持有限，优先备份'],
              ['`FLUSH TABLES WITH READ LOCK`', '全局读锁', '阻塞写入，备份窗口慎用']
            ]},
            { type: 'note', tone: 'danger', title: 'OPTIMIZE 不是日常任务', text: '频繁 `OPTIMIZE TABLE` 会带来大量 IO 和复制延迟。只有碎片明显、空间需要回收时才做，并准备回滚/维护窗口。' }
          ]
        },
        {
          id: 'backup',
          title: '备份、恢复与 PITR',
          blocks: [
            { type: 'p', text: '备份要回答三个问题：恢复点目标（RPO）、恢复时间目标（RTO）、以及是否在异地保存。逻辑备份便于迁移，物理备份恢复更快；两者都要演练恢复。' },
            { type: 'code', caption: 'mysqldump 一致性逻辑备份', sql: 'mysqldump -u root -p \\\n  --single-transaction \\\n  --routines --triggers --events \\\n  --set-gtid-purged=OFF \\\n  shop_db > shop_db_backup.sql\n\nmysql -u root -p shop_db < shop_db_backup.sql' },
            { type: 'code', caption: 'MySQL Shell 逻辑导出/导入', sql: 'mysqlsh root@localhost:3306 -- util dumpInstance /backup/shop\nmysqlsh root@localhost:3306 -- util loadDump /backup/shop' },
            { type: 'p', text: '`--single-transaction` 通过一致性快照实现 InnoDB 在线备份，但不包括 MyISAM 等非事务表。备份期间要避免 DDL，否则快照可能不一致。' },
            { type: 'code', caption: 'binlog 时间点恢复（PITR）', sql: "mysql -u root -p shop_db < full_backup.sql\n\nmysqlbinlog \\\n  --start-datetime='2026-03-05 09:00:00' \\\n  --stop-datetime='2026-03-05 10:00:00' \\\n  /var/lib/mysql/binlog.000123 | mysql -u root -p shop_db" },
            { type: 'note', tone: 'warn', title: '备份没有恢复演练等于没有备份', text: '定期在隔离环境恢复并校验行数、校验和与关键业务查询。只检查备份文件存在，无法证明能恢复。' }
          ]
        },
        {
          id: 'replication',
          title: '复制：从 source 到 replica',
          blocks: [
            { type: 'p', text: 'MySQL 8.0 使用 source/replica 术语。复制依赖二进制日志：source 写 binlog，replica 的 IO 线程拉取，SQL 线程重放。GTID 让故障切换与位点管理更简单。' },
            { type: 'code', caption: '配置异步复制', sql: "CHANGE REPLICATION SOURCE TO\n  SOURCE_HOST = '10.0.0.12',\n  SOURCE_PORT = 3306,\n  SOURCE_USER = 'repl',\n  SOURCE_PASSWORD = 'Repl-Str0ng-Pass!',\n  SOURCE_AUTO_POSITION = 1,\n  GET_SOURCE_PUBLIC_KEY = 1;\n\nSTART REPLICA;\nSHOW REPLICA STATUS\\G" },
            { type: 'table', caption: '复制状态关键字段', head: ['字段', '含义'], rows: [
              ['`Replica_IO_Running`', 'IO 线程是否运行'],
              ['`Replica_SQL_Running`', 'SQL 线程是否运行'],
              ['`Seconds_Behind_Source`', '估算延迟秒数'],
              ['`Last_IO_Error` / `Last_SQL_Error`', '最近错误'],
              ['`Retrieved_Gtid_Set` / `Executed_Gtid_Set`', 'GTID 进度'],
              ['`Source_Log_File` / `Read_Source_Log_Pos`', '位点信息']
            ]},
            { type: 'code', caption: '半同步与组复制（概念）', sql: "-- 半同步：至少一个 replica 确认收到 binlog 后 source 才提交\nINSTALL PLUGIN rpl_semi_sync_source SONAME 'semisync_source.so';\nSET GLOBAL rpl_semi_sync_source_enabled = ON;\n\n-- 组复制：多节点自动故障转移，需专门配置 group_replication\n-- 详细配置见官方文档，不要直接在生产照抄示例" },
            { type: 'note', tone: 'info', title: '延迟不只看 Seconds_Behind_Source', text: '该字段在长时间无事件时可能为 0，也可能因时钟/并行复制失真。结合 GTID 差距、心跳表与业务延迟监控判断。' }
          ]
        },
        {
          id: 'upgrade',
          title: '升级、克隆与变更安全',
          blocks: [
            { type: 'p', text: '升级前先读目标版本 release notes，使用 MySQL Shell 的升级检查器扫描不兼容项：认证插件、保留字、 removed variables、复制配置与字符集。' },
            { type: 'code', caption: '升级检查', sql: 'mysqlsh -- util checkForServerUpgrade root@localhost:3306 \\\n  --target-version=8.4.0 \\\n  --output-format=JSON' },
            { type: 'code', caption: 'Clone 插件快速建副本', sql: "INSTALL PLUGIN clone SONAME 'mysql_clone.so';\n\nCLONE INSTANCE FROM 'clone_user'@'10.0.0.12':3306\n  IDENTIFIED BY 'Clone-Str0ng-Pass!'\n  REQUIRE SSL;" },
            { type: 'list', ordered: true, items: [
              '**先备份，再升级**：逻辑备份 + 物理备份至少各一份，并验证恢复。',
              '**先只读/影子环境验证**：应用查询、DDL、复制、账号认证全部回归。',
              '**注意 8.4 变化**：`mysql_native_password` 默认禁用、部分参数移除、默认值调整。',
              '**升级后更新统计信息**：`ANALYZE TABLE`，观察执行计划是否变化。',
              '**保留回滚路径**：版本升级通常不可逆，必须准备原版本实例与数据回退方案。'
            ]},
            { type: 'note', tone: 'danger', title: '不要在生产直接跑升级', text: '升级不是一条命令，而是一次变更项目：兼容性评估、演练、窗口、监控、回滚预案缺一不可。' }
          ]
        }
      ],
      exercises: [
        {
          q: '查出当前执行时间超过 30 秒的连接，并写出终止该查询与终止连接的语句。',
          level: 1,
          tag: '进程',
          answer: "SELECT ID, USER, HOST, DB, TIME, STATE, INFO\nFROM information_schema.PROCESSLIST\nWHERE COMMAND <> 'Sleep' AND TIME > 30\nORDER BY TIME DESC;\n\nKILL QUERY 12345;\nKILL CONNECTION 12345;",
          explain: '先确认连接在做什么。`KILL QUERY` 取消当前语句，连接仍在；`KILL CONNECTION` 断开整个会话并回滚其未提交事务。'
        },
        {
          q: '统计 shop_db 中每张表的数据量与索引量（MB），按总大小降序。',
          level: 2,
          tag: '容量',
          answer: "SELECT TABLE_NAME,\n       ROUND(DATA_LENGTH / 1024 / 1024, 2) AS data_mb,\n       ROUND(INDEX_LENGTH / 1024 / 1024, 2) AS index_mb,\n       ROUND((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024, 2) AS total_mb\nFROM information_schema.TABLES\nWHERE TABLE_SCHEMA = 'shop_db'\nORDER BY DATA_LENGTH + INDEX_LENGTH DESC;",
          explain: '这些值是统计信息，可能与实际磁盘占用有偏差。`TABLE_ROWS` 对 InnoDB 也是估算值，不能当精确行数。'
        },
        {
          q: '把 max_connections 临时改为 500，并持久化到配置文件；再撤销该持久化设置。',
          level: 1,
          tag: '变量',
          answer: 'SET PERSIST max_connections = 500;\n-- 撤销持久化\nRESET PERSIST max_connections;',
          explain: '`SET PERSIST` 同时修改运行时值并写入 `mysqld-auto.cnf`；`RESET PERSIST` 移除该持久化项。需要 `SYSTEM_VARIABLES_ADMIN` 权限。'
        },
        {
          q: '写一条 mysqldump 命令，备份 shop_db 的结构、数据、存储程序与事件，并保证 InnoDB 一致性。',
          level: 2,
          tag: '备份',
          answer: 'mysqldump -u root -p \\\n  --single-transaction \\\n  --routines --triggers --events \\\n  --set-gtid-purged=OFF \\\n  shop_db > shop_db_backup.sql',
          explain: '`--single-transaction` 依赖 InnoDB 快照，不锁表；`--routines` 包含过程和函数，`--triggers` 包含触发器，`--events` 包含事件。备份文件要校验并定期恢复演练。'
        },
        {
          q: '描述用全量备份 + binlog 恢复到 2026-03-05 10:00 的步骤。',
          level: 3,
          tag: 'PITR',
          answerText: '先停止写入或切换到维护状态，恢复最近一次全量备份；然后从备份对应的 binlog 位点/时间开始，用 `mysqlbinlog --start-datetime ... --stop-datetime ...` 解析并重放到目标时间；恢复后校验数据、重新开启写入并检查复制。关键是确定备份的起始位点，避免重复或漏放事务。',
          explain: 'PITR 的精度取决于 binlog 是否完整、`sync_binlog` 设置与备份位点。恢复演练必须覆盖“误删表/误更新”等真实故障。'
        },
        {
          q: '复制状态中 `Replica_IO_Running` 为 Connecting、`Last_IO_Error` 有认证错误，下一步怎么查？',
          level: 3,
          tag: '复制',
          answerText: '先看 `SHOW REPLICA STATUS\\G` 的完整错误，确认是网络、DNS、账号密码、SSL 还是认证插件问题；在 replica 上用同一账号手动连接 source 验证；检查 source 的 `repl` 用户主机白名单与 `caching_sha2_password` 公钥配置；修复后 `START REPLICA`。若 GTID 已不一致，不能只重启线程，需要重新同步或重建副本。',
          explain: 'IO 线程负责连接与拉取日志，SQL 线程负责重放。先判断是连接失败还是重放失败，再决定修复方式。'
        }
      ]
    }
  );
})();