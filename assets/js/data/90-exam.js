window.MYSQL_EXAM = {
  title: 'MySQL 综合测验',
  intro: '28 道选择题覆盖查询、连接、窗口、索引、事务、权限、JSON 与分区。不限时，交卷后逐题显示正确答案与解析；最佳成绩会保存在本地。',
  questions: [
    {
      topic: '查询执行',
      q: '下面哪一项最接近 SELECT 语句的逻辑执行顺序？',
      options: [
        'SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT',
        'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT',
        'FROM → GROUP BY → WHERE → HAVING → SELECT → LIMIT → ORDER BY',
        'WHERE → FROM → SELECT → GROUP BY → ORDER BY → HAVING → LIMIT'
      ],
      answer: 1,
      explain: '逻辑上先确定数据源（FROM/JOIN），再 WHERE 过滤行、GROUP BY 分组、HAVING 过滤组，然后计算 SELECT 表达式，最后 ORDER BY 与 LIMIT。这也是 WHERE 看不到 SELECT 别名的原因。'
    },
    {
      topic: 'NULL',
      q: '`SELECT * FROM users WHERE city = NULL;` 通常会返回什么？',
      options: [
        '所有 city 为 NULL 的行',
        '所有 city 不为 NULL 的行',
        '空结果集，因为 NULL 比较结果是 UNKNOWN',
        '语法错误'
      ],
      answer: 2,
      explain: 'NULL 表示未知，`= NULL` 的结果是 UNKNOWN，而 WHERE 只保留 TRUE。判空必须用 `IS NULL`，NULL 安全等于用 `<=>`。'
    },
    {
      topic: '聚合',
      q: 'users 表有 8 行，其中 1 行 city 为 NULL。`SELECT COUNT(*), COUNT(city) FROM users;` 的结果是？',
      options: ['8, 8', '7, 8', '8, 7', '7, 7'],
      answer: 2,
      explain: '`COUNT(*)` 统计所有行数为 8；`COUNT(city)` 忽略 NULL，结果为 7。`COUNT(DISTINCT city)` 还会再去重。'
    },
    {
      topic: '外连接',
      q: '要保留所有用户，只带出他们的已完成订单，正确的写法是？',
      options: [
        '`LEFT JOIN orders o ON o.user_id=u.id WHERE o.status=\'completed\'`',
        '`LEFT JOIN orders o ON o.user_id=u.id AND o.status=\'completed\'`',
        '`INNER JOIN orders o ON o.user_id=u.id AND o.status=\'completed\'`',
        '`LEFT JOIN orders o ON o.user_id=u.id` 且不写任何订单条件'
      ],
      answer: 1,
      explain: '右表条件写在 ON 中，只限制哪些订单参与匹配，左表用户仍全部保留。写在 WHERE 中会过滤掉订单为 NULL 的用户，左连接退化为内连接。'
    },
    {
      topic: 'NULL 陷阱',
      q: '子查询 `SELECT user_id FROM reviews` 的结果包含 NULL 时，`WHERE id NOT IN (...)` 可能？',
      options: [
        '返回所有不在评论中的用户',
        '返回空结果，因为与 NULL 比较得到 UNKNOWN',
        '自动忽略 NULL 并正常工作',
        '报语法错误'
      ],
      answer: 1,
      explain: '`x NOT IN (1, NULL)` 等价于 `x<>1 AND x<>NULL`，后者的结果是 UNKNOWN，导致 WHERE 无法保留该行。反连接优先用 `NOT EXISTS`。'
    },
    {
      topic: '集合运算',
      q: '`UNION` 与 `UNION ALL` 的主要区别是？',
      options: [
        'UNION 只能合并两张表，UNION ALL 可以多张',
        'UNION 去重，UNION ALL 保留重复且通常更快',
        'UNION ALL 会自动排序，UNION 不会',
        '两者完全等价'
      ],
      answer: 1,
      explain: '`UNION` 默认去重，需要额外排序/哈希；`UNION ALL` 直接拼接，保留重复。确定没有重复或允许重复时优先 UNION ALL。'
    },
    {
      topic: '窗口函数',
      q: '薪资为 100、100、90 时，`ROW_NUMBER`、`RANK`、`DENSE_RANK` 的结果分别是？',
      options: [
        '1,2,3 / 1,1,3 / 1,1,2',
        '1,1,2 / 1,1,3 / 1,2,3',
        '1,2,3 / 1,2,3 / 1,2,3',
        '1,1,3 / 1,1,2 / 1,2,3'
      ],
      answer: 0,
      explain: '`ROW_NUMBER` 强制不同序号；`RANK` 并列同名但后续跳号（1,1,3）；`DENSE_RANK` 并列同名且不跳号（1,1,2）。每组只取一条通常用 ROW_NUMBER。'
    },
    {
      topic: '窗口帧',
      q: '`LAST_VALUE(x) OVER (ORDER BY dt)` 默认窗口帧下，通常返回什么？',
      options: [
        '整个分区的最后一行',
        '当前行（因为默认帧到 CURRENT ROW 结束）',
        '分区的第一行',
        '随机一行'
      ],
      answer: 1,
      explain: '有 ORDER BY 时默认帧是 `RANGE UNBOUNDED PRECEDING AND CURRENT ROW`，所以 LAST_VALUE 往往等于当前行。要取分区最后一行，显式指定 `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`。'
    },
    {
      topic: '递归 CTE',
      q: 'MySQL 递归 CTE 必须使用哪个关键字？',
      options: ['WITH RECURSIVE', 'CONNECT BY', 'START WITH', 'RECURSIVE TABLE'],
      answer: 0,
      explain: 'MySQL 使用 `WITH RECURSIVE cte AS (...)`，由锚点查询与递归查询通过 UNION ALL 连接。Oracle 的 CONNECT BY 不适用。'
    },
    {
      topic: 'DML',
      q: '`REPLACE INTO` 在唯一键冲突时的行为是？',
      options: [
        '只更新给出的列，保留其他列旧值',
        '删除冲突旧行再插入新行，未给出的列取默认值',
        '跳过该行并继续',
        '报错并回滚整个事务'
      ],
      answer: 1,
      explain: 'REPLACE 本质是 DELETE + INSERT，未提供的列不会保留旧值，还可能触发触发器、级联删除和自增跳变。部分更新应使用 `ON DUPLICATE KEY UPDATE`。'
    },
    {
      topic: 'DDL',
      q: '关于 `TRUNCATE TABLE`，哪项正确？',
      options: [
        '可带 WHERE 条件',
        '可以回滚',
        '重置 AUTO_INCREMENT，属于 DDL，不能带条件',
        '会逐行触发 DELETE 触发器'
      ],
      answer: 2,
      explain: 'TRUNCATE 删除全部行、保留表结构，重置自增，属于 DDL 不能回滚，也不能带 WHERE。外键引用时可能直接失败。'
    },
    {
      topic: '事务',
      q: '在事务中执行 `ALTER TABLE` 会发生什么？',
      options: [
        'ALTER 可以回滚，事务继续',
        '隐式提交之前的事务，且 DDL 本身不能回滚',
        '自动开启新事务',
        '报错，禁止在事务中执行'
      ],
      answer: 1,
      explain: '大多数 DDL 会隐式提交当前事务。执行 ALTER 前的事务修改会被提交，ALTER 本身也不能通过 ROLLBACK 撤销。'
    },
    {
      topic: '索引结构',
      q: 'InnoDB 二级索引的叶子节点通常存储什么？',
      options: [
        '整行数据',
        '索引列 + 主键值',
        '仅主键值',
        '指向数据文件的绝对偏移'
      ],
      answer: 1,
      explain: '聚簇索引叶子存整行；二级索引叶子存索引列与主键值。查询非覆盖列时要拿主键回聚簇索引查找，称为回表。'
    },
    {
      topic: '联合索引',
      q: '有联合索引 `(a, b, c)`，哪类查询通常最能利用它？',
      options: [
        '只按 b 过滤',
        '按 a 等值、b 范围过滤',
        '只按 c 排序且无 a/b 条件',
        '对 a 使用函数后再过滤'
      ],
      answer: 1,
      explain: '联合索引遵循最左前缀：a 可用，a+b 可用。只查 b、只按 c 排序通常无法使用该索引；对 a 做函数运算也会让索引失效。'
    },
    {
      topic: '索引失效',
      q: '哪条 WHERE 最可能导致 `created_at` 索引无法使用？',
      options: [
        '`created_at >= \'2026-01-01\'`',
        '`created_at BETWEEN \'2026-01-01\' AND \'2026-02-01\'`',
        '`DATE(created_at) = \'2026-01-01\'`',
        '`created_at < \'2026-02-01\'`'
      ],
      answer: 2,
      explain: '对索引列使用函数（DATE）会让 B-Tree 无法按原值定位，通常改为 `>= 当天 AND < 次日` 的范围条件。'
    },
    {
      topic: 'EXPLAIN',
      q: 'EXPLAIN 的 `type` 为 `ALL` 通常表示？',
      options: ['覆盖索引', '全表扫描', '唯一索引等值查找', '使用临时表'],
      answer: 1,
      explain: '`ALL` 表示全表扫描。小表或需要读取大部分行时未必是问题，但大表上应结合 rows、filtered 与真实耗时判断是否缺少合适索引。'
    },
    {
      topic: '覆盖索引',
      q: 'EXPLAIN 的 Extra 出现 `Using index` 通常意味着？',
      options: [
        '使用了覆盖索引，可能无需回表',
        '使用了临时表',
        '进行了文件排序',
        '没有使用任何索引'
      ],
      answer: 0,
      explain: '`Using index` 表示只从索引就能取得所需列，避免回表。它不等于“使用了索引”（那看 key），而是“索引覆盖了查询”。'
    },
    {
      topic: '事务隔离',
      q: 'InnoDB 的默认事务隔离级别是？',
      options: ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'],
      answer: 2,
      explain: 'MySQL InnoDB 默认 REPEATABLE READ。普通 SELECT 使用一致性快照，锁定读使用当前读。'
    },
    {
      topic: '锁',
      q: '`SELECT ... FOR UPDATE` 与普通 SELECT 的关键区别是？',
      options: [
        '普通 SELECT 会加共享锁，FOR UPDATE 不加锁',
        'FOR UPDATE 是当前读并加排他锁，普通 SELECT 通常是不加锁的快照读',
        '两者都加表锁',
        'FOR UPDATE 只能用于 DELETE'
      ],
      answer: 1,
      explain: '普通 SELECT 在 InnoDB 中通常是快照读，不加行锁；FOR UPDATE 读取最新已提交版本并加排他锁，常用于“先锁再改”。'
    },
    {
      topic: '字符集',
      q: '新项目应优先选择哪个字符集以完整支持 emoji 和生僻字？',
      options: ['latin1', 'utf8（即 utf8mb3）', 'utf8mb4', 'binary'],
      answer: 2,
      explain: 'MySQL 的 `utf8` 实际是 `utf8mb3`，最多 3 字节；`utf8mb4` 支持 4 字节 Unicode，包含 emoji。MySQL 8.0 默认已是 utf8mb4。'
    },
    {
      topic: '时间类型',
      q: '关于 DATETIME 与 TIMESTAMP，哪项正确？',
      options: [
        '两者都随时区转换',
        'DATETIME 存字面值，TIMESTAMP 存 UTC 时间点并随时区转换',
        'TIMESTAMP 范围比 DATETIME 大',
        'DATETIME 只能存日期不能存时间'
      ],
      answer: 1,
      explain: 'TIMESTAMP 按会话时区转换，范围到 2038 年；DATETIME 存字面日期时间，不转换，范围更大。跨时区事件常用 TIMESTAMP 或统一存 UTC。'
    },
    {
      topic: 'SQL_MODE',
      q: '`ONLY_FULL_GROUP_BY` 的主要作用是？',
      options: [
        '禁止 GROUP BY',
        '拒绝 SELECT 列表中语义不明确的非聚合列',
        '强制所有列都建索引',
        '禁止使用 HAVING'
      ],
      answer: 1,
      explain: '当 SELECT 中的非聚合列既不在 GROUP BY 中、也不能由分组列函数决定时，查询会被拒绝。它避免“随便返回组内某一行”的不确定结果。'
    },
    {
      topic: 'JSON',
      q: '`profile->\'$.gender\'` 与 `profile->>\'$.gender\'` 的区别是？',
      options: [
        '前者返回 JSON 值（字符串带引号），后者去引号返回文本',
        '两者完全等价',
        '后者只能用于数组',
        '前者会修改 JSON'
      ],
      answer: 0,
      explain: '`->` 等价于 JSON_EXTRACT，返回 JSON 类型；`->>` 还会 JSON_UNQUOTE，返回去引号的文本。比较字符串时通常用后者。'
    },
    {
      topic: '诊断',
      q: '`EXPLAIN ANALYZE` 与 `EXPLAIN` 的关键区别是？',
      options: [
        '前者会实际执行查询并给出真实行数与耗时',
        '前者只能用于 DELETE',
        '后者会执行查询，前者不会',
        '两者都只估算，不执行'
      ],
      answer: 0,
      explain: '普通 EXPLAIN 只显示优化器估算的计划；EXPLAIN ANALYZE（8.0.18+）会执行查询，输出每一步的实际耗时与行数，适合定位估算偏差。'
    },
    {
      topic: '权限',
      q: '`GRANT ... WITH GRANT OPTION` 的含义是？',
      options: [
        '被授权者可以把该权限继续授予其他账号',
        '权限永久有效',
        '只能授予角色',
        '自动获得 SUPER 权限'
      ],
      answer: 0,
      explain: 'WITH GRANT OPTION 允许权限转授，可能造成权限扩散。除 DBA 外通常不应授予，并要定期审计。'
    },
    {
      topic: '角色',
      q: '把角色授予账号后，角色权限一定立即生效吗？',
      options: [
        '一定立即生效',
        '不一定，需要激活角色或设置为默认角色',
        '只有 root 能使用角色',
        '角色只能授予角色，不能授予账号'
      ],
      answer: 1,
      explain: '角色授权后可能处于未激活状态。可用 `SET DEFAULT ROLE` 让登录时自动激活，或在会话中 `SET ROLE`。'
    },
    {
      topic: '全文检索',
      q: '在 MySQL 中做中文全文检索，通常需要哪种解析器？',
      options: ['默认解析器即可', 'ngram 解析器', 'JSON 解析器', 'InnoDB 解析器'],
      answer: 1,
      explain: '默认全文解析器对无空格的中文分词效果有限。InnoDB 支持 `WITH PARSER ngram`，按 n 元组切分，适合中文搜索。'
    },
    {
      topic: '分区',
      q: '关于 InnoDB 分区表，哪项正确？',
      options: [
        '支持任意外键',
        '每个唯一键都必须包含分区列，且不支持外键',
        '分区后不需要索引',
        '分区可以跨实例分布数据'
      ],
      answer: 1,
      explain: 'InnoDB 分区表不支持外键；主键和每个唯一键都必须包含分区列。分区仍在单实例内，不等同于分库分表。'
    }
  ]
};
