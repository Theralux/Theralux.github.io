(function () {
  'use strict';
  window.MYSQL_CHAPTERS = window.MYSQL_CHAPTERS || [];

  window.MYSQL_CHAPTERS.push(
    {
      id: 'performance',
      num: '19',
      unit: 'practice',
      title: '性能优化：从慢查询到稳定吞吐',
      subtitle: '优化不是背 my.cnf，也不是见到 filesort 就加索引。先测量、再定位、再验证：慢日志、执行计划、索引设计、查询改写、表结构与并发控制。',
      level: '实战',
      minutes: 60,
      objectives: [
        '用慢日志、performance_schema 与 EXPLAIN ANALYZE 定位瓶颈',
        '设计覆盖过滤、排序与输出的联合索引',
        '改写深分页、N+1、OR 与函数条件',
        '在表结构、配置与并发之间做取舍'
      ],
      sections: [
        {
          id: 'method',
          title: '优化方法：先测量，再动手',
          blocks: [
            { type: 'p', text: '没有测量的“优化”只是换一种写法。先确定目标：是单条查询延迟、整体 QPS/TP99、复制延迟，还是磁盘/CPU 资源？目标不同，手段完全不同。' },
            { type: 'list', ordered: true, items: [
              '**建立基线**：记录当前 QPS、延迟分位、慢查询数、CPU/IO、缓冲池命中率。',
              '**找最贵的 SQL**：慢日志、`performance_schema`、APM 或云监控。',
              '**看执行计划**：`EXPLAIN` 判断访问方式，`EXPLAIN ANALYZE` 看实际行数与耗时。',
              '**只改一个变量**：索引、SQL、配置分开验证，避免“一起改完不知道谁生效”。',
              '**回归与监控**：确认目标改善，且没有把压力转移到写入或其他查询。'
            ]},
            { type: 'code', caption: '开启慢查询日志', sql: "SET GLOBAL slow_query_log = ON;\nSET GLOBAL long_query_time = 0.5;\nSET GLOBAL log_queries_not_using_indexes = ON;\n\nSHOW VARIABLES LIKE 'slow_query_log_file';\nSHOW VARIABLES LIKE 'long_query_time';" },
            { type: 'note', tone: 'warn', title: '未走索引不等于慢', text: '`log_queries_not_using_indexes` 会把很多小表查询也记录下来。生产环境按需开启、限速或只采样，别让日志本身成为 IO 负担。' }
          ]
        },
        {
          id: 'diagnose',
          title: '诊断工具：从摘要到执行计划',
          blocks: [
            { type: 'code', caption: '按总耗时排序的语句摘要', sql: 'SELECT DIGEST_TEXT,\n       COUNT_STAR,\n       ROUND(SUM_TIMER_WAIT / 1e12, 2) AS total_seconds,\n       ROUND(AVG_TIMER_WAIT / 1e9, 2) AS avg_ms,\n       SUM_ROWS_EXAMINED\nFROM performance_schema.events_statements_summary_by_digest\nORDER BY SUM_TIMER_WAIT DESC\nLIMIT 10;' },
            { type: 'code', caption: 'sys 库的易读视图', sql: 'SELECT * FROM sys.statement_analysis LIMIT 10;\nSELECT * FROM sys.innodb_lock_waits\\G\nSELECT * FROM sys.schema_table_statistics\nORDER BY total_latency DESC LIMIT 10;' },
            { type: 'p', text: '`EXPLAIN` 是估算，`EXPLAIN ANALYZE` 会实际执行并给出每一步的真实行数与耗时（8.0.18+）。对写语句做分析前先确认可以在测试环境执行。' },
            { type: 'code', caption: '对比查询改写前后的实际耗时', sql: 'EXPLAIN ANALYZE\nSELECT o.id, o.order_no\nFROM orders AS o\nWHERE o.status = \'paid\'\nORDER BY o.created_at DESC\nLIMIT 20;' },
            { type: 'note', tone: 'info', title: '优化器跟踪', text: '需要知道“为什么选这个索引”时，可开启 `optimizer_trace` 查看代价模型与候选计划。输出很长，只在定位异常计划时使用。' }
          ]
        },
        {
          id: 'index-design',
          title: '索引设计：过滤、排序、覆盖',
          blocks: [
            { type: 'p', text: '一条查询的索引设计顺序：先满足等值过滤列，再满足范围/排序列，最后考虑把 SELECT 需要的列加入索引形成覆盖。不要为每条 SQL 建一个索引，要合并高频查询的公共前缀。' },
            { type: 'code', caption: '从查询反推索引', sql: "SELECT id, order_no, total_amount\nFROM orders\nWHERE status = 'completed'\n  AND created_at >= '2026-01-01'\nORDER BY created_at DESC\nLIMIT 20;\n\n-- 候选索引：等值(status) + 范围/排序(created_at) + 覆盖输出\nALTER TABLE orders\n  ADD INDEX idx_orders_status_created_amount (status, created_at, total_amount);" },
            { type: 'table', caption: '索引设计检查表', head: ['问题', '判断'], rows: [
              ['过滤列是否在索引最左？', '联合索引必须能用到最左前缀'],
              ['等值列是否在范围列之前？', '通常是；范围列之后无法精确定位'],
              ['排序能否复用索引顺序？', '避免 filesort，注意 ASC/DESC 与多列'],
              ['是否覆盖 SELECT 列？', '覆盖避免回表，但索引更大'],
              ['选择性是否足够？', '低选择性列单独索引收益低'],
              ['写入是否过热？', '索引越多，INSERT/UPDATE 越慢']
            ]},
            { type: 'code', caption: '直方图帮助优化器', sql: 'ANALYZE TABLE orders\n  UPDATE HISTOGRAM ON status, user_id\n  WITH 32 BUCKETS;\n\nSELECT * FROM information_schema.COLUMN_STATISTICS\nWHERE SCHEMA_NAME = \'shop_db\';' },
            { type: 'note', tone: 'warn', title: '索引也会过期', text: '业务查询变化、数据分布变化、版本升级后，旧索引可能变成负担。定期用 `sys.schema_unused_indexes` 与慢查询复盘，而不是只加不删。' }
          ]
        },
        {
          id: 'rewrite',
          title: '查询改写：六类高频问题',
          blocks: [
            { type: 'h3', text: '1. 深分页' },
            { type: 'code', caption: '从 OFFSET 改成游标（keyset）', sql: '-- 越往后越慢：扫描并丢弃前 100000 行\nSELECT * FROM orders ORDER BY id LIMIT 100000, 20;\n\n-- 记住上一页最后一个 id，从它之后取\nSELECT * FROM orders\nWHERE id > 100000\nORDER BY id\nLIMIT 20;' },
            { type: 'h3', text: '2. SELECT *' },
            { type: 'code', caption: '只取需要的列，争取覆盖索引', sql: '-- 可能回表读取大量不需要的列\nSELECT * FROM orders WHERE user_id = 1;\n\n-- 只取展示需要的列\nSELECT id, order_no, total_amount\nFROM orders\nWHERE user_id = 1\nORDER BY created_at DESC;' },
            { type: 'h3', text: '3. 列上函数与隐式转换' },
            { type: 'code', caption: '把运算移到常量侧', sql: "-- 不推荐\nSELECT * FROM orders WHERE DATE(created_at) = '2026-03-05';\n\n-- 推荐\nSELECT * FROM orders\nWHERE created_at >= '2026-03-05'\n  AND created_at < '2026-03-06';" },
            { type: 'h3', text: '4. OR 与 UNION' },
            { type: 'code', caption: 'OR 改写为 UNION ALL（需去重时用 UNION）', sql: 'SELECT id, order_no FROM orders WHERE status = \'paid\'\nUNION ALL\nSELECT id, order_no FROM orders WHERE status = \'shipped\';' },
            { type: 'h3', text: '5. N+1 查询' },
            { type: 'code', caption: '应用层循环改一次 JOIN', sql: 'SELECT o.id, o.order_no, oi.product_id, oi.quantity\nFROM orders AS o\nJOIN order_items AS oi ON oi.order_id = o.id\nWHERE o.user_id = 1\nORDER BY o.id, oi.id;' },
            { type: 'h3', text: '6. COUNT 与存在性判断' },
            { type: 'code', caption: '只判断是否存在时不要 COUNT 全表', sql: '-- 只需要“有没有”\nSELECT EXISTS(\n  SELECT 1 FROM orders WHERE user_id = 1 AND status = \'completed\'\n) AS has_completed;\n\n-- 需要精确总数时才 COUNT(*)\nSELECT COUNT(*) FROM orders WHERE status = \'paid\';' },
            { type: 'note', tone: 'tip', title: '改写后用 EXPLAIN 验证', text: '`OR` 改写、子查询改 JOIN、CTE 改临时表，不一定更快。优化器可能已经把原写法改写得更优；用实际执行计划与耗时说话。' }
          ]
        },
        {
          id: 'schema-config',
          title: '表结构、配置与并发',
          blocks: [
            { type: 'table', caption: '表结构层面的优化', head: ['方向', '做法', '风险'], rows: [
              ['类型', '用最小合适类型、避免大字段热表', '过度压缩增加转换成本'],
              ['范式', '核心关系规范化', '过多 JOIN'],
              ['反范式', '冗余展示字段、汇总表', '一致性维护成本'],
              ['大表', '归档、分区、分库分表', '复杂度与跨分片查询'],
              ['快照', '订单明细保存下单时单价', '存储增加，但审计正确'],
              ['批量', '多行 INSERT、分批 UPDATE', '事务大小与锁范围']
            ]},
            { type: 'code', caption: '查看缓冲池与连接', sql: "SHOW STATUS LIKE 'Innodb_buffer_pool_read_requests';\nSHOW STATUS LIKE 'Innodb_buffer_pool_reads';\nSHOW STATUS LIKE 'Threads_connected';\nSHOW STATUS LIKE 'Threads_running';\nSHOW VARIABLES LIKE 'innodb_buffer_pool_size';\nSHOW VARIABLES LIKE 'max_connections';" },
            { type: 'p', text: '配置没有“万能模板”。缓冲池、redo log、连接数、临时表、刷盘策略都取决于内存、磁盘、读写比例与持久性要求。改配置前先做压测与回滚预案。' },
            { type: 'code', caption: '批量写入，控制事务大小', sql: "INSERT INTO reviews (product_id, user_id, rating, content) VALUES\n  (3, 6, 5, '批量 1'),\n  (4, 6, 5, '批量 2'),\n  (5, 6, 4, '批量 3');\n\n-- 大批量更新分批执行\nUPDATE orders SET discount = discount + 10\nWHERE status = 'paid' AND id BETWEEN 1 AND 1000\nORDER BY id\nLIMIT 200;" },
            { type: 'note', tone: 'danger', title: '不要照抄 my.cnf', text: '网上模板常忽略内存、云盘 IOPS、复制与持久性要求。一个参数在别人机器上快，在你这里可能造成 OOM 或数据丢失。' }
          ]
        },
        {
          id: 'concurrency',
          title: '并发与热点',
          blocks: [
            { type: 'p', text: '高并发下，性能问题常常不是单条 SQL 慢，而是锁竞争、连接池耗尽或热点行更新。先看 `Threads_running`、锁等待和事务长度，再看 SQL。' },
            { type: 'code', caption: '热点库存的两种写法', sql: "-- 直接扣减：同一行串行化\nUPDATE products SET stock = stock - 1\nWHERE id = 1 AND stock > 0;\n\n-- 分桶库存：把一行拆成多行，降低热点\n-- stock_bucket(product_id, bucket_no, stock)\nUPDATE stock_bucket\nSET stock = stock - 1\nWHERE product_id = 1 AND bucket_no = FLOOR(RAND() * 16)\n  AND stock > 0;" },
            { type: 'list', items: [
              '连接池大小要与数据库承载能力匹配，过大反而增加上下文切换。',
              '短事务、按固定顺序加锁，减少死锁。',
              '热点行用排队、分桶、异步合并写来削峰。',
              '批量任务放在低峰期，限制并发与批次大小。',
              '读写分离要接受复制延迟，强一致读走主库。'
            ]},
            { type: 'note', tone: 'info', title: '优化是取舍', text: '加索引提高读性能，降低写性能；反范式减少 JOIN，增加一致性成本；分库分表提升容量，牺牲跨片事务。没有免费的优化。' }
          ]
        }
      ],
      exercises: [
        {
          q: '写出一组命令：开启慢查询日志、阈值设为 0.5 秒、查看慢日志文件路径。',
          level: 1,
          tag: '慢日志',
          answer: "SET GLOBAL slow_query_log = ON;\nSET GLOBAL long_query_time = 0.5;\nSHOW VARIABLES LIKE 'slow_query_log_file';",
          explain: '`long_query_time` 可设为小数；全局修改只影响新连接，当前会话可能仍用旧值。生产环境建议配合日志轮转与采样。'
        },
        {
          q: '把 `SELECT * FROM orders ORDER BY id LIMIT 100000, 20` 改写为基于游标的分页，并说明前提。',
          level: 2,
          tag: '深分页',
          answer: '-- 先取上一页最后一条的 id（假设为 100000）\nSELECT *\nFROM orders\nWHERE id > 100000\nORDER BY id\nLIMIT 20;',
          explain: '前提是排序键唯一且递增（或至少可比较），并且客户端记住上一页最后一条的键。它不能直接跳到任意第 N 页，适合“下一页”式无限滚动。'
        },
        {
          q: '把 `WHERE status = \'paid\' OR status = \'shipped\'` 改写为可能更好利用索引的形式。',
          level: 2,
          tag: 'OR',
          answer: "SELECT id, order_no FROM orders WHERE status = 'paid'\nUNION ALL\nSELECT id, order_no FROM orders WHERE status = 'shipped';",
          explain: '两个分支都能各自使用 status 索引，避免 OR 导致全表扫描。若两个集合可能重叠，用 UNION 去重；确定不重叠时 UNION ALL 更快。'
        },
        {
          q: '一个列表接口先查订单，再在循环里为每条订单查用户，形成 N+1。写出改成一次 JOIN 的查询。',
          level: 2,
          tag: 'N+1',
          answer: 'SELECT o.id, o.order_no, o.total_amount, u.username\nFROM orders AS o\nJOIN users AS u ON u.id = o.user_id\nWHERE o.user_id = 1\nORDER BY o.created_at DESC;',
          explain: '一次 JOIN 取回所需字段，避免 N 次网络往返。若一对多导致行数膨胀，可先分页订单，再用 `WHERE user_id IN (...)` 批量查用户，在应用层组装。'
        },
        {
          q: '为“按 user_id 查最近 20 笔订单，只显示 order_no、total_amount、created_at”设计索引并验证。',
          level: 3,
          tag: '索引设计',
          answer: 'ALTER TABLE orders\n  ADD INDEX idx_orders_user_created_cover\n    (user_id, created_at, order_no, total_amount);\n\nEXPLAIN\nSELECT order_no, total_amount, created_at\nFROM orders\nWHERE user_id = 1\nORDER BY created_at DESC\nLIMIT 20;',
          explain: '`user_id` 等值在前，`created_at` 支持排序，其余列放入索引争取覆盖。索引列顺序与 SELECT 顺序无关，但要把过滤/排序列放前面。'
        },
        {
          q: '为什么“订单明细要保存下单时的 unit_price”，而不是查询时总是关联商品现价？',
          level: 2,
          tag: '表设计',
          answerText: '商品价格会变化，订单是历史事实。若查询时关联商品现价，历史订单金额会被篡改，对账与审计都会出错。`order_items.unit_price` 保存下单时快照，商品表只保存当前售价；这是有意的反范式。',
          explain: '类似的快照还有收货地址、税率、优惠规则。是否冗余取决于“这个值是否必须保持历史不变”，而不是单纯看范式。'
        }
      ]
    },

    {
      id: 'partition-charset',
      num: '20',
      unit: 'practice',
      title: '分区、字符集与 SQL_MODE',
      subtitle: '三个容易被忽略、却会在迁移和生产事故中咬人的主题：分区裁剪与限制、utf8mb4 与排序规则、STRICT/ONLY_FULL_GROUP_BY 等模式。',
      level: '实战',
      minutes: 50,
      objectives: [
        '按 RANGE/LIST/HASH/KEY 设计分区并理解限制',
        '正确配置连接、表与列的字符集和排序规则',
        '理解 TIMESTAMP 与 DATETIME 的时区行为',
        '检查并安全调整 sql_mode'
      ],
      sections: [
        {
          id: 'partition',
          title: '分区：把一张表拆成多个物理段',
          blocks: [
            { type: 'p', text: '分区让一张逻辑表在物理上分成多个分区，查询可以只扫描相关分区（分区裁剪）。它不是分库分表：所有分区仍在同一实例，跨分区查询、事务与锁仍由单机承担。' },
            { type: 'table', caption: '分区类型', head: ['类型', '依据', '示例'], rows: [
              ['`RANGE`', '列值范围', '按年/月归档'],
              ['`LIST`', '枚举值列表', '按地区/状态'],
              ['`HASH`', '哈希取模', '均匀打散'],
              ['`KEY`', 'MySQL 内部哈希', '类似 HASH，支持更多类型'],
              ['`RANGE COLUMNS`', '多列/非整数范围', '按日期列'],
              ['`LIST COLUMNS`', '多列枚举', '按地区组合']
            ]},
            { type: 'code', caption: '按季度做 RANGE 分区', sql: "CREATE TABLE orders_part (\n  id BIGINT UNSIGNED NOT NULL,\n  user_id BIGINT UNSIGNED NOT NULL,\n  order_no CHAR(14) NOT NULL,\n  status ENUM('pending','paid','shipped','completed','cancelled') NOT NULL,\n  total_amount DECIMAL(12,2) NOT NULL,\n  created_at DATETIME NOT NULL,\n  PRIMARY KEY (id, created_at),\n  UNIQUE KEY uk_order_no (order_no, created_at)\n) ENGINE=InnoDB\nPARTITION BY RANGE COLUMNS(created_at) (\n  PARTITION p2025 VALUES LESS THAN ('2026-01-01'),\n  PARTITION p2026q1 VALUES LESS THAN ('2026-04-01'),\n  PARTITION p2026q2 VALUES LESS THAN ('2026-07-01'),\n  PARTITION pmax VALUES LESS THAN (MAXVALUE)\n);" },
            { type: 'code', caption: '分区裁剪与维护', sql: "EXPLAIN\nSELECT * FROM orders_part\nWHERE created_at >= '2026-01-01'\n  AND created_at < '2026-04-01';\n\n-- 在 MAXVALUE 前插入新分区\nALTER TABLE orders_part REORGANIZE PARTITION pmax INTO (\n  PARTITION p2026q3 VALUES LESS THAN ('2026-10-01'),\n  PARTITION pmax VALUES LESS THAN (MAXVALUE)\n);\n\n-- 删除分区会删除该分区数据，不能回滚\nALTER TABLE orders_part DROP PARTITION p2025;" },
            { type: 'note', tone: 'danger', title: '分区的硬限制', text: 'InnoDB 分区表不支持外键；每个唯一键（含主键）都必须包含分区列。因此 `order_no` 的全局唯一性需要额外设计。分区也不能替代索引，裁剪不到的分区仍要扫描。' }
          ]
        },
        {
          id: 'charset',
          title: '字符集与排序规则',
          blocks: [
            { type: 'p', text: '字符集决定“能存哪些字符”，排序规则决定“如何比较与排序”。MySQL 8.0 默认 `utf8mb4` 与 `utf8mb4_0900_ai_ci`：完整 Unicode、大小写不敏感、重音不敏感。' },
            { type: 'code', caption: '查看字符集配置', sql: "SHOW VARIABLES LIKE 'character_set%';\nSHOW VARIABLES LIKE 'collation%';\n\nSHOW CREATE TABLE products\\G\nSHOW FULL COLUMNS FROM products;" },
            { type: 'code', caption: '转换表字符集', sql: "ALTER TABLE products\n  CONVERT TO CHARACTER SET utf8mb4\n  COLLATE utf8mb4_0900_ai_ci;\n\n-- 连接字符集\nSET NAMES utf8mb4 COLLATE utf8mb4_0900_ai_ci;" },
            { type: 'table', caption: '常见排序规则', head: ['排序规则', '大小写', '重音', '用途'], rows: [
              ['`utf8mb4_0900_ai_ci`', '不敏感', '不敏感', '默认，适合大部分业务'],
              ['`utf8mb4_0900_as_cs`', '敏感', '敏感', '区分大小写与重音'],
              ['`utf8mb4_bin`', '按字节比较', '敏感', '精确匹配、哈希/编码'],
              ['`utf8mb4_0900_as_ci`', '不敏感', '敏感', '特殊语言需求']
            ]},
            { type: 'code', caption: '排序规则影响比较结果', sql: "SELECT 'a' = 'A' COLLATE utf8mb4_0900_ai_ci AS ci_eq,\n       'a' = 'A' COLLATE utf8mb4_0900_as_cs AS cs_eq,\n       'é' = 'e' COLLATE utf8mb4_0900_ai_ci AS accent_ci;" },
            { type: 'note', tone: 'warn', title: '排序规则不一致会导致隐式转换', text: 'JOIN 两列排序规则不同可能触发转换、无法使用索引，甚至报 `Illegal mix of collations`。建库时统一字符集，迁移时逐表核对。' }
          ]
        },
        {
          id: 'timezone',
          title: '时区：TIMESTAMP 与 DATETIME 的分工',
          blocks: [
            { type: 'p', text: '`TIMESTAMP` 存储 UTC 时间点，读写时按会话时区转换；`DATETIME` 存储字面日期时间，不做转换。跨时区业务常存 UTC，展示时在应用层或查询中转换。' },
            { type: 'code', caption: '查看与设置会话时区', sql: "SELECT @@system_time_zone, @@session.time_zone, NOW(), UTC_TIMESTAMP();\n\nSET time_zone = '+08:00';\nSELECT NOW(), UTC_TIMESTAMP();\n\nSELECT CONVERT_TZ('2026-03-05 12:00:00', '+08:00', '+00:00') AS utc_time;" },
            { type: 'p', text: '`CONVERT_TZ` 使用命名时区（如 `Asia/Shanghai`）时，需要先导入时区表；使用 `+08:00` 偏移则不依赖。夏令时地区必须用命名时区，固定偏移会出错。' },
            { type: 'code', caption: '同一时间值在 TIMESTAMP 与 DATETIME 中的差异', sql: "SET time_zone = '+08:00';\n\nCREATE TEMPORARY TABLE tz_demo (\n  ts TIMESTAMP NOT NULL,\n  dt DATETIME NOT NULL\n);\nINSERT INTO tz_demo VALUES ('2026-03-05 12:00:00', '2026-03-05 12:00:00');\n\nSELECT ts, dt FROM tz_demo; -- 12:00:00 | 12:00:00\n\nSET time_zone = '+00:00';\nSELECT ts, dt FROM tz_demo; -- 04:00:00 | 12:00:00", out: 'TIMESTAMP 随会话时区转换；DATETIME 保持字面值不变' },
            { type: 'note', tone: 'info', title: '日期范围查询与时区', text: '用 `created_at >= \'2026-03-01\'` 这类范围时，字符串会按会话时区解释。跨时区报表要明确“业务日”的时区，否则边界日期会错一天。' }
          ]
        },
        {
          id: 'sql-mode',
          title: 'SQL_MODE：严格性与语法兼容',
          blocks: [
            { type: 'p', text: '`sql_mode` 控制数据校验、语法兼容与除法/日期处理。MySQL 8.0 默认包含 `ONLY_FULL_GROUP_BY`、`STRICT_TRANS_TABLES`、`NO_ZERO_IN_DATE`、`NO_ZERO_DATE`、`ERROR_FOR_DIVISION_BY_ZERO` 等。' },
            { type: 'code', caption: '查看与设置', sql: "SELECT @@GLOBAL.sql_mode;\nSELECT @@SESSION.sql_mode;\n\nSET SESSION sql_mode =\n  'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO';\n\nSET GLOBAL sql_mode = @@SESSION.sql_mode;" },
            { type: 'table', caption: '关键模式', head: ['模式', '作用', '建议'], rows: [
              ['`STRICT_TRANS_TABLES`', '非法数据报错而非截断', '开启'],
              ['`ONLY_FULL_GROUP_BY`', '禁止语义不明的非聚合列', '开启'],
              ['`NO_ZERO_DATE`', '禁止 0000-00-00', '开启'],
              ['`ERROR_FOR_DIVISION_BY_ZERO`', '除零报错/警告', '开启'],
              ['`ANSI_QUOTES`', '双引号变标识符', '默认关闭，谨慎开启'],
              ['`PIPES_AS_CONCAT`', '`||` 变字符串拼接', '默认关闭，跨库迁移注意'],
              ['`NO_BACKSLASH_ESCAPES`', '反斜杠不再转义', '开启后字符串写法全变']
            ]},
            { type: 'code', caption: '严格模式拦截坏数据', sql: "SET SESSION sql_mode = 'STRICT_TRANS_TABLES';\n\nINSERT INTO products (category_id, sku, name, price, stock, status)\nVALUES (2, 'SKU-TEST-01', '测试商品', 'not-a-price', 10, 'on_sale');\n-- ERROR 1366: Incorrect DECIMAL value" },
            { type: 'note', tone: 'danger', title: '不要用关闭严格模式来“修复”报错', text: '关闭严格模式只是把错误变成截断/警告，数据仍然错了，而且更难发现。先修数据与代码，再评估模式。' }
          ]
        },
        {
          id: 'migration',
          title: '字符集与时区迁移检查表',
          blocks: [
            { type: 'list', ordered: true, items: [
              '**备份并验证恢复**：字符集转换不可逆，先做全量备份。',
              '**统一连接字符集**：应用、客户端、ETL 全部 `utf8mb4`。',
              '**逐表转换**：`ALTER TABLE ... CONVERT TO CHARACTER SET utf8mb4`，评估索引长度。',
              '**检查排序规则**：JOIN/比较列保持一致，避免隐式转换。',
              '**验证特殊字符**：emoji、生僻字、重音字符、大小写。',
              '**时区回归**：TIMESTAMP 字段在应用时区下展示正确，报表边界日正确。'
            ]},
            { type: 'code', caption: '查找非 utf8mb4 的表', sql: "SELECT TABLE_SCHEMA, TABLE_NAME, TABLE_COLLATION\nFROM information_schema.TABLES\nWHERE TABLE_SCHEMA = 'shop_db'\n  AND TABLE_COLLATION NOT LIKE 'utf8mb4%';" },
            { type: 'note', tone: 'warn', title: '转换前先看索引长度', text: '从 latin1/utf8mb3 转到 utf8mb4 后，每字符最多占 4 字节，长 VARCHAR 索引可能超过 3072 字节限制。先检查 `SHOW INDEX` 与 `key_len`。' }
          ]
        }
      ],
      exercises: [
        {
          q: '创建一张按 created_at 季度分区的订单表，至少包含 2025 年、2026 Q1、2026 Q2 和 MAXVALUE 分区，并说明唯一键限制。',
          level: 3,
          tag: '分区',
          answer: "CREATE TABLE orders_part (\n  id BIGINT UNSIGNED NOT NULL,\n  user_id BIGINT UNSIGNED NOT NULL,\n  order_no CHAR(14) NOT NULL,\n  status ENUM('pending','paid','shipped','completed','cancelled') NOT NULL,\n  total_amount DECIMAL(12,2) NOT NULL,\n  created_at DATETIME NOT NULL,\n  PRIMARY KEY (id, created_at),\n  UNIQUE KEY uk_order_no (order_no, created_at)\n) ENGINE=InnoDB\nPARTITION BY RANGE COLUMNS(created_at) (\n  PARTITION p2025 VALUES LESS THAN ('2026-01-01'),\n  PARTITION p2026q1 VALUES LESS THAN ('2026-04-01'),\n  PARTITION p2026q2 VALUES LESS THAN ('2026-07-01'),\n  PARTITION pmax VALUES LESS THAN (MAXVALUE)\n);",
          explain: '分区表每个唯一键都必须包含分区列，所以主键改成 `(id, created_at)`，订单号唯一键也加上 `created_at`。这意味着 `order_no` 单独不再全局唯一，需要应用层或额外表保证。'
        },
        {
          q: '写一条能触发分区裁剪的查询，并说明如何确认只扫描了相关分区。',
          level: 2,
          tag: '裁剪',
          answer: "EXPLAIN\nSELECT * FROM orders_part\nWHERE created_at >= '2026-01-01'\n  AND created_at < '2026-04-01';\n\n-- EXPLAIN 的 partitions 列应只显示 p2026q1",
          explain: '分区裁剪要求 WHERE 直接包含分区列的可推导范围。对分区列使用函数（如 `YEAR(created_at)`）通常无法裁剪。'
        },
        {
          q: '已有 MAXVALUE 分区时，如何新增 2026 Q3 分区？',
          level: 2,
          tag: '分区维护',
          answer: "ALTER TABLE orders_part REORGANIZE PARTITION pmax INTO (\n  PARTITION p2026q3 VALUES LESS THAN ('2026-10-01'),\n  PARTITION pmax VALUES LESS THAN (MAXVALUE)\n);",
          explain: '不能直接在 MAXVALUE 后面 ADD PARTITION，必须拆分 MAXVALUE。`REORGANIZE` 会重建相关分区，数据量大时评估锁与耗时。'
        },
        {
          q: '把 products 表转换为 utf8mb4 与 utf8mb4_0900_ai_ci，并检查是否还有非 utf8mb4 的表。',
          level: 2,
          tag: '字符集',
          answer: "ALTER TABLE products\n  CONVERT TO CHARACTER SET utf8mb4\n  COLLATE utf8mb4_0900_ai_ci;\n\nSELECT TABLE_NAME, TABLE_COLLATION\nFROM information_schema.TABLES\nWHERE TABLE_SCHEMA = 'shop_db'\n  AND TABLE_COLLATION NOT LIKE 'utf8mb4%';",
          explain: '转换会重建表，长索引可能超限。转换后字符串列按新排序规则比较，大小写/重音语义可能变化，要做业务回归。'
        },
        {
          q: '比较 `a` 与 `A` 在 `utf8mb4_0900_ai_ci` 和 `utf8mb4_0900_as_cs` 下的相等结果。',
          level: 1,
          tag: '排序规则',
          answer: "SELECT 'a' = 'A' COLLATE utf8mb4_0900_ai_ci AS ci_eq,\n       'a' = 'A' COLLATE utf8mb4_0900_as_cs AS cs_eq;",
          result: 'ci_eq = 1；cs_eq = 0',
          explain: '`ai` = accent insensitive，`ci` = case insensitive；`as_cs` 区分重音与大小写。登录用户名等需要大小写敏感时，要显式选择排序规则或统一规范化存储。'
        },
        {
          q: '查看当前 sql_mode，并说明 `ONLY_FULL_GROUP_BY` 会如何影响 `SELECT city, username, COUNT(*) FROM users GROUP BY city`。',
          level: 2,
          tag: 'SQL_MODE',
          answer: 'SELECT @@SESSION.sql_mode;',
          result: '默认模式包含 ONLY_FULL_GROUP_BY；上述查询会报错',
          explain: '每个城市有多个 username，非聚合列 `username` 的值不明确。MySQL 5.7+ 默认拒绝该查询；可改用 `ANY_VALUE(username)`（不推荐依赖）或重新设计为聚合/窗口查询。',
          hint: '先查 @@sql_mode，再结合 GROUP BY 语义。'
        }
      ]
    },

    {
      id: 'advanced-syntax',
      num: '21',
      unit: 'practice',
      title: '高级语法与诊断',
      subtitle: '补齐那些“见过但不熟”的语句：预处理与动态 SQL、SIGNAL/RESIGNAL、诊断区、optimizer trace、TABLE/VALUES/DO、INTO OUTFILE、LOCK TABLES 与组件安装。',
      level: '实战',
      minutes: 50,
      objectives: [
        '用 PREPARE/EXECUTE 执行参数化与动态 SQL',
        '用 SIGNAL、RESIGNAL、GET DIAGNOSTICS 处理错误',
        '用 optimizer trace 与 EXPLAIN FOR CONNECTION 诊断计划',
        '认识 TABLE、VALUES、DO、HANDLER、LOCK TABLES 等语句'
      ],
      sections: [
        {
          id: 'prepared',
          title: '预处理语句与动态 SQL',
          blocks: [
            { type: 'p', text: '服务端预处理语句把 SQL 模板与参数分开。占位符 `?` 只能用于**值**，不能用于表名、列名、排序方向。' },
            { type: 'code', caption: 'PREPARE / EXECUTE / DEALLOCATE', sql: "PREPARE stmt FROM\n  'SELECT id, username FROM users WHERE id = ?';\n\nSET @uid = 1;\nEXECUTE stmt USING @uid;\n\nDEALLOCATE PREPARE stmt;" },
            { type: 'p', text: 'MySQL 没有原生的 `EXECUTE IMMEDIATE`。在存储过程中执行动态 SQL，需要把 SQL 文本拼进用户变量，再 `PREPARE`。动态标识符必须走白名单。' },
            { type: 'code', caption: '存储过程里的动态 SQL', sql: "DELIMITER //\n\nCREATE PROCEDURE count_rows(\n  IN p_table VARCHAR(64),\n  OUT p_count BIGINT\n)\nBEGIN\n  IF p_table NOT IN ('users','orders','products') THEN\n    SIGNAL SQLSTATE '45000'\n      SET MESSAGE_TEXT = 'table not allowed';\n  END IF;\n\n  SET @sql = CONCAT('SELECT COUNT(*) INTO @cnt FROM ', p_table);\n  PREPARE stmt FROM @sql;\n  EXECUTE stmt;\n  DEALLOCATE PREPARE stmt;\n\n  SET p_count = @cnt;\nEND//\n\nDELIMITER ;\n\nCALL count_rows('orders', @n);\nSELECT @n;" },
            { type: 'note', tone: 'danger', title: '动态表名 + 用户输入 = 注入', text: '参数化只能保护值。若必须动态选择表/列，用固定映射（例如 `IF p_table = \'orders\' THEN SET @sql = ...`），绝不能直接拼接请求参数。' }
          ]
        },
        {
          id: 'errors',
          title: 'SIGNAL、RESIGNAL 与诊断区',
          blocks: [
            { type: 'p', text: '`SIGNAL` 主动抛出一个 SQLSTATE；`RESIGNAL` 在处理器中重新抛出当前错误，可修改消息；`GET DIAGNOSTICS` 读取错误码、消息等诊断信息。' },
            { type: 'code', caption: '校验参数并抛错', sql: "DELIMITER //\n\nCREATE PROCEDURE withdraw(IN p_amount DECIMAL(12,2))\nBEGIN\n  IF p_amount <= 0 THEN\n    SIGNAL SQLSTATE '45000'\n      SET MESSAGE_TEXT = 'amount must be positive';\n  END IF;\nEND//\n\nDELIMITER ;" },
            { type: 'code', caption: '捕获、记录、重新抛出', sql: "DELIMITER //\n\nCREATE PROCEDURE demo_resignal()\nBEGIN\n  DECLARE EXIT HANDLER FOR SQLEXCEPTION\n  BEGIN\n    GET DIAGNOSTICS CONDITION 1\n      @state = RETURNED_SQLSTATE,\n      @msg = MESSAGE_TEXT;\n    INSERT INTO error_log (sqlstate, message, created_at)\n    VALUES (@state, @msg, NOW());\n    RESIGNAL;\n  END;\n\n  INSERT INTO users (username, email) VALUES ('bad', 'not-an-email');\nEND//\n\nDELIMITER ;" },
            { type: 'table', caption: '诊断语句', head: ['语句', '用途'], rows: [
              ['`SIGNAL SQLSTATE \'45000\'`', '抛出自定义错误（45000 为未处理用户异常）'],
              ['`RESIGNAL`', '重新抛出当前异常'],
              ['`GET DIAGNOSTICS`', '读取 SQLSTATE、消息、行数等'],
              ['`SHOW WARNINGS` / `SHOW ERRORS`', '查看上一条语句的告警/错误'],
              ['`DECLARE ... HANDLER`', '捕获指定条件并执行处理逻辑']
            ]},
            { type: 'note', tone: 'warn', title: '自定义 SQLSTATE 的范围', text: '`45000` 表示“未处理的用户定义异常”。不要随意使用系统保留的 SQLSTATE；错误消息要能定位业务问题，但不要泄露敏感数据。' }
          ]
        },
        {
          id: 'trace',
          title: 'optimizer trace 与连接诊断',
          blocks: [
            { type: 'p', text: '优化器为什么选了错误的索引？`optimizer_trace` 会记录候选索引、代价估算、rewrite 规则与最终选择。它只对当前会话生效。' },
            { type: 'code', caption: '采集优化器跟踪', sql: "SET optimizer_trace = 'enabled=on';\n\nSELECT id, order_no\nFROM orders\nWHERE status = 'paid' AND user_id = 2\nORDER BY created_at DESC\nLIMIT 10;\n\nSELECT TRACE\nFROM information_schema.OPTIMIZER_TRACE\\G\n\nSET optimizer_trace = 'enabled=off';" },
            { type: 'code', caption: '诊断另一个连接', sql: 'EXPLAIN FOR CONNECTION 12345;\n\nSHOW PROCESSLIST;\nSHOW ENGINE INNODB STATUS\\G' },
            { type: 'p', text: '`EXPLAIN FOR CONNECTION` 需要对应连接的权限（通常 PROCESS）。它用于“这条正在跑的 SQL 到底用了什么计划”，比事后猜更直接。' },
            { type: 'note', tone: 'info', title: 'trace 输出可能非常大', text: '只对单条可疑查询开启，读取后立即关闭。不要把完整 trace 写进应用日志，也不要在高并发会话中长时间开启。' }
          ]
        },
        {
          id: 'misc-statements',
          title: 'TABLE、VALUES、DO 与 HANDLER',
          blocks: [
            { type: 'code', caption: 'TABLE 与 VALUES（8.0.19+）', sql: '-- 等价于 SELECT * FROM orders LIMIT 3\nTABLE orders LIMIT 3;\n\n-- 构造一个临时结果集\nVALUES ROW(1, \'a\'), ROW(2, \'b\');' },
            { type: 'code', caption: 'DO：执行表达式但不返回结果', sql: 'DO SLEEP(0.1);\nDO GET_LOCK(\'shop_job\', 10);' },
            { type: 'p', text: '`HANDLER` 是低层逐行读取接口，不经过 SQL 优化器，也不支持事务语义。日常业务不要用它；它主要出现在底层工具与特殊场景。' },
            { type: 'code', caption: 'HANDLER 读取示例', sql: 'HANDLER orders OPEN;\nHANDLER orders READ FIRST;\nHANDLER orders READ NEXT;\nHANDLER orders CLOSE;' },
            { type: 'note', tone: 'warn', title: 'TABLE 不是视图', text: '`TABLE t` 是 `SELECT * FROM t` 的简写，不能带 WHERE、JOIN 等完整 SELECT 能力。复杂查询仍用 SELECT。' }
          ]
        },
        {
          id: 'io-locks',
          title: '文件导入导出与锁表',
          blocks: [
            { type: 'code', caption: '导出查询结果到文件', sql: "SELECT id, order_no, total_amount\nFROM orders\nWHERE status = 'completed'\nINTO OUTFILE '/var/lib/mysql-files/completed_orders.csv'\nFIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '\"'\nLINES TERMINATED BY '\\n';" },
            { type: 'code', caption: 'LOAD XML', sql: "LOAD XML INFILE '/var/lib/mysql-files/orders.xml'\nINTO TABLE orders_stage\nROWS IDENTIFIED BY '<order>';" },
            { type: 'p', text: '`INTO OUTFILE` 写入服务器端文件，受 `secure_file_priv` 限制，不能覆盖已有文件。导出前确认目录、权限与磁盘空间；导出的 CSV 也要注意注入风险（单元格以 `=` 开头）。' },
            { type: 'code', caption: 'LOCK TABLES（传统备份/维护）', sql: 'LOCK TABLES orders READ, users READ;\n-- 执行只读操作\nUNLOCK TABLES;\n\n-- 全局只读锁：阻塞所有写入\nFLUSH TABLES WITH READ LOCK;' },
            { type: 'note', tone: 'danger', title: '业务代码不要用 LOCK TABLES', text: '`LOCK TABLES` 与事务、InnoDB 行锁混用容易产生难以排查的阻塞。优先使用事务与行级锁；全局读锁只用于受控的备份/维护窗口。' }
          ]
        },
        {
          id: 'components',
          title: '组件、资源组与其他管理语句',
          blocks: [
            { type: 'code', caption: '组件安装与卸载', sql: "INSTALL COMPONENT 'file://component_validate_password';\nUNINSTALL COMPONENT 'file://component_validate_password';\n\nSELECT * FROM mysql.component;" },
            { type: 'code', caption: '资源组限制 CPU 与线程优先级', sql: 'CREATE RESOURCE GROUP rg_report\n  TYPE = USER\n  VCPU = 0-3\n  THREAD_PRIORITY = 10;\n\nSET RESOURCE GROUP rg_report FOR 12345;' },
            { type: 'p', text: '资源组用于把报表/批处理限制在部分 CPU，降低对在线业务的影响。它依赖系统与版本能力，配置前先在测试环境验证。' },
            { type: 'table', caption: '其他语句', head: ['语句', '用途'], rows: [
              ['`INSTALL PLUGIN` / `UNINSTALL PLUGIN`', '旧式插件安装'],
              ['`INSTALL COMPONENT` / `UNINSTALL COMPONENT`', 'MySQL 组件安装'],
              ['`CREATE RESOURCE GROUP`', '资源隔离'],
              ['`SHUTDOWN` / `RESTART`', '关闭 / 重启实例（需权限）'],
              ['`SHOW PROFILE`', '已弃用，改用 performance_schema']
            ]},
            { type: 'note', tone: 'info', title: '高级语句也要最小权限', text: '`INSTALL COMPONENT`、`SHUTDOWN`、`RESOURCE GROUP` 都属于高权限操作。把它们限制在 DBA 账号，并记录变更。' }
          ]
        }
      ],
      exercises: [
        {
          q: '用服务端预处理语句查询 id 为 1 的用户，并释放语句。',
          level: 1,
          tag: 'PREPARE',
          answer: 'PREPARE stmt FROM\n  \'SELECT id, username, city FROM users WHERE id = ?\';\nSET @uid = 1;\nEXECUTE stmt USING @uid;\nDEALLOCATE PREPARE stmt;',
          explain: '占位符只用于值。`USING` 的参数个数必须与 `?` 数量一致；预处理语句是会话级的，连接断开后自动释放。'
        },
        {
          q: '写一个带白名单校验的存储过程，按表名统计行数并返回。',
          level: 3,
          tag: '动态 SQL',
          answer: "DELIMITER //\n\nCREATE PROCEDURE count_rows(\n  IN p_table VARCHAR(64), OUT p_count BIGINT\n)\nBEGIN\n  IF p_table NOT IN ('users','orders','products') THEN\n    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'table not allowed';\n  END IF;\n  SET @sql = CONCAT('SELECT COUNT(*) INTO @cnt FROM ', p_table);\n  PREPARE stmt FROM @sql;\n  EXECUTE stmt;\n  DEALLOCATE PREPARE stmt;\n  SET p_count = @cnt;\nEND//\n\nDELIMITER ;\n\nCALL count_rows('orders', @n);\nSELECT @n;",
          result: '@n = 12',
          explain: '动态标识符无法参数化，只能白名单。`SELECT ... INTO @cnt` 在预处理语句中给用户变量赋值，随后再赋给 OUT 参数。'
        },
        {
          q: '写一个过程：金额小于等于 0 时用 SIGNAL 抛出 45000 错误，消息为 amount must be positive。',
          level: 2,
          tag: 'SIGNAL',
          answer: "DELIMITER //\n\nCREATE PROCEDURE check_amount(IN p_amount DECIMAL(12,2))\nBEGIN\n  IF p_amount <= 0 THEN\n    SIGNAL SQLSTATE '45000'\n      SET MESSAGE_TEXT = 'amount must be positive';\n  END IF;\nEND//\n\nDELIMITER ;",
          explain: '`SIGNAL` 会中断当前语句并把错误返回客户端。`45000` 是用户自定义异常的通用 SQLSTATE；业务错误码可放在 MESSAGE_TEXT 或额外字段。'
        },
        {
          q: '在异常处理器中读取 SQLSTATE 和错误消息，并重新抛出。',
          level: 3,
          tag: '诊断',
          answer: "DECLARE EXIT HANDLER FOR SQLEXCEPTION\nBEGIN\n  GET DIAGNOSTICS CONDITION 1\n    @state = RETURNED_SQLSTATE,\n    @msg = MESSAGE_TEXT;\n  RESIGNAL;\nEND;",
          explain: '`GET DIAGNOSTICS CONDITION 1` 读取第一条诊断记录。`RESIGNAL` 保留原错误，避免上层只看到“处理失败”而丢失根因。'
        },
        {
          q: '开启 optimizer_trace，执行一条订单查询，查看 TRACE，然后关闭。',
          level: 2,
          tag: 'trace',
          answer: "SET optimizer_trace = 'enabled=on';\n\nSELECT id, order_no FROM orders\nWHERE status = 'paid' AND user_id = 2\nORDER BY created_at DESC LIMIT 10;\n\nSELECT TRACE FROM information_schema.OPTIMIZER_TRACE\\G\n\nSET optimizer_trace = 'enabled=off';",
          explain: 'TRACE 是 JSON 文本，包含候选索引、代价、rewrite 与最终计划。只对当前会话生效；读取大字段时用 `\\G` 或应用层解析。'
        },
        {
          q: '分别写出 TABLE、VALUES、DO 的最小可执行示例。',
          level: 1,
          tag: '其他语句',
          answer: "TABLE orders LIMIT 3;\n\nVALUES ROW(1, 'a'), ROW(2, 'b');\n\nDO SLEEP(0.1);",
          explain: '`TABLE` 是 `SELECT * FROM` 的简写；`VALUES` 构造行集合；`DO` 执行表达式并丢弃结果。它们都是 MySQL 8.0.19+ 的语法。'
        }
      ]
    },

    {
      id: 'final-review',
      num: '22',
      unit: 'practice',
      title: '总复习：语法地图与综合挑战',
      subtitle: '最后一遍不按章节读，而按“能不能独立写出来”检查。30 天复习计划、全语句地图、高频易错清单、面试速答和 8 道综合挑战。',
      level: '实战',
      minutes: 75,
      objectives: [
        '用一张地图覆盖 MySQL 8.0 的语句族',
        '自查 20 个高频易错点',
        '完成跨章节综合查询与对象设计',
        '制定考前/面试前的最后复习路径'
      ],
      sections: [
        {
          id: 'plan',
          title: '30 天复习计划',
          blocks: [
            { type: 'p', text: '如果每天能投入 1–2 小时，按四周推进；如果只有三天，直接做综合测验，按错题回看章节，再用速查表过一遍。' },
            { type: 'table', caption: '四周安排', head: ['周次', '章节', '输出'], rows: [
              ['第 1 周', '01–06：环境、类型、DDL、单表查询、聚合', '能独立建库建表并写单表报表'],
              ['第 2 周', '07–10：JOIN、子查询/CTE、窗口、函数', '能写多表分析与 Top-N 查询'],
              ['第 3 周', '11–18：DML、索引、视图、存储程序、事务、权限、JSON、运维', '能设计对象、读执行计划、处理并发'],
              ['第 4 周', '19–22：优化、分区、字符集、诊断、总复习', '完成综合测验与 8 道挑战']
            ]},
            { type: 'list', items: [
              '每天先做 2 道前一章的题，再学新内容，避免“学了后面忘了前面”。',
              '每章至少手写一遍示例 SQL，不要只看答案。',
              '错题记录“错因 + 正确语义 + 一个反例”，而不只是抄答案。',
              '周末用综合测验定位薄弱章节，下一周优先补。'
            ]},
            { type: 'note', tone: 'tip', title: '三天冲刺法', text: '第 1 天：第 5–9 章查询 + 综合测验；第 2 天：第 11–15 章对象/事务 + 错题；第 3 天：第 12、19 章索引优化 + 速查表 + 重做测验。' }
          ]
        },
        {
          id: 'map',
          title: 'MySQL 语句地图',
          blocks: [
            { type: 'p', text: '下面按用途把 MySQL 8.0 的主要语句族收在一起。能对着这张表说出每个族的代表语法，说明知识框架已经建立；具体细节回对应章节查。' },
            { type: 'table', caption: '全语句地图', head: ['类别', '代表语句', '章节'], rows: [
              ['数据库/表 DDL', '`CREATE/ALTER/DROP DATABASE`、`CREATE/ALTER/DROP/TRUNCATE/RENAME TABLE`、`CREATE TABLE LIKE/AS SELECT`', '03–04'],
              ['索引', '`CREATE/DROP INDEX`、`ALTER TABLE ADD INDEX`、`FULLTEXT`、`SPATIAL`、不可见/函数索引', '12'],
              ['查询', '`SELECT`、`WHERE`、`GROUP BY`、`HAVING`、`ORDER BY`、`LIMIT`、`DISTINCT`、`CASE`', '05–06'],
              ['连接与集合', '`JOIN`、`LATERAL`、`UNION`、`INTERSECT`、`EXCEPT`', '07、09'],
              ['子查询与 CTE', '`IN`、`EXISTS`、`ANY/ALL`、派生表、`WITH`、`WITH RECURSIVE`', '08'],
              ['窗口函数', '`ROW_NUMBER`、`RANK`、`LAG/LEAD`、`FIRST_VALUE`、帧子句', '09'],
              ['DML', '`INSERT`、`UPDATE`、`DELETE`、`REPLACE`、`LOAD DATA`、`LOAD XML`', '11'],
              ['事务', '`START TRANSACTION`、`COMMIT`、`ROLLBACK`、`SAVEPOINT`、`XA`', '15'],
              ['锁', '`FOR UPDATE`、`FOR SHARE`、`LOCK TABLES`、`LOCK INSTANCE`', '15、21'],
              ['视图/临时表', '`CREATE VIEW`、`CREATE TEMPORARY TABLE`、汇总表', '13'],
              ['存储程序', '`CREATE PROCEDURE/FUNCTION/TRIGGER/EVENT`、`CALL`、游标、HANDLER', '14'],
              ['账号权限', '`CREATE USER/ROLE`、`GRANT`、`REVOKE`、`SET ROLE`', '16'],
              ['JSON/全文/GIS', '`JSON_*`、`JSON_TABLE`、`MATCH ... AGAINST`、`ST_*`', '17'],
              ['管理', '`SHOW`、`SET`、`EXPLAIN`、`ANALYZE/CHECK/OPTIMIZE/REPAIR`、`KILL`、`FLUSH`', '18、21'],
              ['备份/复制', '`mysqldump`、`CLONE`、`CHANGE REPLICATION SOURCE`、`START REPLICA`', '18'],
              ['预处理/诊断', '`PREPARE`、`EXECUTE`、`SIGNAL`、`RESIGNAL`、`GET DIAGNOSTICS`、`optimizer_trace`', '21']
            ]},
            { type: 'note', tone: 'info', title: '没有出现在地图里的语句', text: '`TABLESPACE`、`SERVER`、`LOGFILE GROUP`、`INSTANCE`、`RESOURCE GROUP` 等偏 DBA/企业版场景；语法索引页给出了完整清单。日常开发优先掌握地图中的高频族。' }
          ]
        },
        {
          id: 'pitfalls',
          title: '20 个高频易错点',
          blocks: [
            { type: 'list', ordered: true, items: [
              '`WHERE col = NULL` 查不到数据，必须 `IS NULL`。',
              '`NOT IN` 的子查询含 NULL 时可能整体为空，反连接用 `NOT EXISTS`。',
              '`COUNT(*)` 统计行数，`COUNT(col)` 忽略 NULL，`COUNT(DISTINCT col)` 再去重。',
              '`LEFT JOIN` 后把右表条件写进 WHERE，会退化成 INNER JOIN。',
              '`GROUP BY` 非聚合列在 `ONLY_FULL_GROUP_BY` 下报错。',
              '`HAVING` 过滤分组，`WHERE` 过滤行；能在 WHERE 做就别拖到 HAVING。',
              '`LIMIT` 不排序结果不稳定，深分页要用游标或延迟关联。',
              '`UNION` 去重，`UNION ALL` 不去重；集合运算按列位置对齐。',
              '窗口函数不能直接写在 WHERE 中，要包一层 CTE/派生表。',
              '`LAST_VALUE` 默认帧只到当前行，取分区最后一行要显式帧。',
              '字符串列与数字比较可能隐式转换并让索引失效。',
              '`DATE(created_at) = ...` 包住列会失效，改用范围。',
              '联合索引要遵循最左前缀，范围列之后通常无法继续定位。',
              '索引不是越多越好：写入、空间、优化器成本都会上升。',
              '`TRUNCATE` 是 DDL，不可回滚、重置自增；`DELETE` 可带条件、可回滚。',
              'DDL 会隐式提交当前事务，`ALTER TABLE` 不能靠事务回滚。',
              '`REPLACE` 是删除再插入，未给出的列会变默认值。',
              '`DATETIME` 不做时区转换，`TIMESTAMP` 按会话时区转换且有 2038 限制。',
              '`utf8` 可能是 `utf8mb3`，新项目统一 `utf8mb4`。',
              'SQL 注入不能靠手工转义，必须参数化；动态标识符用白名单。'
            ]}
          ]
        },
        {
          id: 'interview',
          title: '面试速答',
          blocks: [
            { type: 'table', caption: '常见问题与一句话答案', head: ['问题', '回答要点'], rows: [
              ['InnoDB 与 MyISAM 区别？', 'InnoDB 支持事务、行锁、外键、MVCC；MyISAM 表锁、无事务，已不适合新业务。'],
              ['聚簇索引是什么？', 'InnoDB 主键索引叶子节点存整行；二级索引叶子存索引列 + 主键，查非覆盖列要回表。'],
              ['为什么推荐自增主键？', '有序插入减少页分裂，主键短使二级索引更小；随机 UUID 会造成写入放大。'],
              ['MVCC 怎么实现？', '隐藏事务 ID + undo log + Read View；快照读读取可见版本，当前读加锁读最新版本。'],
              ['RR 能完全避免幻读吗？', '快照读靠一致性视图；当前读靠间隙锁/next-key lock，范围与索引会影响效果。'],
              ['EXPLAIN 重点看什么？', 'type、key、key_len、rows、filtered、Extra；优先 const/eq_ref/ref/range，警惕 ALL、temporary、filesort。'],
              ['覆盖索引是什么？', '查询所需列都在索引中，无需回表；Extra 显示 Using index。'],
              ['深分页怎么优化？', '游标分页、延迟关联、覆盖索引；避免大 OFFSET 扫描丢弃。'],
              ['慢查询怎么排查？', '慢日志/摘要定位 → EXPLAIN ANALYZE 看真实行数 → 索引/改写/结构/配置逐项验证。'],
              ['事务隔离级别？', 'RU、RC、RR、Serializable；InnoDB 默认 RR。'],
              ['char 与 varchar？', 'CHAR 定长、适合固定长度；VARCHAR 变长、省空间但有长度前缀。'],
              ['DATETIME 与 TIMESTAMP？', 'DATETIME 字面值、范围大；TIMESTAMP 存 UTC、随时区转换、2038 限制。'],
              ['drop、delete、truncate？', 'DROP 删表；TRUNCATE 清空表且 DDL；DELETE 可条件、可事务回滚。'],
              ['MySQL 8.0 新特性？', '窗口函数、CTE、JSON_TABLE、不可见/函数索引、EXPLAIN ANALYZE、资源组、克隆。'],
              ['如何防 SQL 注入？', '参数化查询、最小权限、白名单动态标识符、输入校验、错误信息不泄露。']
            ]}
          ]
        },
        {
          id: 'errors',
          title: '常见错误码速查',
          blocks: [
            { type: 'table', caption: '看到错误码先想到这里', head: ['错误码', '含义', '常见原因'], rows: [
              ['1045', 'Access denied', '账号/密码/主机不匹配，权限不足'],
              ['1040', 'Too many connections', '连接池过大或连接泄漏'],
              ['1054', 'Unknown column', '列名拼错、别名作用域、表未 JOIN'],
              ['1062', 'Duplicate entry', '唯一键冲突，需 UPSERT 或清理重复'],
              ['1064', 'Syntax error', '关键字拼写、引号、版本不支持'],
              ['1093', 'Can\'t specify target table', 'UPDATE/DELETE 子查询引用同一张表'],
              ['1146', 'Table doesn\'t exist', '库/表名错、未 USE、大小写差异'],
              ['1205', 'Lock wait timeout', '长事务/锁顺序冲突'],
              ['1213', 'Deadlock', '互相等待锁，回滚重试整个事务'],
              ['1267', 'Illegal mix of collations', '比较/连接列排序规则不一致'],
              ['1364', 'Field doesn\'t have a default', '严格模式下缺少必填值'],
              ['1366', 'Incorrect value', '类型/字符集不匹配'],
              ['1406', 'Data too long', '列长度不足，严格模式报错'],
              ['1451/1452', 'FK constraint', '父/子表引用数据不满足外键'],
              ['1690', 'Out of range', '数值溢出，常见于 UNSIGNED 减法'],
              ['2006', 'Server has gone away', '连接超时、包过大、服务重启']
            ]}
          ]
        },
        {
          id: 'challenges',
          title: '八道综合挑战',
          blocks: [
            { type: 'p', text: '这些题不再按章节提示，先自己写，再展开答案。它们覆盖查询、窗口、递归、JSON、事务、索引与存储程序，适合作为结课测试。' }
          ]
        },
        {
          id: 'next',
          title: '下一步：从会写到会用',
          blocks: [
            { type: 'list', items: [
              '把 shop_db 换成你所在业务的表，重写一遍 Top-N、留存、对账和分页查询。',
              '读官方手册的“Optimization”和“InnoDB Locking”章节，配合 `EXPLAIN ANALYZE` 做实验。',
              '学习一个迁移工具（Flyway/Liquibase/Alembic）和一个监控体系（P_S + Prometheus）。',
              '在测试环境演练备份恢复、主从切换与版本升级，而不是只看文档。',
              '保持对 NULL、事务边界、索引选择这三件事的敏感度。'
            ]},
            { type: 'code', caption: '最后一条练习：给自己留一份检查清单', sql: "-- 每次上线 SQL 前问自己：\n-- 1. WHERE 条件是否完整？\n-- 2. 是否在事务中，失败能否回滚？\n-- 3. 索引能否覆盖过滤/排序？\n-- 4. 是否有 NULL / 类型 / 排序规则的坑？\n-- 5. 大批量操作是否分批，是否会影响复制？\nSELECT 'ship with evidence, not hope' AS reminder;" },
            { type: 'note', tone: 'tip', title: '完结不是终点', text: '语法可以查，判断力只能练。把每一道错题变成一次真实查询的复查，直到你能在写之前预判执行计划与边界条件。' }
          ]
        }
      ],
      exercises: [
        {
          q: '按月统计非取消订单实付金额，并计算环比差额与环比百分比（保留 2 位）。',
          level: 3,
          tag: '窗口综合',
          answer: "WITH monthly AS (\n  SELECT DATE_FORMAT(created_at, '%Y-%m') AS month,\n         SUM(total_amount - discount) AS revenue\n  FROM orders\n  WHERE status <> 'cancelled'\n  GROUP BY month\n)\nSELECT month, revenue,\n       LAG(revenue) OVER (ORDER BY month) AS prev_revenue,\n       revenue - LAG(revenue) OVER (ORDER BY month) AS diff,\n       ROUND((revenue - LAG(revenue) OVER (ORDER BY month))\n             / NULLIF(LAG(revenue) OVER (ORDER BY month), 0) * 100, 2) AS pct\nFROM monthly\nORDER BY month;",
          result: '1 月 27230.00；2 月 555.00，diff -26675.00，pct -97.96；3 月 3966.00，diff 3411.00，pct 614.59',
          explain: '先聚合再开窗，避免在明细上重复计算。1 月没有上月，`LAG` 为 NULL，环比百分比也为 NULL；`NULLIF` 防止除零。'
        },
        {
          q: '用递归 CTE 输出分类树（含层级与路径），并统计每个分类直接挂载的商品数。',
          level: 3,
          tag: '递归 + 聚合',
          answer: "WITH RECURSIVE cat_tree AS (\n  SELECT id, name, parent_id, 0 AS depth,\n         CAST(name AS CHAR(200)) AS path\n  FROM categories WHERE parent_id IS NULL\n  UNION ALL\n  SELECT c.id, c.name, c.parent_id, t.depth + 1,\n         CONCAT(t.path, ' > ', c.name)\n  FROM categories c\n  JOIN cat_tree t ON c.parent_id = t.id\n)\nSELECT t.id, t.path, t.depth,\n       COUNT(p.id) AS direct_products\nFROM cat_tree t\nLEFT JOIN products p ON p.category_id = t.id\nGROUP BY t.id, t.path, t.depth\nORDER BY t.path;",
          result: '数码 1；数码 > 手机 2；数码 > 笔记本 2；家居 1；家居 > 灯具 2；阅读 0；阅读 > 图书 2',
          explain: '递归部分用 `parent_id` 连接父节点，`CAST` 固定路径长度。商品数只统计直接挂载；若要包含子树，需在递归中累计或再做一次层级关联。'
        },
        {
          q: '找出有订单但从未写过评论的用户。',
          level: 2,
          tag: '反连接',
          answer: 'SELECT u.id, u.username\nFROM users AS u\nWHERE EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id)\n  AND NOT EXISTS (SELECT 1 FROM reviews r WHERE r.user_id = u.id)\nORDER BY u.id;',
          result: 'dave、frank、grace',
          explain: '两个 EXISTS 分别表达“有订单”和“无评论”。`NOT EXISTS` 不受 NULL 影响，比 `NOT IN` 安全。'
        },
        {
          q: '统计标签包含“数码”的用户的非取消订单实付总额，按总额降序。',
          level: 3,
          tag: 'JSON + 聚合',
          answer: "SELECT u.id, u.username,\n       COUNT(o.id) AS orders,\n       COALESCE(SUM(o.total_amount - o.discount), 0) AS spent\nFROM users AS u\nLEFT JOIN orders AS o\n  ON o.user_id = u.id AND o.status <> 'cancelled'\nWHERE JSON_CONTAINS(u.profile->'$.tags', '\"数码\"')\nGROUP BY u.id, u.username\nORDER BY spent DESC;",
          result: 'carol 14256.00；alice 10596.00；henry 267.00',
          explain: '过滤条件在 WHERE 只保留标签用户；订单条件放在 LEFT JOIN 的 ON 中，避免把没有订单的用户过滤掉。`COALESCE` 让 SUM 的 NULL 显示 0。'
        },
        {
          q: '写一个事务：先给用户加 10 积分，再插入一条评论；若评论插入失败，只回滚评论、保留积分。',
          level: 3,
          tag: '事务',
          answer: 'START TRANSACTION;\n\nUPDATE users SET points = points + 10 WHERE id = 4;\n\nSAVEPOINT before_review;\n\nINSERT INTO reviews (product_id, user_id, rating, content)\nVALUES (5, 4, 5, \'综合挑战\');\n\n-- 若评论插入失败或校验不通过：\nROLLBACK TO SAVEPOINT before_review;\n\nCOMMIT;',
          explain: '保存点必须设在要撤销的语句之前。先做积分更新并设保存点，评论失败时回滚到保存点，积分修改保留，最后提交。如果评论也需要撤销且积分也不能保留，则回滚整个事务。'
        },
        {
          q: '为“按 status 和 created_at 范围查询，按 created_at 倒序，取 20 条”设计索引，并说明如何验证。',
          level: 2,
          tag: '索引',
          answer: "ALTER TABLE orders\n  ADD INDEX idx_orders_status_created_final (status, created_at, id);\n\nEXPLAIN ANALYZE\nSELECT id, order_no, created_at\nFROM orders\nWHERE status = 'completed'\n  AND created_at >= '2026-01-01'\nORDER BY created_at DESC\nLIMIT 20;",
          explain: '等值 status 在前，范围/排序 created_at 在后，id 用于稳定排序与覆盖。验证看 `key` 是否命中、`rows` 是否显著下降、Extra 是否仍有 filesort。'
        },
        {
          q: '写一个触发器：商品价格被修改时，把旧价格、新价格写入 product_price_audit。',
          level: 3,
          tag: '触发器',
          answer: "DELIMITER //\n\nCREATE TRIGGER trg_product_price_audit\nAFTER UPDATE ON products\nFOR EACH ROW\nBEGIN\n  IF OLD.price <> NEW.price THEN\n    INSERT INTO product_price_audit\n      (product_id, old_price, new_price)\n    VALUES (NEW.id, OLD.price, NEW.price);\n  END IF;\nEND//\n\nDELIMITER ;",
          explain: 'AFTER UPDATE 能读取 OLD/NEW，但不能修改 NEW。触发器写另一张表，避免修改同一张表造成递归。审计表要先创建。'
        },
        {
          q: '给出一套排查“某条查询突然变慢”的顺序，至少包含 5 个步骤。',
          level: 2,
          tag: '诊断',
          answerText: '1）确认慢的是哪条 SQL 与参数，查慢日志/摘要；2）看当前会话与锁等待，排除阻塞；3）`EXPLAIN ANALYZE` 对比估算与实际行数；4）检查统计信息、索引是否被弃用、数据分布是否变化；5）检查缓冲池、IO、CPU、连接数与复制延迟；6）验证最近变更（SQL、索引、配置、版本），做单变量回归。',
          explain: '“突然变慢”通常有触发点：数据量跨过阈值、统计信息过期、索引被删/不可见、执行计划改变、锁竞争、硬件/网络变化。先找变化，再谈优化。'
        }
      ]
    }
  );
})();