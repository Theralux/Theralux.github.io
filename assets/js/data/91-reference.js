window.MYSQL_REFERENCE = [
  { name: 'CREATE DATABASE', category: '数据定义', desc: '创建数据库并指定字符集/排序规则', chapter: 'ddl' },
  { name: 'ALTER DATABASE', category: '数据定义', desc: '修改数据库默认字符集或排序规则', chapter: 'ddl' },
  { name: 'DROP DATABASE', category: '数据定义', desc: '删除数据库及其全部对象，不可回滚', chapter: 'ddl' },
  { name: 'CREATE TABLE', category: '数据定义', desc: '建表：列、索引、约束与表选项', chapter: 'ddl' },
  { name: 'ALTER TABLE', category: '数据定义', desc: '增删改列、索引、约束、分区与表选项', chapter: 'ddl' },
  { name: 'DROP TABLE', category: '数据定义', desc: '删除表结构与数据，不可回滚', chapter: 'ddl' },
  { name: 'TRUNCATE TABLE', category: '数据定义', desc: '清空全表、重置自增，属于 DDL', chapter: 'ddl' },
  { name: 'RENAME TABLE', category: '数据定义', desc: '原子地重命名一张或多张表', chapter: 'ddl' },
  { name: 'CREATE TEMPORARY TABLE', category: '数据定义', desc: '创建仅当前会话可见的临时表', chapter: 'views-temp' },
  { name: 'CREATE TABLE ... LIKE', category: '数据定义', desc: '复制表结构、索引，不复制数据与外键', chapter: 'ddl' },
  { name: 'CREATE TABLE ... AS SELECT', category: '数据定义', desc: '按查询结果建表，不复制完整约束', chapter: 'ddl' },
  { name: 'CREATE INDEX', category: '数据定义', desc: '创建普通、唯一、全文、空间或函数索引', chapter: 'indexes-explain' },
  { name: 'DROP INDEX', category: '数据定义', desc: '删除指定索引', chapter: 'indexes-explain' },
  { name: 'CREATE VIEW', category: '数据定义', desc: '创建视图，可指定算法与安全模式', chapter: 'views-temp' },
  { name: 'ALTER VIEW', category: '数据定义', desc: '修改视图定义或属性', chapter: 'views-temp' },
  { name: 'DROP VIEW', category: '数据定义', desc: '删除视图定义，不影响基表', chapter: 'views-temp' },
  { name: 'CREATE TRIGGER', category: '数据定义', desc: '创建 BEFORE/AFTER 行级触发器', chapter: 'stored-programs' },
  { name: 'DROP TRIGGER', category: '数据定义', desc: '删除触发器', chapter: 'stored-programs' },
  { name: 'CREATE PROCEDURE', category: '数据定义', desc: '创建存储过程，支持 IN/OUT/INOUT 参数', chapter: 'stored-programs' },
  { name: 'ALTER PROCEDURE', category: '数据定义', desc: '修改存储过程特性', chapter: 'stored-programs' },
  { name: 'DROP PROCEDURE', category: '数据定义', desc: '删除存储过程', chapter: 'stored-programs' },
  { name: 'CREATE FUNCTION', category: '数据定义', desc: '创建返回标量的存储函数', chapter: 'stored-programs' },
  { name: 'ALTER FUNCTION', category: '数据定义', desc: '修改存储函数特性', chapter: 'stored-programs' },
  { name: 'DROP FUNCTION', category: '数据定义', desc: '删除存储函数', chapter: 'stored-programs' },
  { name: 'CREATE EVENT', category: '数据定义', desc: '创建按计划执行的定时事件', chapter: 'stored-programs' },
  { name: 'ALTER EVENT', category: '数据定义', desc: '修改事件计划、状态或执行体', chapter: 'stored-programs' },
  { name: 'DROP EVENT', category: '数据定义', desc: '删除事件', chapter: 'stored-programs' },
  { name: 'CREATE TABLESPACE', category: '数据定义', desc: '创建通用表空间', chapter: 'administration' },
  { name: 'ALTER TABLESPACE', category: '数据定义', desc: '增删数据文件、修改加密等属性', chapter: 'administration' },
  { name: 'DROP TABLESPACE', category: '数据定义', desc: '删除表空间（需先移除其中对象）', chapter: 'administration' },
  { name: 'CREATE SERVER', category: '数据定义', desc: '定义 FEDERATED 使用的远程服务器', chapter: 'administration' },
  { name: 'ALTER SERVER', category: '数据定义', desc: '修改远程服务器定义', chapter: 'administration' },
  { name: 'DROP SERVER', category: '数据定义', desc: '删除远程服务器定义', chapter: 'administration' },
  { name: 'CREATE LOGFILE GROUP', category: '数据定义', desc: 'NDB Cluster 日志文件组', chapter: 'administration' },
  { name: 'DROP LOGFILE GROUP', category: '数据定义', desc: '删除 NDB 日志文件组', chapter: 'administration' },
  { name: 'CREATE SPATIAL REFERENCE SYSTEM', category: '数据定义', desc: '创建自定义空间参考系（SRID）', chapter: 'json-fulltext-gis' },
  { name: 'DROP SPATIAL REFERENCE SYSTEM', category: '数据定义', desc: '删除自定义 SRID', chapter: 'json-fulltext-gis' },
  { name: 'ALTER INSTANCE', category: '数据定义', desc: '轮转 redo log、重载 TLS、管理 keyring', chapter: 'administration' },

  { name: 'SELECT', category: '数据查询', desc: '查询的核心语句：过滤、分组、连接、排序、窗口', chapter: 'select-basics' },
  { name: 'WITH', category: '数据查询', desc: '公共表表达式（CTE），可递归', chapter: 'subqueries-cte' },
  { name: 'TABLE', category: '数据查询', desc: '等价于 SELECT * FROM 的简写（8.0.19+）', chapter: 'advanced-syntax' },
  { name: 'VALUES', category: '数据查询', desc: '构造行集合（8.0.19+）', chapter: 'advanced-syntax' },
  { name: 'JOIN', category: '数据查询', desc: '内连接、外连接、交叉连接与 LATERAL', chapter: 'joins' },
  { name: 'UNION', category: '数据查询', desc: '并集，默认去重；UNION ALL 保留重复', chapter: 'sets-windows' },
  { name: 'INTERSECT', category: '数据查询', desc: '交集（8.0.31+）', chapter: 'sets-windows' },
  { name: 'EXCEPT', category: '数据查询', desc: '差集（8.0.31+）', chapter: 'sets-windows' },
  { name: 'WINDOW', category: '数据查询', desc: '命名窗口定义，配合 OVER 使用', chapter: 'sets-windows' },
  { name: 'MATCH ... AGAINST', category: '数据查询', desc: '全文检索：自然语言、布尔、查询扩展', chapter: 'json-fulltext-gis' },
  { name: 'JSON_TABLE', category: '数据查询', desc: '把 JSON 数组/对象展开成关系行', chapter: 'json-fulltext-gis' },
  { name: 'EXPLAIN', category: '数据查询', desc: '查看执行计划、分区与访问类型', chapter: 'indexes-explain' },
  { name: 'EXPLAIN ANALYZE', category: '数据查询', desc: '实际执行并输出真实行数与耗时', chapter: 'performance' },
  { name: 'DESCRIBE', category: '数据查询', desc: '查看表结构，或作为 EXPLAIN 别名', chapter: 'ddl' },

  { name: 'INSERT', category: '数据修改', desc: '插入单行、多行或默认值', chapter: 'dml' },
  { name: 'INSERT ... SELECT', category: '数据修改', desc: '把查询结果插入目标表', chapter: 'dml' },
  { name: 'INSERT ... ON DUPLICATE KEY UPDATE', category: '数据修改', desc: '唯一键冲突时更新，实现 UPSERT', chapter: 'dml' },
  { name: 'UPDATE', category: '数据修改', desc: '单表/多表更新，可 ORDER BY LIMIT', chapter: 'dml' },
  { name: 'DELETE', category: '数据修改', desc: '按条件删除行，可 ORDER BY LIMIT', chapter: 'dml' },
  { name: 'REPLACE', category: '数据修改', desc: '冲突时删除旧行再插入，副作用较大', chapter: 'dml' },
  { name: 'LOAD DATA', category: '数据修改', desc: '高速导入 CSV/文本数据', chapter: 'dml' },
  { name: 'LOAD XML', category: '数据修改', desc: '从 XML 文件导入数据', chapter: 'advanced-syntax' },
  { name: 'IMPORT TABLE', category: '数据修改', desc: '导入 InnoDB 表空间与 .cfg 元数据', chapter: 'dml' },
  { name: 'SELECT ... INTO OUTFILE', category: '数据修改', desc: '把查询结果写入服务器端文件', chapter: 'advanced-syntax' },

  { name: 'START TRANSACTION', category: '事务与锁', desc: '开启事务，可指定一致性快照/读写模式', chapter: 'transactions-locks' },
  { name: 'BEGIN', category: '事务与锁', desc: 'START TRANSACTION 的别名', chapter: 'transactions-locks' },
  { name: 'COMMIT', category: '事务与锁', desc: '提交当前事务', chapter: 'transactions-locks' },
  { name: 'ROLLBACK', category: '事务与锁', desc: '回滚当前事务', chapter: 'transactions-locks' },
  { name: 'SAVEPOINT', category: '事务与锁', desc: '设置事务保存点', chapter: 'transactions-locks' },
  { name: 'ROLLBACK TO SAVEPOINT', category: '事务与锁', desc: '回滚到保存点，保留之前的修改', chapter: 'transactions-locks' },
  { name: 'RELEASE SAVEPOINT', category: '事务与锁', desc: '释放保存点', chapter: 'transactions-locks' },
  { name: 'SET TRANSACTION', category: '事务与锁', desc: '设置下一个事务的隔离级别/访问模式', chapter: 'transactions-locks' },
  { name: 'XA', category: '事务与锁', desc: '两阶段分布式事务：START/END/PREPARE/COMMIT', chapter: 'transactions-locks' },
  { name: 'LOCK TABLES', category: '事务与锁', desc: '显式表锁，业务代码通常不应使用', chapter: 'advanced-syntax' },
  { name: 'UNLOCK TABLES', category: '事务与锁', desc: '释放 LOCK TABLES 持有的表锁', chapter: 'advanced-syntax' },
  { name: 'LOCK INSTANCE FOR BACKUP', category: '事务与锁', desc: '备份期间阻止破坏一致性的 DDL', chapter: 'administration' },
  { name: 'UNLOCK INSTANCE', category: '事务与锁', desc: '释放备份实例锁', chapter: 'administration' },

  { name: 'CREATE USER', category: '账号权限', desc: '创建账号，配置认证、过期与锁定', chapter: 'users-privileges' },
  { name: 'ALTER USER', category: '账号权限', desc: '改密码、认证插件、资源限制与锁定状态', chapter: 'users-privileges' },
  { name: 'DROP USER', category: '账号权限', desc: '删除账号及其权限', chapter: 'users-privileges' },
  { name: 'RENAME USER', category: '账号权限', desc: '重命名账号', chapter: 'users-privileges' },
  { name: 'SET PASSWORD', category: '账号权限', desc: '修改账号密码（也支持 ALTER USER）', chapter: 'users-privileges' },
  { name: 'GRANT', category: '账号权限', desc: '按全局/库/表/列/例程授权', chapter: 'users-privileges' },
  { name: 'REVOKE', category: '账号权限', desc: '回收权限', chapter: 'users-privileges' },
  { name: 'CREATE ROLE', category: '账号权限', desc: '创建权限角色', chapter: 'users-privileges' },
  { name: 'DROP ROLE', category: '账号权限', desc: '删除角色', chapter: 'users-privileges' },
  { name: 'SET ROLE', category: '账号权限', desc: '激活当前会话的角色', chapter: 'users-privileges' },
  { name: 'SET DEFAULT ROLE', category: '账号权限', desc: '设置账号登录时自动激活的角色', chapter: 'users-privileges' },

  { name: 'CALL', category: '存储程序', desc: '调用存储过程', chapter: 'stored-programs' },
  { name: 'DECLARE ... HANDLER', category: '存储程序', desc: '声明 CONTINUE/EXIT 异常处理器', chapter: 'stored-programs' },
  { name: 'DECLARE ... CURSOR', category: '存储程序', desc: '声明游标，配合 OPEN/FETCH/CLOSE', chapter: 'stored-programs' },
  { name: 'SIGNAL', category: '存储程序', desc: '主动抛出 SQLSTATE 与错误消息', chapter: 'stored-programs' },
  { name: 'RESIGNAL', category: '存储程序', desc: '在处理器的错误上下文中重新抛出', chapter: 'stored-programs' },
  { name: 'GET DIAGNOSTICS', category: '存储程序', desc: '读取 SQLSTATE、MESSAGE_TEXT 等诊断信息', chapter: 'advanced-syntax' },
  { name: 'RETURN', category: '存储程序', desc: '从存储函数返回标量值', chapter: 'stored-programs' },
  { name: 'LEAVE / ITERATE', category: '存储程序', desc: '跳出循环 / 进入下一次迭代', chapter: 'stored-programs' },
  { name: 'PREPARE', category: '存储程序', desc: '创建服务端预处理语句', chapter: 'advanced-syntax' },
  { name: 'EXECUTE', category: '存储程序', desc: '执行预处理语句并绑定变量', chapter: 'advanced-syntax' },
  { name: 'DEALLOCATE PREPARE', category: '存储程序', desc: '释放预处理语句', chapter: 'advanced-syntax' },
  { name: 'DO', category: '存储程序', desc: '执行表达式并丢弃结果', chapter: 'advanced-syntax' },
  { name: 'HANDLER', category: '存储程序', desc: '低层逐行读取接口，业务少用', chapter: 'advanced-syntax' },

  { name: 'SHOW', category: '管理运维', desc: '查看库表、变量、状态、进程、复制与日志', chapter: 'administration' },
  { name: 'SET', category: '管理运维', desc: '设置会话/全局变量，PERSIST 持久化', chapter: 'administration' },
  { name: 'FLUSH', category: '管理运维', desc: '刷新表、日志、权限缓存等', chapter: 'administration' },
  { name: 'KILL', category: '管理运维', desc: '终止查询（QUERY）或连接（CONNECTION）', chapter: 'administration' },
  { name: 'ANALYZE TABLE', category: '管理运维', desc: '更新索引统计/直方图', chapter: 'indexes-explain' },
  { name: 'CHECK TABLE', category: '管理运维', desc: '检查表结构与数据一致性', chapter: 'administration' },
  { name: 'OPTIMIZE TABLE', category: '管理运维', desc: '重建表、回收空间，代价较高', chapter: 'administration' },
  { name: 'REPAIR TABLE', category: '管理运维', desc: '修复表（InnoDB 支持有限）', chapter: 'administration' },
  { name: 'CHECKSUM TABLE', category: '管理运维', desc: '计算表校验和', chapter: 'administration' },
  { name: 'RESET', category: '管理运维', desc: '重置复制、二进制日志等状态', chapter: 'administration' },
  { name: 'RESET PERSIST', category: '管理运维', desc: '移除 SET PERSIST 写入的持久化变量', chapter: 'administration' },
  { name: 'BINLOG', category: '管理运维', desc: '由 mysqlbinlog 输出的内部二进制日志语句', chapter: 'administration' },
  { name: 'RESTART', category: '管理运维', desc: '重启 MySQL 实例（8.0.4+）', chapter: 'administration' },
  { name: 'SHUTDOWN', category: '管理运维', desc: '关闭实例', chapter: 'administration' },
  { name: 'INSTALL PLUGIN', category: '管理运维', desc: '安装旧式插件', chapter: 'administration' },
  { name: 'UNINSTALL PLUGIN', category: '管理运维', desc: '卸载插件', chapter: 'administration' },
  { name: 'INSTALL COMPONENT', category: '管理运维', desc: '安装 MySQL 组件', chapter: 'advanced-syntax' },
  { name: 'UNINSTALL COMPONENT', category: '管理运维', desc: '卸载组件', chapter: 'advanced-syntax' },
  { name: 'CREATE RESOURCE GROUP', category: '管理运维', desc: '创建 CPU/线程优先级资源组', chapter: 'advanced-syntax' },
  { name: 'ALTER RESOURCE GROUP', category: '管理运维', desc: '修改资源组', chapter: 'advanced-syntax' },
  { name: 'DROP RESOURCE GROUP', category: '管理运维', desc: '删除资源组', chapter: 'advanced-syntax' },
  { name: 'SET RESOURCE GROUP', category: '管理运维', desc: '把线程绑定到资源组', chapter: 'advanced-syntax' },
  { name: 'CACHE INDEX', category: '管理运维', desc: '把 MyISAM 索引分配到 key cache', chapter: 'administration' },
  { name: 'LOAD INDEX INTO CACHE', category: '管理运维', desc: '预加载索引到缓存', chapter: 'administration' },
  { name: 'HELP', category: '管理运维', desc: '查看服务器端帮助主题', chapter: 'environment' },
  { name: 'USE', category: '管理运维', desc: '切换当前数据库', chapter: 'ddl' },

  { name: 'CHANGE REPLICATION SOURCE TO', category: '复制备份', desc: '配置复制源、账号、GTID 与 SSL', chapter: 'administration' },
  { name: 'CHANGE REPLICATION FILTER', category: '复制备份', desc: '配置库/表级复制过滤', chapter: 'administration' },
  { name: 'START REPLICA', category: '复制备份', desc: '启动复制线程', chapter: 'administration' },
  { name: 'STOP REPLICA', category: '复制备份', desc: '停止复制线程', chapter: 'administration' },
  { name: 'RESET REPLICA', category: '复制备份', desc: '重置复制位点/GTID 状态', chapter: 'administration' },
  { name: 'SHOW REPLICA STATUS', category: '复制备份', desc: '查看复制线程、延迟与错误', chapter: 'administration' },
  { name: 'SHOW BINARY LOGS', category: '复制备份', desc: '列出二进制日志文件与大小', chapter: 'administration' },
  { name: 'SHOW BINLOG EVENTS', category: '复制备份', desc: '查看二进制日志中的事件', chapter: 'administration' },
  { name: 'SHOW RELAYLOG EVENTS', category: '复制备份', desc: '查看中继日志中的事件', chapter: 'administration' },
  { name: 'PURGE BINARY LOGS', category: '复制备份', desc: '按时间/文件清理二进制日志', chapter: 'administration' },
  { name: 'START GROUP_REPLICATION', category: '复制备份', desc: '启动组复制成员', chapter: 'administration' },
  { name: 'STOP GROUP_REPLICATION', category: '复制备份', desc: '停止组复制成员', chapter: 'administration' },
  { name: 'CLONE INSTANCE', category: '复制备份', desc: '从远程实例克隆数据目录', chapter: 'administration' }
];

window.MYSQL_CHEATSHEET = [
  {
    title: 'SELECT 的执行顺序',
    desc: '书写顺序不等于执行顺序。记住这条链路，别名与过滤位置就不会乱。',
    blocks: [
      { type: 'code', sql: 'FROM / JOIN\n  → WHERE\n  → GROUP BY\n  → HAVING\n  → 窗口函数\n  → SELECT\n  → DISTINCT\n  → ORDER BY\n  → LIMIT' },
      { type: 'note', tone: 'tip', title: '一句话', text: 'WHERE 看不到 SELECT 别名；ORDER BY 可以。窗口函数不能直接写在 WHERE 中。' }
    ]
  },
  {
    title: 'JOIN 速查',
    desc: '先确定一行代表什么，再检查连接键是否唯一。',
    blocks: [
      { type: 'table', head: ['写法', '结果'], rows: [
        ['`A JOIN B ON ...`', '两表都匹配'],
        ['`A LEFT JOIN B ON ...`', 'A 全保留，B 缺失补 NULL'],
        ['`A RIGHT JOIN B`', 'B 全保留'],
        ['`A CROSS JOIN B`', '笛卡尔积'],
        ['`LEFT JOIN ... WHERE B.id IS NULL`', '反连接：A 有 B 无'],
        ['`FULL OUTER JOIN`', 'MySQL 不支持，用 UNION 模拟']
      ]},
      { type: 'note', tone: 'warn', title: '外连接', text: '右表条件写在 ON 里才保留左表全部行；写到 WHERE 里会退化为内连接。' }
    ]
  },
  {
    title: 'NULL 与聚合',
    desc: 'NULL 是未知，不是 0，也不是空字符串。',
    blocks: [
      { type: 'list', items: [
        '`= NULL` 永远不成立，用 `IS NULL`；NULL 安全等于是 `<=>`。',
        '`COUNT(*)` 数行；`COUNT(col)` 忽略 NULL；`COUNT(DISTINCT col)` 再去重。',
        '`SUM/AVG/MIN/MAX` 忽略 NULL；AVG 的分母是非 NULL 行数。',
        '`NOT IN` 的子查询含 NULL 会翻车，反连接优先 `NOT EXISTS`。',
        '`COALESCE(a,b,...)` 返回第一个非 NULL；`NULLIF(a,b)` 可用于防除零。'
      ]},
      { type: 'code', sql: 'SELECT COALESCE(SUM(amount), 0) AS total,\n       ROUND(SUM(amount) / NULLIF(COUNT(*), 0), 2) AS avg\nFROM orders;' }
    ]
  },
  {
    title: '窗口函数四种套路',
    desc: '排名、累计、环比、每组 Top-N，覆盖大部分窗口场景。',
    blocks: [
      { type: 'code', sql: '-- 排名\nROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC)\n\n-- 累计\nSUM(amount) OVER (ORDER BY dt, id\n  ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)\n\n-- 环比\nLAG(revenue) OVER (ORDER BY month)\n\n-- 每组 Top-N 外层筛 rn\nWITH ranked AS (\n  SELECT *, ROW_NUMBER() OVER (\n    PARTITION BY category_id ORDER BY price DESC\n  ) AS rn FROM products\n)\nSELECT * FROM ranked WHERE rn <= 3;' },
      { type: 'note', tone: 'warn', title: '帧', text: '带 ORDER BY 的默认帧到 CURRENT ROW；`LAST_VALUE` 要取最后一行必须写显式帧。MySQL 不支持 GROUPS/EXCLUDE 帧。' }
    ]
  },
  {
    title: '建表类型速选',
    desc: '类型是表设计的地基：金额精确、时间带时区、文本用 utf8mb4。',
    blocks: [
      { type: 'table', head: ['需求', '选择', '备注'], rows: [
        ['自增主键', '`BIGINT UNSIGNED AUTO_INCREMENT`', '大表优先，避免长 UUID'],
        ['金额', '`DECIMAL(12,2)`', '不要 FLOAT/DOUBLE'],
        ['状态', '`TINYINT` / `ENUM`', '频繁变更用 TINYINT + 字典'],
        ['短文本', '`VARCHAR(n)`', '固定长度可用 CHAR'],
        ['长文本', '`TEXT` / `MEDIUMTEXT`', '少放热表，注意索引'],
        ['时间点', '`DATETIME` / `TIMESTAMP`', 'TIMESTAMP 有 2038 限制'],
        ['扩展属性', '`JSON`', '核心关系不要塞 JSON'],
        ['地理坐标', '`POINT SRID 4326`', '经度在前，空间索引需 NOT NULL']
      ]}
    ]
  },
  {
    title: '索引与 EXPLAIN',
    desc: '先看 type/key/rows/Extra，再决定加不加索引。',
    blocks: [
      { type: 'table', head: ['EXPLAIN 信号', '含义'], rows: [
        ['`type=const/eq_ref/ref/range`', '相对较好的访问方式'],
        ['`type=ALL`', '全表扫描，结合表大小判断'],
        ['`key=NULL`', '未使用索引'],
        ['`Using index`', '覆盖索引，可能无需回表'],
        ['`Using filesort`', '额外排序，不一定慢'],
        ['`Using temporary`', '内部临时表，检查 GROUP BY/UNION'],
        ['`Using index condition`', '索引条件下推（ICP）']
      ]},
      { type: 'code', sql: '-- 联合索引：等值在前，范围/排序在后\nALTER TABLE orders\n  ADD INDEX idx_status_created (status, created_at);\n\n-- 避免列上函数\nWHERE created_at >= \'2026-01-01\'\n  AND created_at <  \'2026-02-01\'' },
      { type: 'note', tone: 'warn', title: '失效', text: '函数包列、隐式类型转换、前导通配符、跳过最左列，都会让普通索引失效。' }
    ]
  },
  {
    title: '事务与隔离',
    desc: '短事务、固定加锁顺序、可重试，是并发稳定的三件套。',
    blocks: [
      { type: 'table', head: ['隔离级别', '脏读', '不可重复读', '幻读'], rows: [
        ['READ UNCOMMITTED', '可能', '可能', '可能'],
        ['READ COMMITTED', '否', '可能', '可能'],
        ['REPEATABLE READ', '否', '否', 'InnoDB 大幅避免'],
        ['SERIALIZABLE', '否', '否', '否']
      ]},
      { type: 'code', sql: 'START TRANSACTION;\nSELECT stock FROM products WHERE id = 1 FOR UPDATE;\nUPDATE products SET stock = stock - 1 WHERE id = 1 AND stock > 0;\nCOMMIT;' },
      { type: 'note', tone: 'danger', title: 'DDL', text: 'ALTER/CREATE/DROP 会隐式提交当前事务且不能回滚；死锁要回滚整个事务后重试。' }
    ]
  },
  {
    title: '账号与权限',
    desc: '应用账号只给需要的库表权限，禁止 root 直连业务。',
    blocks: [
      { type: 'code', sql: "CREATE USER 'app'@'10.%' IDENTIFIED BY 'Str0ng-Pass!';\nGRANT SELECT, INSERT, UPDATE, DELETE\n  ON shop_db.orders TO 'app'@'10.%';\n\nREVOKE DELETE ON shop_db.orders FROM 'app'@'10.%';\nSHOW GRANTS FOR 'app'@'10.%';" },
      { type: 'list', items: [
        '`WITH GRANT OPTION` 允许转授权限，除 DBA 外不要给。',
        '角色授权后需要 `SET DEFAULT ROLE` 或 `SET ROLE` 才生效。',
        '`FLUSH PRIVILEGES` 只在直接改系统表后需要。',
        '防注入靠参数化，不靠手工转义；动态标识符用白名单。'
      ]}
    ]
  },
  {
    title: 'JSON 与全文',
    desc: 'JSON 适合扩展属性，全文适合文本搜索；核心关系仍用普通表。',
    blocks: [
      { type: 'code', sql: "-- 读取\nSELECT profile->>'$.gender' AS gender,\n       JSON_LENGTH(profile->'$.tags') AS tags\nFROM users;\n\n-- 筛选\nWHERE JSON_CONTAINS(profile->'$.tags', '\"数码\"')\n\n-- 展开\nJOIN JSON_TABLE(profile, '$.tags[*]'\n  COLUMNS (tag VARCHAR(20) PATH '$')) AS jt\n\n-- 中文全文\nALTER TABLE products ADD FULLTEXT INDEX ft_name (name)\n  WITH PARSER ngram;" },
      { type: 'note', tone: 'info', title: '索引', text: '固定路径用生成列 + 普通索引；数组用多值索引。直接对 JSON 列做函数过滤通常无法走索引。' }
    ]
  },
  {
    title: '日期与字符串函数',
    desc: '高频函数按“我想做什么”记，不要背完整签名。',
    blocks: [
      { type: 'table', head: ['目标', '函数'], rows: [
        ['拼接', '`CONCAT` / `CONCAT_WS`'],
        ['截取', '`SUBSTRING` / `LEFT` / `RIGHT`'],
        ['按分隔符取', '`SUBSTRING_INDEX`'],
        ['长度', '`CHAR_LENGTH`（字符）/ `LENGTH`（字节）'],
        ['补零', '`LPAD` / `RPAD`'],
        ['当前时间', '`NOW()` / `CURDATE()` / `UTC_TIMESTAMP()`'],
        ['加减时间', '`DATE_ADD` / `DATE_SUB`'],
        ['时间差', '`DATEDIFF`（天）/ `TIMESTAMPDIFF`（指定单位）'],
        ['格式化', '`DATE_FORMAT` / `STR_TO_DATE`'],
        ['月份最后一天', '`LAST_DAY`']
      ]}
    ]
  },
  {
    title: '语句地图 A–Z',
    desc: '完整语句清单见「语法索引」页，可按分类和关键词筛选。',
    blocks: [
      { type: 'table', head: ['族', '代表'], rows: [
        ['DDL', 'CREATE / ALTER / DROP / TRUNCATE / RENAME / INDEX / VIEW / TRIGGER / PROCEDURE / FUNCTION / EVENT / USER / ROLE'],
        ['DQL', 'SELECT / WITH / TABLE / VALUES / JOIN / UNION / INTERSECT / EXCEPT / WINDOW'],
        ['DML', 'INSERT / UPDATE / DELETE / REPLACE / LOAD DATA / LOAD XML'],
        ['TCL', 'START TRANSACTION / COMMIT / ROLLBACK / SAVEPOINT / XA'],
        ['DCL', 'CREATE USER / GRANT / REVOKE / CREATE ROLE / SET ROLE'],
        ['管理', 'SHOW / SET / EXPLAIN / ANALYZE / CHECK / OPTIMIZE / KILL / FLUSH / CLONE'],
        ['复制', 'CHANGE REPLICATION SOURCE TO / START REPLICA / SHOW REPLICA STATUS']
      ]},
      { type: 'note', tone: 'tip', title: '打印建议', text: '按 Ctrl/Cmd + P 打印本页，侧边栏与按钮会自动隐藏；展开的答案也会一并打印。' }
    ]
  }
];
