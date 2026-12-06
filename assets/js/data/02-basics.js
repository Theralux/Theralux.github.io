(function () {
  'use strict';
  window.MYSQL_CHAPTERS = window.MYSQL_CHAPTERS || [];

  window.MYSQL_CHAPTERS.push(
    {
      id: 'data-types',
      num: '03',
      unit: 'basics',
      title: '数据类型、列属性与约束',
      subtitle: '表设计的第一道分水岭：类型选错，后面再快的索引也救不回来。这一章把数值、字符串、时间、JSON、生成列和五类约束一次讲清。',
      level: '基础',
      minutes: 45,
      objectives: [
        '为金额、状态、时间、文本选择正确类型',
        '理解 CHAR/VARCHAR、DATETIME/TIMESTAMP 的差异',
        '使用 DEFAULT、AUTO_INCREMENT 与生成列',
        '写出主键、唯一、检查与外键约束'
      ],
      sections: [
        {
          id: 'numeric',
          title: '数值类型：精确与近似要分清',
          blocks: [
            { type: 'p', text: '整数类型的选择主要看取值范围和存储成本；小数类型则要看业务是否允许误差。**金额、积分、税率必须用 DECIMAL**，FLOAT/DOUBLE 是二进制浮点，无法精确表示 0.1。' },
            { type: 'table', caption: '常用数值类型', head: ['类型', '字节', '典型用途', '注意'], rows: [
              ['`TINYINT`', '1', '状态、布尔、0–255 计数', '用 `TINYINT` 而不是 `TINYINT(1)` 表达布尔，显示宽度已弃用'],
              ['`SMALLINT`', '2', '小范围整数', '范围约 ±3.2 万'],
              ['`MEDIUMINT`', '3', '中等计数', '较少使用'],
              ['`INT`', '4', '常规 ID、数量', '无符号上限约 42.9 亿'],
              ['`BIGINT`', '8', '雪花 ID、大表主键', '订单、用户等增长快的表优先'],
              ['`DECIMAL(M,D)`', '变长', '金额、税率、精确比例', '`M` 总位数，`D` 小数位；金额常用 `DECIMAL(12,2)`'],
              ['`FLOAT` / `DOUBLE`', '4 / 8', '科学计算、近似值', '不要用于钱；比较时用容差'],
              ['`BIT(M)`', '变长', '位标志', '应用层处理不便，业务表少用']
            ]},
            { type: 'code', caption: '金额与计数的正确类型', sql: 'CREATE TABLE price_demo (\n  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,\n  amount      DECIMAL(12,2) NOT NULL COMMENT \'金额，精确到分\',\n  tax_rate    DECIMAL(6,4) NOT NULL DEFAULT 0.0600,\n  quantity    INT UNSIGNED NOT NULL DEFAULT 1,\n  is_active   TINYINT NOT NULL DEFAULT 1,\n  PRIMARY KEY (id)\n) ENGINE=InnoDB;' },
            { type: 'note', tone: 'danger', title: 'UNSIGNED 不是“更安全”', text: '无符号只是去掉负数范围。做减法时若结果为负，严格模式会报 `BIGINT UNSIGNED value is out of range`。涉及可能为负的差值（库存、余额变动）不要盲目加 UNSIGNED。' },
            { type: 'code', caption: '浮点误差示例', sql: 'SELECT 0.1 + 0.2 = 0.3 AS float_equal,\n       CAST(0.1 AS DECIMAL(10,1)) + CAST(0.2 AS DECIMAL(10,1)) = 0.3 AS decimal_equal;', out: 'float_equal | decimal_equal\n0           | 1' }
          ]
        },
        {
          id: 'strings',
          title: '字符串、文本、枚举与字符集',
          blocks: [
            { type: 'table', caption: '字符串类型', head: ['类型', '特点', '适用场景'], rows: [
              ['`CHAR(n)`', '定长，右侧补空格后存储；读取时通常去掉尾部空格', '长度固定的编码，如国家代码、MD5'],
              ['`VARCHAR(n)`', '变长，额外 1–2 字节记录长度', '绝大多数名称、邮箱、标题'],
              ['`TEXT` 家族', '大文本，行外存储；默认值需用表达式', '文章正文、日志、备注'],
              ['`BLOB` 家族', '二进制大对象，无字符集', '图片、文件片段；通常更适合对象存储'],
              ['`ENUM`', '从固定列表选一个，内部用整数存储', '稳定、少量的状态；变更需 ALTER'],
              ['`SET`', '固定列表多选，位图存储', '标签集合；查询与扩展都不方便，少用'],
              ['`BINARY` / `VARBINARY`', '二进制字符串', '哈希、UUID 二进制、加密数据']
            ]},
            { type: 'p', text: 'MySQL 8.0 的默认字符集是 `utf8mb4`，它完整支持 4 字节 Unicode（包括 emoji）。旧的 `utf8` 实际是 `utf8mb3`，只能表示最多 3 字节字符，新项目不要再用。' },
            { type: 'code', caption: '字符串字段与排序规则', sql: 'CREATE TABLE article_demo (\n  id        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,\n  title     VARCHAR(120) NOT NULL,\n  body      MEDIUMTEXT NULL,\n  status    ENUM(\'draft\',\'published\',\'archived\') NOT NULL DEFAULT \'draft\',\n  tags      SET(\'mysql\',\'index\',\'transaction\') NULL,\n  PRIMARY KEY (id)\n) ENGINE=InnoDB\n  DEFAULT CHARSET=utf8mb4\n  COLLATE=utf8mb4_0900_ai_ci;' },
            { type: 'note', tone: 'warn', title: '索引长度限制', text: 'InnoDB 单列索引键前缀上限通常为 3072 字节（DYNAMIC 行格式）。`utf8mb4` 每字符最多 4 字节，因此 `VARCHAR(768)` 全列索引可能超限。长文本用前缀索引或生成哈希列。' },
            { type: 'p', text: '`ENUM` 的优点是省空间、天然限制取值；缺点是增加枚举值要 `ALTER TABLE`，且排序按内部序号而非字符串。状态经常变化时，用 `VARCHAR` + 应用层校验或字典表更灵活。' }
          ]
        },
        {
          id: 'temporal',
          title: '日期与时间：DATETIME 还是 TIMESTAMP',
          blocks: [
            { type: 'table', caption: '时间类型', head: ['类型', '范围 / 精度', '是否随时区转换', '典型用途'], rows: [
              ['`DATE`', '1000-01-01 至 9999-12-31', '否', '生日、账单日'],
              ['`TIME`', '-838:59:59 至 838:59:59', '否', '时长、营业时间'],
              ['`DATETIME`', '1000-01-01 至 9999-12-31', '否', '创建时间、业务时间'],
              ['`DATETIME(3)`', '同上，毫秒精度', '否', '需要毫秒的日志'],
              ['`TIMESTAMP`', '1970-01-01 至 2038-01-19（UTC）', '是，按会话时区转换', '跨时区的事件时间'],
              ['`YEAR`', '1901 至 2155', '否', '年份']
            ]},
            { type: 'p', text: '`TIMESTAMP` 存储的是 UTC 时间点，读写时按会话 `time_zone` 转换；`DATETIME` 存的是字面日期时间，不做转换。两者没有绝对优劣：跨时区业务常用 TIMESTAMP，生日/合同日期用 DATE，历史时间超过 2038 年必须用 DATETIME。' },
            { type: 'code', caption: '自动维护创建与更新时间', sql: 'CREATE TABLE event_demo (\n  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,\n  name       VARCHAR(80) NOT NULL,\n  starts_at  DATETIME NOT NULL,\n  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,\n  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP\n             ON UPDATE CURRENT_TIMESTAMP\n) ENGINE=InnoDB;' },
            { type: 'code', caption: '日期运算与格式化', sql: "SELECT NOW() AS now_time,\n       CURDATE() AS today,\n       DATE_ADD(CURDATE(), INTERVAL 7 DAY) AS next_week,\n       DATEDIFF('2026-03-31', '2026-03-01') AS days,\n       DATE_FORMAT('2026-03-05 15:45:00', '%Y-%m-%d %H:%i') AS formatted;" },
            { type: 'note', tone: 'tip', title: '范围查询不要用函数包住列', text: '`WHERE DATE(created_at) = \'2026-03-01\'` 会让索引失效。写成 `created_at >= \'2026-03-01\' AND created_at < \'2026-03-02\'`，既准确又能走索引。' }
          ]
        },
        {
          id: 'json-generated',
          title: 'JSON、生成列与不可见列',
          blocks: [
            { type: 'p', text: 'MySQL 8.0 的 `JSON` 是独立类型，插入时校验格式，内部以二进制存储。它适合结构不固定的扩展属性，不适合替代关系建模。`users.profile` 和 `products.attrs` 就是两个例子。' },
            { type: 'code', caption: 'JSON 列与路径查询', sql: "SELECT username,\n       profile->>\'$.gender\' AS gender,\n       JSON_LENGTH(profile->\'$.tags\') AS tag_count\nFROM users\nWHERE JSON_CONTAINS(profile->\'$.tags\', \'\"数码\"\')\nORDER BY id;" },
            { type: 'h3', text: '生成列' },
            { type: 'p', text: '生成列由表达式自动计算，分 `VIRTUAL`（默认，读取时计算）与 `STORED`（写入时计算并存储）。生成列可以被索引，这是给 JSON 字段或复杂表达式加索引的常用手段。' },
            { type: 'code', caption: '给商品加含税价生成列并建索引', sql: 'ALTER TABLE products\n  ADD COLUMN price_with_tax DECIMAL(10,2)\n    GENERATED ALWAYS AS (ROUND(price * 1.1, 2)) VIRTUAL,\n  ADD INDEX idx_products_price_tax (price_with_tax);\n\nSELECT name, price, price_with_tax\nFROM products\nORDER BY price_with_tax DESC\nLIMIT 3;' },
            { type: 'p', text: 'MySQL 8.0.23 还支持 `INVISIBLE` 列：列仍然存在、可以显式查询，但不会出现在 `SELECT *` 的结果里。它适合灰度迁移，不建议用它隐藏业务必填字段。' },
            { type: 'code', caption: '不可见列', sql: 'ALTER TABLE users\n  ADD COLUMN internal_note VARCHAR(200) INVISIBLE NULL;\n\nSELECT * FROM users LIMIT 1;              -- 不包含 internal_note\nSELECT id, internal_note FROM users LIMIT 1; -- 显式查询可见' },
            { type: 'note', tone: 'info', title: '生成列的限制', text: '表达式必须是确定性的，不能包含子查询、非确定性函数或对其他行的引用。虚拟生成列不占存储，但每次读取要计算；存储生成列占空间，写入成本更高。' }
          ]
        },
        {
          id: 'constraints',
          title: '五类约束：让数据库守住底线',
          blocks: [
            { type: 'table', caption: '约束一览', head: ['约束', '作用', '关键细节'], rows: [
              ['`PRIMARY KEY`', '唯一标识一行，非空', 'InnoDB 表只能一个主键，通常用自增 BIGINT'],
              ['`UNIQUE`', '保证列或列组合唯一', '允许一个或多个 NULL；唯一索引会影响写入'],
              ['`NOT NULL`', '禁止 NULL', '业务必填字段必须显式声明'],
              ['`CHECK`', '限制列或行满足布尔表达式', 'MySQL 8.0.16 起真正强制执行；UNKNOWN 视为通过'],
              ['`FOREIGN KEY`', '保证引用完整性', '子表列自动需要索引；父表被引用列需有索引']
            ]},
            { type: 'p', text: '外键动作决定父表记录被更新或删除时子表怎么办：`RESTRICT`/`NO ACTION` 拒绝，`CASCADE` 级联，`SET NULL` 置空（子列必须可空）。InnoDB 会检查外键，导入大批数据时可临时 `SET FOREIGN_KEY_CHECKS=0`，但导入后要改回 1 并校验数据。' },
            { type: 'code', kind: 'syntax', caption: '建表时声明约束', sql: 'CREATE TABLE child_table (\n  id        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,\n  parent_id BIGINT UNSIGNED NOT NULL,\n  code      VARCHAR(20) NOT NULL,\n  amount    DECIMAL(10,2) NOT NULL,\n  status    ENUM(\'new\',\'done\') NOT NULL DEFAULT \'new\',\n  PRIMARY KEY (id),\n  UNIQUE KEY uk_child_code (code),\n  KEY idx_child_parent (parent_id),\n  CONSTRAINT fk_child_parent FOREIGN KEY (parent_id)\n    REFERENCES parent_table (id)\n    ON UPDATE CASCADE ON DELETE RESTRICT,\n  CONSTRAINT chk_child_amount CHECK (amount >= 0)\n) ENGINE=InnoDB;' },
            { type: 'code', caption: '后加与删除约束', sql: 'ALTER TABLE products\n  ADD CONSTRAINT chk_products_name_not_empty\n  CHECK (CHAR_LENGTH(TRIM(name)) > 0);\n\nALTER TABLE products\n  DROP CHECK chk_products_name_not_empty;' },
            { type: 'note', tone: 'warn', title: 'UNIQUE 与 NULL', text: '唯一索引允许多行 NULL，因为 NULL 不等于 NULL。若要“每用户每商品只能一条评论”，`UNIQUE(user_id, product_id)` 在两者都非空时有效；若列可空，需要额外约束或应用层保证。' },
            { type: 'p', text: '约束不是越多越好：外键会增加写入检查与锁竞争；高并发互联网业务常在应用层保证一致性，而金融、内部系统更依赖数据库约束。关键是明确一致性由谁负责。' }
          ]
        },
        {
          id: 'engines',
          title: '存储引擎与表选项',
          blocks: [
            { type: 'table', caption: '常见存储引擎', head: ['引擎', '事务', '锁', '外键', '适用'], rows: [
              ['InnoDB', '支持', '行级', '支持', '默认选择，几乎所有业务表'],
              ['MyISAM', '不支持', '表级', '不支持', '旧系统、只读全文检索（不推荐新项目）'],
              ['MEMORY', '不支持', '表级', '不支持', '会话级临时数据，重启丢失'],
              ['ARCHIVE', '不支持', '行级插入', '不支持', '归档冷数据，压缩高'],
              ['CSV', '不支持', '表级', '不支持', '数据交换，功能有限']
            ]},
            { type: 'code', caption: '表选项', sql: 'CREATE TABLE demo_options (\n  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,\n  name VARCHAR(50) NOT NULL\n) ENGINE=InnoDB\n  DEFAULT CHARSET=utf8mb4\n  COLLATE=utf8mb4_0900_ai_ci\n  ROW_FORMAT=DYNAMIC\n  COMMENT=\'演示表选项\';' },
            { type: 'p', text: 'MySQL 8.0 默认存储引擎是 InnoDB，默认字符集是 utf8mb4。`ROW_FORMAT=DYNAMIC` 支持更长的变长列和更好的压缩；一般不需要手动指定，除非在做迁移或大字段优化。' },
            { type: 'note', tone: 'info', title: 'AUTO_INCREMENT 不保证连续', text: '事务回滚、批量插入、实例重启都可能让自增 ID 出现空洞。它只保证唯一且递增趋势，不能拿“ID 连续”当业务约束。需要业务编号时，单独生成订单号。' }
          ]
        }
      ],
      exercises: [
        {
          q: '创建一张优惠券表 `coupons`，包含自增主键、唯一券码、优惠金额、最低消费、有效期、是否启用和创建时间，并加上合理的检查约束。',
          level: 2,
          tag: '建表',
          hint: '券码用 CHAR，金额用 DECIMAL，有效期用 DATETIME。',
          answer: "CREATE TABLE coupons (\n  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,\n  code        CHAR(8) NOT NULL,\n  discount    DECIMAL(8,2) NOT NULL,\n  min_amount  DECIMAL(10,2) NOT NULL DEFAULT 0.00,\n  starts_at   DATETIME NOT NULL,\n  ends_at     DATETIME NOT NULL,\n  is_active   TINYINT NOT NULL DEFAULT 1,\n  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,\n  PRIMARY KEY (id),\n  UNIQUE KEY uk_coupons_code (code),\n  CONSTRAINT chk_coupons_discount CHECK (discount > 0 AND discount <= 1000),\n  CONSTRAINT chk_coupons_window CHECK (ends_at > starts_at),\n  CONSTRAINT chk_coupons_min CHECK (min_amount >= 0)\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='优惠券';",
          explain: '券码固定长度且唯一，用 `CHAR(8)` + 唯一索引；金额用 `DECIMAL`；有效期用 `DATETIME`，避免 TIMESTAMP 的 2038 限制；`CHECK` 在 8.0.16+ 才真正生效。'
        },
        {
          q: '为下面四个字段选择类型并说明理由：手机号、订单实付金额、用户头像 URL、订单状态（pending/paid/shipped/completed/cancelled）。',
          level: 1,
          tag: '类型选择',
          answerText: '手机号用 `VARCHAR(20)`（可能有国家码、前导 0，且不参与算术）；金额用 `DECIMAL(12,2)`（精确到分）；头像 URL 用 `VARCHAR(500)`（长度可控，若经常超过索引限制则考虑 TEXT）；订单状态用 `ENUM` 或 `VARCHAR(20)` + 字典校验，若状态经常新增则 VARCHAR 更灵活。',
          explain: '不要用 INT 存手机号：会丢前导 0，也无法表示国家码。不要用 FLOAT 存金额。状态类型的选择取决于变更频率与团队约束方式。'
        },
        {
          q: '给 `products` 增加一个虚拟生成列 `price_with_tax`，按 10% 税率四舍五入到分，并为它建立索引。',
          level: 2,
          tag: '生成列',
          answer: 'ALTER TABLE products\n  ADD COLUMN price_with_tax DECIMAL(10,2)\n    GENERATED ALWAYS AS (ROUND(price * 1.1, 2)) VIRTUAL,\n  ADD INDEX idx_products_price_tax (price_with_tax);',
          explain: '虚拟列不占存储，查询时计算；InnoDB 允许在虚拟生成列上建二级索引。生成列表达式必须确定性，不能引用其他行或使用子查询。'
        },
        {
          q: '给 `departments.name` 增加一个检查约束，要求去掉首尾空格后长度大于 0。',
          level: 1,
          tag: '约束',
          answer: 'ALTER TABLE departments\n  ADD CONSTRAINT chk_departments_name\n  CHECK (CHAR_LENGTH(TRIM(name)) > 0);',
          explain: '`TRIM` 去掉首尾空格，`CHAR_LENGTH` 按字符计数。若表中已有空字符串，添加约束会失败，需要先清洗数据；可用 `NOT VALID`？MySQL 不支持该语法，必须先修数据。'
        },
        {
          q: '解释 `ON DELETE CASCADE`、`ON DELETE SET NULL` 与 `ON DELETE RESTRICT` 的区别，并说明各自对列的要求。',
          level: 2,
          tag: '外键',
          answerText: '`CASCADE` 在父行删除时自动删除子行；`SET NULL` 把子表外键列置为 NULL，要求该列可空；`RESTRICT`（或 `NO ACTION`）拒绝删除仍有子行的父行。选择哪种取决于业务：订单明细通常随订单级联删除，员工与部门则可能置空或禁止删除。',
          explain: '外键动作只解决引用完整性，不解决业务语义。比如“删除用户时保留订单”通常用 SET NULL 或软删除，而不是 CASCADE 把订单一起删掉。'
        },
        {
          q: '列出 shop_db 中所有允许 NULL 的列（表名、列名、类型），按表名和列名排序。',
          level: 2,
          tag: '元数据',
          answer: "SELECT TABLE_NAME, COLUMN_NAME, COLUMN_TYPE\nFROM information_schema.COLUMNS\nWHERE TABLE_SCHEMA = 'shop_db'\n  AND IS_NULLABLE = 'YES'\nORDER BY TABLE_NAME, ORDINAL_POSITION;",
          result: '包含 users.city、users.profile、products.attrs、employees.department_id、employees.manager_id、categories.parent_id、orders.paid_at、reviews.content 等',
          explain: '`IS_NULLABLE` 返回 `YES`/`NO` 字符串。查这类元数据时注意当前库名，避免误查其他 schema；若表很多，可加 `TABLE_NAME IN (...)` 限定。'
        }
      ]
    },

    {
      id: 'ddl',
      num: '04',
      unit: 'basics',
      title: '库与表：DDL 全操作',
      subtitle: '建库、建表、改列、加索引、重命名、清空、删除。DDL 的关键不是记语法，而是知道哪些操作会锁表、会隐式提交、会丢数据。',
      level: '基础',
      minutes: 45,
      objectives: [
        '创建、修改、删除数据库并指定字符集',
        '用完整语法创建表与复制表结构',
        '用 ALTER TABLE 增删改列和索引',
        '区分 TRUNCATE、DELETE、DROP 的后果'
      ],
      sections: [
        {
          id: 'database',
          title: '数据库级操作',
          blocks: [
            { type: 'p', text: '数据库在 MySQL 里更接近“schema/命名空间”，一个实例可以有多个库。创建时指定字符集与排序规则，可以避免后续每张表重复声明。' },
            { type: 'code', kind: 'syntax', caption: '数据库 DDL', sql: 'CREATE DATABASE [IF NOT EXISTS] db_name\n  [DEFAULT] CHARACTER SET charset_name\n  [DEFAULT] COLLATE collation_name;\n\nALTER DATABASE db_name\n  CHARACTER SET charset_name\n  COLLATE collation_name;\n\nDROP DATABASE [IF EXISTS] db_name;\n\nSHOW DATABASES;\nSHOW CREATE DATABASE shop_db;\nUSE shop_db;' },
            { type: 'code', caption: '创建练习库', sql: 'CREATE DATABASE IF NOT EXISTS practice_db\n  CHARACTER SET utf8mb4\n  COLLATE utf8mb4_0900_ai_ci;\n\nSHOW CREATE DATABASE practice_db;' },
            { type: 'note', tone: 'warn', title: '字符集只影响新表', text: '`ALTER DATABASE ... CHARACTER SET` 只改变数据库默认值，已经存在的表不会被转换。要转换旧表，需对每张表执行 `ALTER TABLE ... CONVERT TO CHARACTER SET utf8mb4`，并评估索引长度与数据损坏风险。' },
            { type: 'p', text: '`DROP DATABASE` 会删除库中所有表和对象，且不可回滚。生产环境执行前先确认库名、备份与权限，永远不要在脚本里无条件 `DROP DATABASE`。' }
          ]
        },
        {
          id: 'create-table',
          title: 'CREATE TABLE 的完整骨架',
          blocks: [
            { type: 'p', text: '建表语句由列定义、索引/约束定义和表选项三部分组成。列定义至少要有类型；主键、唯一、外键、检查约束既可以写在列后，也可以写在表级。' },
            { type: 'code', kind: 'syntax', caption: '建表语法骨架', sql: 'CREATE [TEMPORARY] TABLE [IF NOT EXISTS] tbl_name (\n  col_name data_type [NOT NULL | NULL] [DEFAULT expr]\n           [AUTO_INCREMENT] [UNIQUE [KEY]] [PRIMARY KEY]\n           [COMMENT \'string\'] [GENERATED ALWAYS AS (expr) [VIRTUAL|STORED]],\n  ...\n  [PRIMARY KEY (col_list)]\n  [UNIQUE [KEY] [index_name] (col_list)]\n  [KEY [index_name] (col_list)]\n  [CONSTRAINT [symbol] FOREIGN KEY (col_list) REFERENCES tbl (col_list)]\n  [CONSTRAINT [symbol] CHECK (expr)]\n) [ENGINE=engine] [DEFAULT CHARSET=charset] [COMMENT=\'string\'];' },
            { type: 'code', caption: '一个结构完整的业务表', sql: "CREATE TABLE IF NOT EXISTS articles (\n  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,\n  author_id   BIGINT UNSIGNED NOT NULL,\n  title       VARCHAR(150) NOT NULL,\n  slug        VARCHAR(160) NOT NULL,\n  content     MEDIUMTEXT NOT NULL,\n  status      ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',\n  published_at DATETIME NULL,\n  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,\n  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,\n  PRIMARY KEY (id),\n  UNIQUE KEY uk_articles_slug (slug),\n  KEY idx_articles_author_status (author_id, status),\n  KEY idx_articles_published (published_at)\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文章';" },
            { type: 'h3', text: '复制表结构：LIKE 与 CTAS' },
            { type: 'code', caption: '两种复制方式', sql: '-- 只复制结构（列、索引），不复制数据与外键定义\nCREATE TABLE orders_copy LIKE orders;\n\n-- 复制结构并灌入查询结果；索引/约束不会完整复制\nCREATE TABLE completed_orders AS\nSELECT * FROM orders WHERE status = \'completed\';\n\n-- 只复制部分列并改名\nCREATE TABLE order_brief AS\nSELECT id, order_no, total_amount\nFROM orders\nWHERE 1 = 0;' },
            { type: 'note', tone: 'warn', title: 'CTAS 不复制索引', text: '`CREATE TABLE ... AS SELECT` 只根据结果集推断列类型，不复制主键、唯一索引、外键和自增属性。需要完整结构用 `LIKE`；需要数据+结构则先 `LIKE` 再 `INSERT ... SELECT`。' }
          ]
        },
        {
          id: 'alter-table',
          title: 'ALTER TABLE：改列、加索引、换约束',
          blocks: [
            { type: 'p', text: '`ALTER TABLE` 是 DDL 中最常用的语句，也是最容易误操作的地方。MySQL 8.0 支持 `ALGORITHM=INSTANT` 的加列等操作，但并非所有变更都能在线完成。' },
            { type: 'code', kind: 'syntax', caption: 'ALTER TABLE 常用动作', sql: 'ALTER TABLE tbl_name\n  ADD [COLUMN] col_name column_definition [FIRST | AFTER col_name],\n  DROP [COLUMN] col_name,\n  MODIFY [COLUMN] col_name new_definition,\n  CHANGE [COLUMN] old_name new_name new_definition,\n  RENAME COLUMN old_name TO new_name,\n  ADD [INDEX|KEY] index_name (col_list),\n  DROP INDEX index_name,\n  ADD CONSTRAINT symbol ... ,\n  DROP FOREIGN KEY fk_symbol,\n  DROP CHECK constraint_name,\n  ALTER COLUMN col_name SET DEFAULT expr,\n  ALGORITHM = INSTANT | INPLACE | COPY,\n  LOCK = NONE | SHARED | EXCLUSIVE;' },
            { type: 'code', caption: '一组列与索引变更', sql: 'ALTER TABLE products\n  ADD COLUMN weight_kg DECIMAL(8,2) NULL AFTER stock,\n  MODIFY COLUMN name VARCHAR(160) NOT NULL,\n  ADD INDEX idx_products_status_created (status, created_at),\n  ALTER COLUMN status SET DEFAULT \'on_sale\';' },
            { type: 'table', caption: 'ALTER 的风险分级', head: ['操作', '常见算法', '风险'], rows: [
              ['末尾加列', 'INSTANT（8.0.29+ 多数场景）', '低，元数据变更'],
              ['改列类型/长度', 'COPY 或 INPLACE', '可能重建表，锁写，长事务阻塞'],
              ['加普通二级索引', 'INPLACE', '可在线，但占 IO、增加写入成本'],
              ['加外键', 'COPY/INPLACE', '校验现有数据，可能失败'],
              ['修改字符集', 'COPY', '重建表，索引长度与数据需评估'],
              ['删除列', 'INSTANT/INPLACE', '数据不可恢复，先备份']
            ]},
            { type: 'p', text: '生产上做 DDL 前先用 `SHOW CREATE TABLE` 和 `EXPLAIN` 了解表结构，再在影子表或低峰期验证。大表变更应使用在线工具（如 gh-ost、pt-online-schema-change）并监控复制延迟。' },
            { type: 'note', tone: 'danger', title: 'DDL 会隐式提交', text: '大多数 DDL 语句会隐式提交当前事务，不能回滚。执行 `ALTER TABLE` 前不要以为还在事务保护中；误删列只能靠备份恢复。' }
          ]
        },
        {
          id: 'rename-truncate-drop',
          title: '重命名、清空与删除',
          blocks: [
            { type: 'table', caption: '三种“清空/删除”', head: ['语句', '删除什么', '可回滚', '自增重置', '速度'], rows: [
              ['`DELETE FROM t [WHERE ...]`', '符合条件的行，可带条件', '是（事务内）', '否', '逐行，慢，产生 undo/binlog'],
              ['`TRUNCATE TABLE t`', '所有行，保留表结构', '否（DDL）', '是', '快，重建表空间'],
              ['`DROP TABLE t`', '表结构与数据全部删除', '否', '不适用', '快']
            ]},
            { type: 'code', caption: '重命名表', sql: 'RENAME TABLE orders_copy TO orders_archive,\n             articles TO articles_old;\n\nALTER TABLE products RENAME TO products_v2;\nALTER TABLE products_v2 RENAME COLUMN weight_kg TO weight;' },
            { type: 'p', text: '`RENAME TABLE` 可以一次重命名多张表，且是原子操作；`ALTER TABLE ... RENAME TO` 一次只能改一张表。重命名不会改变表数据，但视图、存储过程、应用 SQL 中的旧表名会失效。' },
            { type: 'code', caption: '清空练习表', sql: 'TRUNCATE TABLE order_brief;\n-- DELETE 可以带条件，TRUNCATE 不能\nDELETE FROM order_brief WHERE total_amount < 100;' },
            { type: 'note', tone: 'warn', title: 'TRUNCATE 与外键', text: '被外键引用的表通常不能直接 `TRUNCATE`，即使子表为空也可能报错。需要先处理外键关系，或使用 `DELETE`（并接受逐行成本）。' }
          ]
        },
        {
          id: 'temp-and-metadata',
          title: '临时表与元数据查看',
          blocks: [
            { type: 'p', text: '临时表只在当前会话可见，会话结束自动删除。它适合复杂 ETL 的中间结果，不适合跨请求共享。应用层连接池要特别小心：同一个连接可能复用上一次的临时表。' },
            { type: 'code', caption: '临时表', sql: 'CREATE TEMPORARY TABLE tmp_top_products (\n  product_id INT UNSIGNED PRIMARY KEY,\n  total_qty  BIGINT NOT NULL\n) ENGINE=InnoDB;\n\nINSERT INTO tmp_top_products\nSELECT product_id, SUM(quantity)\nFROM order_items\nGROUP BY product_id;\n\nSELECT * FROM tmp_top_products ORDER BY total_qty DESC;\nDROP TEMPORARY TABLE tmp_top_products;' },
            { type: 'code', caption: '查看表结构与状态', sql: "SHOW CREATE TABLE products\\G\nSHOW TABLE STATUS LIKE 'products'\\G\nSHOW INDEX FROM products;\n\nSELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, COLUMN_DEFAULT\nFROM information_schema.COLUMNS\nWHERE TABLE_SCHEMA = 'shop_db' AND TABLE_NAME = 'orders'\nORDER BY ORDINAL_POSITION;" },
            { type: 'note', tone: 'tip', title: '改名前先查依赖', text: 'MySQL 不会因为你重命名表就自动更新视图、触发器或存储过程中的表名。重命名前用 `information_schema.VIEWS`、`ROUTINES`、`TRIGGERS` 搜索旧表名。' }
          ]
        }
      ],
      exercises: [
        {
          q: '创建数据库 `practice_db`（utf8mb4 / utf8mb4_0900_ai_ci），并在其中创建 `notes` 表：自增主键、标题、正文、创建时间，InnoDB，带表注释。',
          level: 1,
          tag: '建库建表',
          answer: "CREATE DATABASE IF NOT EXISTS practice_db\n  CHARACTER SET utf8mb4\n  COLLATE utf8mb4_0900_ai_ci;\n\nUSE practice_db;\n\nCREATE TABLE notes (\n  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,\n  title      VARCHAR(120) NOT NULL,\n  body       TEXT NULL,\n  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,\n  PRIMARY KEY (id)\n) ENGINE=InnoDB\n  DEFAULT CHARSET=utf8mb4\n  COMMENT='练习笔记';",
          explain: '`CREATE DATABASE IF NOT EXISTS` 可重复执行；`USE` 切换当前库；表级字符集继承数据库默认值，这里显式写出便于迁移。'
        },
        {
          q: '用 `CREATE TABLE ... LIKE` 复制 orders 表结构，再确认新表是否有数据、是否有外键。',
          level: 1,
          tag: '复制表',
          answer: 'CREATE TABLE orders_copy LIKE shop_db.orders;\n\nSELECT COUNT(*) FROM shop_db.orders_copy;\nSHOW CREATE TABLE shop_db.orders_copy\\G',
          result: 'COUNT(*) 为 0；新表保留列、索引和自增，但不会复制外键定义',
          explain: '`LIKE` 复制列定义、索引和自增属性，不复制数据，也不复制外键。需要外键时手动 `ALTER TABLE ... ADD CONSTRAINT`。'
        },
        {
          q: '用 CTAS 创建一张 2026 年已完成订单的快照表，只保留订单号、用户 ID、实付金额（总额减优惠）。说明快照表丢了什么。',
          level: 2,
          tag: 'CTAS',
          answer: "CREATE TABLE completed_2026_snapshot AS\nSELECT order_no,\n       user_id,\n       total_amount - discount AS paid_amount\nFROM orders\nWHERE status = 'completed'\n  AND created_at >= '2026-01-01'\n  AND created_at < '2027-01-01';",
          result: '4 行；列类型由结果推断，paid_amount 可能继承 DECIMAL(12,2)',
          explain: 'CTAS 不复制主键、唯一索引、外键、自增和列注释，列类型由表达式推断。作为临时快照可以，作为正式表应显式建表再 `INSERT ... SELECT`。'
        },
        {
          q: '给 `notes` 表增加 `updated_at` 列，写入时自动更新；再按 `created_at` 建一个普通索引。',
          level: 2,
          tag: 'ALTER',
          answer: 'ALTER TABLE notes\n  ADD COLUMN updated_at TIMESTAMP NOT NULL\n    DEFAULT CURRENT_TIMESTAMP\n    ON UPDATE CURRENT_TIMESTAMP AFTER created_at,\n  ADD INDEX idx_notes_created (created_at);',
          explain: '`ON UPDATE CURRENT_TIMESTAMP` 只在行确实发生变化时更新；显式把 `updated_at` 设为其他值时，自动更新不会覆盖。索引名在同一表内必须唯一。'
        },
        {
          q: '把 `notes` 重命名为 `study_notes`，并把 `title` 列改名为 `heading`，类型改为 VARCHAR(160)。',
          level: 1,
          tag: '重命名',
          answer: 'RENAME TABLE notes TO study_notes;\nALTER TABLE study_notes\n  CHANGE COLUMN title heading VARCHAR(160) NOT NULL;',
          explain: '`CHANGE` 可以同时改列名和定义；若只想改定义用 `MODIFY`，只改列名用 `RENAME COLUMN ... TO ...`（8.0）。重命名表后要同步修改应用与视图。'
        },
        {
          q: '比较 DELETE、TRUNCATE、DROP TABLE：分别删除什么、能否回滚、是否重置自增、执行成本如何？',
          level: 2,
          tag: '概念',
          answerText: '`DELETE` 删除符合条件的行，可回滚（事务内），不重置自增，逐行执行并产生大量 undo/binlog；`TRUNCATE` 删除全部行、保留表结构，属于 DDL 不可回滚，重置自增，速度快；`DROP TABLE` 删除表结构和数据，不可回滚。生产环境做批量删除优先分批 DELETE，清空整表才考虑 TRUNCATE。',
          explain: '`TRUNCATE` 不能带 WHERE，也不能像 DELETE 那样触发逐行触发器。若表被外键引用，TRUNCATE 往往直接失败。'
        }
      ]
    },

    {
      id: 'select-basics',
      num: '05',
      unit: 'basics',
      title: 'SELECT 基础：筛选、排序与分页',
      subtitle: 'SELECT 是 MySQL 中使用频率最高的语句。这一章只做一件事：把单表查询写准——选列、过滤、排序、去重、分页，以及理解 NULL 的三值逻辑。',
      level: '基础',
      minutes: 50,
      objectives: [
        '写出带表达式、别名与 DISTINCT 的查询',
        '用比较、逻辑、LIKE、REGEXP 精确筛选',
        '理解 NULL 与 NOT IN 的陷阱',
        '正确使用 ORDER BY 与 LIMIT 分页'
      ],
      sections: [
        {
          id: 'select-list',
          title: 'SELECT 列表：选什么、怎么命名',
          blocks: [
            { type: 'p', text: '`SELECT` 后面不只能是列名，还可以是常量、算术表达式、函数调用和子查询。用 `AS` 起别名既方便阅读，也方便 `ORDER BY` 引用。' },
            { type: 'code', caption: '表达式、别名与常量', sql: "SELECT 1 + 1 AS two,\n       'hello' AS greeting,\n       NOW() AS server_time;\n\nSELECT name,\n       price,\n       price * 0.9 AS price_after_10pct_off,\n       stock * price AS stock_value\nFROM products\nORDER BY stock_value DESC\nLIMIT 5;" },
            { type: 'p', text: '`DISTINCT` 作用于整个 SELECT 列表，而不是紧跟其后的某一列。`SELECT DISTINCT city, level` 去重的是“城市 + 等级”的组合。' },
            { type: 'code', caption: '全行去重与单列去重', sql: 'SELECT DISTINCT city FROM users ORDER BY city;\n\nSELECT DISTINCT city, level\nFROM users\nORDER BY city, level;' },
            { type: 'note', tone: 'warn', title: '少用 SELECT *', text: '`SELECT *` 会读取所有列：宽表、TEXT/BLOB、隐藏列都会增加 IO 和网络开销；表结构变化还可能让应用拿到意外字段。明确列名是更好的工程习惯。' },
            { type: 'p', text: 'MySQL 允许省略 FROM，例如 `SELECT NOW();`，等价于从虚拟表 `DUAL` 查询。它常用于测试表达式或函数。' }
          ]
        },
        {
          id: 'where',
          title: 'WHERE：比较、逻辑与模糊匹配',
          blocks: [
            { type: 'table', caption: '常用过滤运算符', head: ['运算符', '含义', '示例'], rows: [
              ['`=`、`<>` / `!=`', '等于、不等于', '`status = \'paid\'`'],
              ['`<`、`>`、`<=`、`>=`', '大小比较', '`price >= 1000`'],
              ['`<=>`', 'NULL 安全等于', '`NULL <=> NULL` 为 1'],
              ['`IS NULL` / `IS NOT NULL`', '判空', '`city IS NULL`'],
              ['`BETWEEN a AND b`', '闭区间 [a, b]', '`price BETWEEN 100 AND 500`'],
              ['`IN (...)`', '属于集合', '`status IN (\'paid\',\'completed\')`'],
              ['`LIKE`', '通配符匹配，`%` 任意串、`_` 单字符', '`name LIKE \'远航%\'`'],
              ['`REGEXP` / `RLIKE`', '正则匹配', '`email REGEXP \'^[ab]\'`'],
              ['`AND`、`OR`、`NOT`、`XOR`', '逻辑组合', '`city = \'上海\' AND level >= 3`']
            ]},
            { type: 'code', caption: '范围、集合与模糊匹配', sql: "SELECT name, price, stock\nFROM products\nWHERE price BETWEEN 100 AND 2000\n  AND status IN ('on_sale','sold_out')\n  AND name LIKE '%手机%'\nORDER BY price;", out: '轻羽 A2 手机 | 1999.00 | 300' },
            { type: 'h3', text: 'NULL 不是 0，也不是空字符串' },
            { type: 'p', text: 'NULL 表示“未知”。任何与 NULL 的普通比较结果都是 UNKNOWN，而 `WHERE` 只保留结果为 TRUE 的行。所以 `city = NULL` 永远查不到数据，必须写 `city IS NULL`。' },
            { type: 'code', caption: '三值逻辑', sql: 'SELECT NULL = NULL AS eq,\n       NULL <=> NULL AS null_safe_eq,\n       NULL <> 0 AS neq_zero,\n       NULL IS NULL AS is_null;', out: 'eq | null_safe_eq | neq_zero | is_null\nNULL | 1 | NULL | 1' },
            { type: 'note', tone: 'danger', title: 'NOT IN 中的 NULL 陷阱', text: '如果子查询结果包含 NULL，`NOT IN` 可能整体返回 UNKNOWN，导致一行都查不到。需要排除 NULL（`WHERE col IS NOT NULL`）或改用 `NOT EXISTS`。' }
          ]
        },
        {
          id: 'order-by',
          title: 'ORDER BY：让结果稳定可预期',
          blocks: [
            { type: 'p', text: '没有 `ORDER BY` 时，数据库不保证返回顺序。需要稳定结果时必须显式排序，并尽量附加一个唯一列（如 `id`）打破并列，否则分页可能重复或漏行。' },
            { type: 'code', caption: '多列排序与别名', sql: 'SELECT name, price, stock\nFROM products\nORDER BY stock DESC, price ASC, id ASC\nLIMIT 5;' },
            { type: 'p', text: '默认是 `ASC`；NULL 在升序中排在最前，降序中排在最后。若要把 NULL 放最后，可以写 `ORDER BY city IS NULL, city`。' },
            { type: 'code', caption: 'NULL 排序与自定义顺序', sql: "SELECT username, city\nFROM users\nORDER BY city IS NULL, city, id;\n\nSELECT name, status\nFROM products\nORDER BY FIELD(status, 'on_sale', 'sold_out', 'off_sale'), price DESC;" },
            { type: 'note', tone: 'warn', title: 'ORDER BY RAND() 的代价', text: '`ORDER BY RAND()` 会给每一行生成随机数并排序，大表上非常慢。随机抽样可以先用主键范围随机取，或使用应用层随机偏移。' }
          ]
        },
        {
          id: 'limit',
          title: 'LIMIT 与分页',
          blocks: [
            { type: 'p', text: 'MySQL 用 `LIMIT` 截取结果，没有 SQL Server 的 `TOP`。两种写法等价：`LIMIT offset, count` 与 `LIMIT count OFFSET offset`，推荐后者，意图更清楚。' },
            { type: 'code', caption: '分页查询', sql: '-- 第 1 页：前 3 条\nSELECT id, name, price\nFROM products\nORDER BY price DESC, id\nLIMIT 3 OFFSET 0;\n\n-- 第 2 页：跳过 3 条，再取 3 条\nSELECT id, name, price\nFROM products\nORDER BY price DESC, id\nLIMIT 3 OFFSET 3;' },
            { type: 'table', caption: '分页写法对比', head: ['写法', '含义', '建议'], rows: [
              ['`LIMIT 10`', '前 10 行', '等价于 `LIMIT 0, 10`'],
              ['`LIMIT 20, 10`', '跳过 20 行，取 10 行', '老式写法，易与“第 20 页”混淆'],
              ['`LIMIT 10 OFFSET 20`', '跳过 20 行，取 10 行', '推荐，语义清楚'],
              ['`LIMIT 10 OFFSET 100000`', '深分页', '越往后越慢，需用游标/覆盖索引优化']
            ]},
            { type: 'p', text: '深分页慢的原因是数据库仍要扫描并丢弃前 offset 行。常见优化是“记住上一页最后一条的排序键”，下一页从该键之后取，例如 `WHERE id < last_id ORDER BY id DESC LIMIT 20`。' },
            { type: 'note', tone: 'info', title: 'LIMIT 不改变排序语义', text: '`LIMIT` 只是截断最终结果。若不写 `ORDER BY`，每次执行可能返回不同的行；分页场景必须同时保证排序键唯一且稳定。' }
          ]
        },
        {
          id: 'case',
          title: 'CASE：在查询里做条件分支',
          blocks: [
            { type: 'p', text: '`CASE` 有两种形式：简单 CASE 比较一个表达式与若干值；搜索 CASE 按顺序判断布尔条件。它可以用在 SELECT、WHERE、ORDER BY 和聚合中。' },
            { type: 'code', caption: '简单 CASE 与搜索 CASE', sql: "SELECT name,\n       CASE status\n         WHEN 'on_sale' THEN '在售'\n         WHEN 'off_sale' THEN '下架'\n         ELSE '售罄'\n       END AS status_cn,\n       CASE\n         WHEN price < 200 THEN '低价'\n         WHEN price < 3000 THEN '中价'\n         ELSE '高价'\n       END AS price_band\nFROM products\nORDER BY id\nLIMIT 6;" },
            { type: 'p', text: 'CASE 按顺序短路，第一个满足的 `WHEN` 生效。没有 `ELSE` 时返回 NULL。做区间判断时，条件顺序会直接影响结果。' },
            { type: 'code', caption: '用 CASE 做条件聚合', sql: "SELECT COUNT(*) AS total,\n       SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_cnt,\n       SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_cnt\nFROM orders;" },
            { type: 'note', tone: 'tip', title: 'CASE 与 IF 的选择', text: '两个分支用 `IF(cond, a, b)` 更短；三个及以上分支、或需要复用表达式时用 `CASE`。可读性优先，不要为了少写几个字符嵌套 IF。' }
          ]
        },
        {
          id: 'pitfalls',
          title: '单表查询的六个常见坑',
          blocks: [
            { type: 'list', ordered: true, items: [
              '**用 `= NULL` 判空**：结果永远是 UNKNOWN，必须用 `IS NULL`。',
              '**字符串与数字隐式转换**：`WHERE phone = 13800138000` 可能把字符串列转成数字，导致索引失效和意外匹配。',
              '**前导通配符**：`LIKE \'%手机\'` 通常无法使用 B-Tree 前缀索引，数据量大时要考虑全文检索。',
              '**日期用函数包列**：`DATE(created_at) = \'2026-01-01\'` 无法走索引，改用范围。',
              '**分页不排序**：结果顺序不稳定，下一页可能重复。',
              '**SELECT 别名与 WHERE 的时机**：WHERE 阶段看不到 SELECT 别名。'
            ]},
            { type: 'code', caption: '把函数从列上移开', sql: "-- 不推荐\nSELECT * FROM orders\nWHERE DATE(created_at) = '2026-01-05';\n\n-- 推荐：范围条件，可走索引\nSELECT * FROM orders\nWHERE created_at >= '2026-01-05'\n  AND created_at < '2026-01-06';" },
            { type: 'note', tone: 'info', title: '先写对，再写快', text: '这一章的查询都很小，优化器怎么执行都很快。但在大表上，过滤条件的位置、列上的函数和排序键的选择会决定性能。第 12 章和第 19 章会展开。' }
          ]
        }
      ],
      exercises: [
        {
          q: '查询来自上海且等级不低于 3 的用户，显示用户名、城市和积分。',
          level: 1,
          tag: '筛选',
          answer: "SELECT username, city, points\nFROM users\nWHERE city = '上海' AND level >= 3\nORDER BY points DESC;",
          result: 'carol | 上海 | 3200\nalice | 上海 | 1200',
          explain: '`AND` 要求两侧都为真。若改成 `OR`，会把其他城市高等级用户也带进来；组合条件时先用括号明确优先级。'
        },
        {
          q: '找出没有填写城市的用户。',
          level: 1,
          tag: 'NULL',
          answer: 'SELECT id, username, city\nFROM users\nWHERE city IS NULL;',
          result: '6 | frank | NULL',
          explain: '`city = NULL` 不会返回任何行；`IS NULL` 才是判空谓词。`city <> \'上海\'` 也不会返回 city 为 NULL 的行，因为 NULL 比较结果是 UNKNOWN。'
        },
        {
          q: '用正则找出邮箱以 a 或 b 开头的用户。',
          level: 2,
          tag: 'REGEXP',
          answer: "SELECT username, email\nFROM users\nWHERE email REGEXP '^[ab]';",
          result: 'alice | alice@example.com\nbob   | bob@example.com',
          explain: '`^` 锚定开头，`[ab]` 是字符类。MySQL 8.0 使用 ICU 正则，默认大小写不敏感（受排序规则影响）；可用 `REGEXP_LIKE(email, \'^[ab]\', \'c\')` 强制区分大小写。'
        },
        {
          q: '统计 2026 年 1 月的订单数量。',
          level: 2,
          tag: '日期范围',
          hint: '用左闭右开区间，不要用 DATE() 包住列。',
          answer: "SELECT COUNT(*) AS order_count\nFROM orders\nWHERE created_at >= '2026-01-01'\n  AND created_at < '2026-02-01';",
          result: 'order_count\n7',
          explain: '左闭右开区间能正确处理带时分秒的 DATETIME，也能使用 `created_at` 上的索引。`BETWEEN \'2026-01-01\' AND \'2026-01-31\'` 会漏掉 1 月 31 日当天有时间部分的数据。'
        },
        {
          q: '把商品按价格分为低价（<200）、中价（200–2999）、高价（≥3000），统计各档商品数量。',
          level: 2,
          tag: 'CASE',
          answer: "SELECT CASE\n         WHEN price < 200 THEN '低价'\n         WHEN price < 3000 THEN '中价'\n         ELSE '高价'\n       END AS price_band,\n       COUNT(*) AS product_count\nFROM products\nGROUP BY price_band\nORDER BY product_count DESC, price_band;",
          result: '低价 4、中价 3、高价 3（并列时顺序受排序规则影响）',
          explain: 'CASE 的分支按顺序判断，所以第二个分支不必再写 `price >= 200`。按 SELECT 别名分组在 MySQL 中可用，但跨数据库移植性较差；更严谨的写法是重复 CASE 表达式或在派生表中先算列。'
        },
        {
          q: '查询在售商品中价格最高的第 3–5 名（每页 3 条，取第 2 页）。',
          level: 2,
          tag: '分页',
          answer: "SELECT id, name, price\nFROM products\nWHERE status = 'on_sale'\nORDER BY price DESC, id ASC\nLIMIT 3 OFFSET 3;",
          result: '轻羽 A2 手机 1999.00\n晨光台灯 299.00\n云朵抱枕 129.00',
          explain: '在售商品价格排序为 7999、5999、3999、1999、299、129、128、89，第 2 页（offset 3）是 1999、299、129。附加 `id` 作为并列时的次级排序键，保证分页稳定。'
        },
        {
          q: '统计用户覆盖了多少个不同的城市（不把 NULL 算作城市）。',
          level: 1,
          tag: '去重',
          answer: 'SELECT COUNT(DISTINCT city) AS city_count\nFROM users\nWHERE city IS NOT NULL;',
          result: 'city_count\n4',
          explain: '`COUNT(DISTINCT city)` 自动忽略 NULL，但显式写 `WHERE city IS NOT NULL` 意图更清楚。上海、北京、深圳、杭州共 4 个城市。'
        }
      ]
    },

    {
      id: 'aggregation',
      num: '06',
      unit: 'basics',
      title: '聚合、分组与 HAVING',
      subtitle: '从“一行一行看”切换到“一组一组算”。COUNT 的三种写法、NULL 的聚合语义、ONLY_FULL_GROUP_BY 和 WITH ROLLUP，是这一章必须拿下的细节。',
      level: '基础',
      minutes: 45,
      objectives: [
        '正确使用 COUNT、SUM、AVG、MIN、MAX',
        '理解聚合函数对 NULL 的处理',
        '用 GROUP BY 与 HAVING 做分组统计',
        '用 WITH ROLLUP 生成小计与总计'
      ],
      sections: [
        {
          id: 'aggregate-functions',
          title: '聚合函数：把一组行压成一个值',
          blocks: [
            { type: 'table', caption: '核心聚合函数', head: ['函数', '作用', 'NULL 处理'], rows: [
              ['`COUNT(*)`', '统计行数', '不忽略 NULL，统计所有行'],
              ['`COUNT(col)`', '统计该列非 NULL 的行数', '忽略 NULL'],
              ['`COUNT(DISTINCT col)`', '统计非 NULL 的不同值个数', '忽略 NULL'],
              ['`SUM(col)`', '求和', '忽略 NULL；全为 NULL 时返回 NULL'],
              ['`AVG(col)`', '平均值', '忽略 NULL；分母是非 NULL 行数'],
              ['`MIN` / `MAX`', '最小 / 最大值', '忽略 NULL；可用于字符串和日期'],
              ['`GROUP_CONCAT`', '把组内值拼成字符串', '忽略 NULL；可排序、去重、设分隔符'],
              ['`JSON_ARRAYAGG` / `JSON_OBJECTAGG`', '聚合成 JSON 数组 / 对象', '8.0 支持；注意重复键']
            ]},
            { type: 'code', caption: '同一张表的多种聚合', sql: 'SELECT COUNT(*) AS total_orders,\n       COUNT(paid_at) AS paid_orders,\n       SUM(total_amount) AS gross_amount,\n       SUM(discount) AS total_discount,\n       ROUND(AVG(total_amount), 2) AS avg_amount,\n       MIN(created_at) AS first_order,\n       MAX(created_at) AS last_order\nFROM orders;', out: 'total_orders | paid_orders | gross_amount | total_discount | avg_amount | first_order         | last_order\n12           | 8           | 32859.00     | 650.00         | 2738.25    | 2026-01-01 10:00:00 | 2026-03-08 09:15:00' },
            { type: 'p', text: '`COUNT(*)` 与 `COUNT(1)` 在 InnoDB 中通常等价，优化器会选择最小的二级索引扫描；`COUNT(col)` 需要判断 NULL，语义不同。不要用 `COUNT(1)` 来“优化” `COUNT(*)`，两者没有实质差别。' },
            { type: 'code', caption: 'COUNT 的语义差异', sql: "SELECT COUNT(*) AS all_rows,\n       COUNT(city) AS city_non_null,\n       COUNT(DISTINCT city) AS distinct_city,\n       SUM(points) AS points_sum,\n       AVG(points) AS points_avg\nFROM users;", out: 'all_rows | city_non_null | distinct_city | points_sum | points_avg\n8 | 7 | 4 | 8410 | 1051.2500' },
            { type: 'note', tone: 'danger', title: 'AVG 的分母不是行数', text: '`AVG(col)` 只对非 NULL 行求平均。若 8 行中有 2 行 NULL，分母是 6。要按总行数平均，写 `SUM(col) / COUNT(*)`，并处理除零。' }
          ]
        },
        {
          id: 'group-by',
          title: 'GROUP BY：分组的规则',
          blocks: [
            { type: 'p', text: '`GROUP BY` 把指定列或表达式相同的行折叠成一组，SELECT 列表通常只能出现分组列和聚合函数。MySQL 默认启用 `ONLY_FULL_GROUP_BY`，会拒绝含义不明确的非聚合列。' },
            { type: 'code', caption: '单列与多列分组', sql: "SELECT city, COUNT(*) AS user_count\nFROM users\nGROUP BY city\nORDER BY user_count DESC, city;\n\nSELECT status, DATE_FORMAT(created_at, '%Y-%m') AS month,\n       COUNT(*) AS orders,\n       SUM(total_amount - discount) AS revenue\nFROM orders\nGROUP BY status, month\nORDER BY month, status;" },
            { type: 'p', text: '按表达式分组时，SELECT 中应复用同一个表达式，或使用别名（MySQL 允许）。`GROUP BY` 的结果行数通常等于分组键的不同组合数。' },
            { type: 'code', caption: '按条件表达式分组', sql: "SELECT CASE WHEN price >= 3000 THEN '高价' ELSE '平价' END AS band,\n       COUNT(*) AS cnt,\n       ROUND(AVG(price), 2) AS avg_price\nFROM products\nGROUP BY band;" },
            { type: 'note', tone: 'warn', title: 'ONLY_FULL_GROUP_BY 不是找麻烦', text: '`SELECT city, username, COUNT(*) FROM users GROUP BY city` 在默认模式下报错，因为每个城市有多个 username，数据库不知道你要哪一个。可改用 `ANY_VALUE(username)`，但更常见的是重新设计查询。' }
          ]
        },
        {
          id: 'having',
          title: 'HAVING：过滤分组结果',
          blocks: [
            { type: 'p', text: '`WHERE` 在分组前过滤行，`HAVING` 在分组后过滤组。能在 WHERE 做的过滤不要拖到 HAVING，否则会先聚合再丢弃，浪费计算。' },
            { type: 'code', caption: 'WHERE 与 HAVING 分工', sql: "SELECT status,\n       COUNT(*) AS orders,\n       SUM(total_amount - discount) AS revenue\nFROM orders\nWHERE created_at >= '2026-01-01'\nGROUP BY status\nHAVING COUNT(*) >= 2\nORDER BY revenue DESC;", out: 'status | orders | revenue\ncompleted | 4 | 18351.00\npaid | 3 | 2976.00\npending | 2 | 4266.00\ncancelled | 2 | 458.00' },
            { type: 'p', text: '注意上面结果按 revenue 排序：completed 18351、pending 4266、paid 2976、cancelled 458、shipped 只有 1 单被 HAVING 过滤。`HAVING` 里可以直接使用聚合函数，也能引用 SELECT 别名。' },
            { type: 'code', caption: '别名与聚合条件', sql: "SELECT user_id,\n       COUNT(*) AS order_count,\n       SUM(total_amount - discount) AS spent\nFROM orders\nWHERE status <> 'cancelled'\nGROUP BY user_id\nHAVING spent > 1000\nORDER BY spent DESC;" },
            { type: 'note', tone: 'tip', title: 'HAVING 里不要用非分组列', text: '`HAVING city = \'上海\'` 若 city 不在 GROUP BY 中，语义不明确且可能报错。把这类行级条件放到 WHERE。' }
          ]
        },
        {
          id: 'rollup',
          title: 'WITH ROLLUP：小计与总计',
          blocks: [
            { type: 'p', text: '`WITH ROLLUP` 在分组结果后追加更高层级的汇总行。它生成的行用 NULL 表示“这一列被汇总了”，可能与真实数据中的 NULL 混淆，因此 MySQL 8.0 提供 `GROUPING()` 来区分。' },
            { type: 'code', caption: '按状态汇总并追加总计', sql: "SELECT status,\n       COUNT(*) AS orders,\n       SUM(total_amount - discount) AS revenue\nFROM orders\nGROUP BY status WITH ROLLUP;" },
            { type: 'code', caption: '用 GROUPING 标记汇总行', sql: "SELECT IF(GROUPING(status), '全部状态', status) AS status_label,\n       COUNT(*) AS orders,\n       SUM(total_amount - discount) AS revenue\nFROM orders\nGROUP BY status WITH ROLLUP;" },
            { type: 'p', text: '`GROUPING(col)` 返回 1 表示该列在当前汇总行中被聚合掉了，返回 0 表示是真实分组值。它比 `IFNULL(status, \'总计\')` 更准确，因为真实数据也可能为 NULL。' },
            { type: 'note', tone: 'info', title: 'ROLLUP 与 ORDER BY', text: 'MySQL 对 `WITH ROLLUP` 与 `ORDER BY` 的组合有限制，汇总行顺序由实现决定。若必须排序，把 ROLLUP 查询放进派生表，在外层 ORDER BY，并保留一个排序列。' }
          ]
        },
        {
          id: 'group-concat',
          title: 'GROUP_CONCAT 与 JSON 聚合',
          blocks: [
            { type: 'p', text: '有时需要把组内多行拼成一个字符串，例如每个分类下的商品名列表。`GROUP_CONCAT` 支持 `DISTINCT`、`ORDER BY`、`SEPARATOR`，但结果受 `group_concat_max_len` 限制。' },
            { type: 'code', caption: '每个分类的商品列表', sql: "SELECT c.name AS category,\n       COUNT(p.id) AS product_count,\n       GROUP_CONCAT(p.name ORDER BY p.price DESC SEPARATOR ' | ') AS products\nFROM categories AS c\nLEFT JOIN products AS p ON p.category_id = c.id\nGROUP BY c.id, c.name\nORDER BY product_count DESC;", out: '手机 | 2 | 星尘 X1 手机 | 轻羽 A2 手机\n笔记本 | 2 | 远航 16 笔记本 | 远航 14 笔记本\n灯具 | 2 | 夜色落地灯 | 晨光台灯\n图书 | 2 | 高性能 MySQL | MySQL 语法手册\n数码 | 1 | 无线充电器\n家居 | 1 | 云朵抱枕；阅读 | 0 | NULL' },
            { type: 'p', text: '注意：这里统计的是**直接挂载**在该分类下的商品。父分类“数码”不会自动包含“手机”“笔记本”的子商品；要递归汇总，需要 CTE 或层级设计。' },
            { type: 'code', caption: 'JSON 聚合', sql: "SELECT status,\n       JSON_ARRAYAGG(order_no) AS order_nos\nFROM orders\nWHERE status IN ('pending','paid')\nGROUP BY status;" },
            { type: 'note', tone: 'warn', title: '聚合字符串会截断', text: '默认 `group_concat_max_len` 为 1024 字节，超出会被静默截断并产生警告。需要长列表时先 `SET SESSION group_concat_max_len = 100000;`，但更好的做法是让应用层分页取明细。' }
          ]
        },
        {
          id: 'pitfalls',
          title: '聚合查询的五个坑',
          blocks: [
            { type: 'list', ordered: true, items: [
              '**JOIN 后行数膨胀**：一对多连接会让 SUM 重复计算。先聚合子表，再连接，或使用 `SUM(DISTINCT ...)`（仅当语义允许）。',
              '**COUNT 与 LEFT JOIN**：左连接后 `COUNT(*)` 会把“没有匹配”的 1 行也算进去，通常应写 `COUNT(右表.id)`。',
              '**SUM 返回 NULL**：没有行或全为 NULL 时 SUM 为 NULL，展示层可用 `COALESCE(SUM(x), 0)`。',
              '**AVG 分母错误**：忽略 NULL 导致平均值偏高/偏低，必要时用 `SUM/COUNT(*)`。',
              '**HAVING 过滤太晚**：能在 WHERE 过滤的行条件不要放 HAVING。'
            ]},
            { type: 'code', caption: 'LEFT JOIN 计数陷阱', sql: "SELECT c.name,\n       COUNT(*) AS wrong_count,\n       COUNT(p.id) AS right_count\nFROM categories AS c\nLEFT JOIN products AS p ON p.category_id = c.id\nGROUP BY c.id, c.name\nORDER BY c.id;", out: 'wrong_count 会把没有商品的分类算成 1；right_count 才是商品数' },
            { type: 'note', tone: 'info', title: '聚合是窗口函数的基础', text: '第 9 章的窗口函数可以“保留明细行”的同时计算组内排名与累计值。先把这里的 GROUP BY 语义弄透，窗口函数会容易很多。' }
          ]
        }
      ],
      exercises: [
        {
          q: '按城市统计用户数，包含城市为 NULL 的用户，并按人数降序排列。',
          level: 1,
          tag: '分组',
          answer: 'SELECT city, COUNT(*) AS user_count\nFROM users\nGROUP BY city\nORDER BY user_count DESC, city;',
          result: '上海 2、北京 2、深圳 2、杭州 1、NULL 1',
          explain: '`GROUP BY city` 会把所有 NULL 归为同一组，NULL 不是“没有分组”。若要把 NULL 显示成“未知”，用 `IFNULL(city, \'未知\')`。'
        },
        {
          q: '按订单状态统计订单数与实付总额（总额减优惠），并按实付总额降序。',
          level: 2,
          tag: '聚合',
          answer: 'SELECT status,\n       COUNT(*) AS orders,\n       SUM(total_amount - discount) AS revenue\nFROM orders\nGROUP BY status\nORDER BY revenue DESC;',
          result: 'completed 4 18351.00；shipped 1 6158.00；pending 2 4266.00；paid 3 2976.00；cancelled 2 458.00',
          explain: '`SUM` 对每组逐行计算表达式后相加。这里的“实付”仍包含 pending 和 cancelled 订单，业务上通常要加 `WHERE status IN (...)` 限定已支付状态。'
        },
        {
          q: '统计每个商品分类的平均价格，只保留平均价格高于 1000 的分类，并按均价降序。',
          level: 2,
          tag: 'HAVING',
          answer: 'SELECT c.name AS category,\n       COUNT(p.id) AS product_count,\n       ROUND(AVG(p.price), 2) AS avg_price\nFROM categories AS c\nJOIN products AS p ON p.category_id = c.id\nGROUP BY c.id, c.name\nHAVING AVG(p.price) > 1000\nORDER BY avg_price DESC;',
          result: '笔记本 2 6999.00；手机 2 2999.00',
          explain: '`HAVING AVG(p.price) > 1000` 过滤的是分组后的平均值。若用 WHERE 写 `price > 1000`，会先过滤掉便宜商品再求平均，语义完全不同。'
        },
        {
          q: '用 GROUP_CONCAT 列出每个订单的商品名，按订单 ID 排序。',
          level: 2,
          tag: '字符串聚合',
          answer: "SELECT o.id AS order_id,\n       o.order_no,\n       GROUP_CONCAT(p.name ORDER BY p.id SEPARATOR ' / ') AS product_names\nFROM orders AS o\nJOIN order_items AS oi ON oi.order_id = o.id\nJOIN products AS p ON p.id = oi.product_id\nGROUP BY o.id, o.order_no\nORDER BY o.id;",
          result: '订单 3：远航 14 笔记本 / 晨光台灯；订单 4：远航 16 笔记本 / 晨光台灯 等',
          explain: '`GROUP_CONCAT` 里可以写自己的 `ORDER BY`，它不影响外层查询排序。分隔符默认为逗号，这里改成 ` / ` 便于阅读。'
        },
        {
          q: '用 WITH ROLLUP 统计各状态的订单数和总额，并用 GROUPING 标出总计行。',
          level: 3,
          tag: 'ROLLUP',
          answer: "SELECT IF(GROUPING(status), '总计', status) AS status_label,\n       COUNT(*) AS orders,\n       SUM(total_amount - discount) AS revenue\nFROM orders\nGROUP BY status WITH ROLLUP;",
          result: 'completed 4 18351.00；paid 3 2976.00；shipped 1 6158.00；pending 2 4266.00；cancelled 2 458.00；总计 12 32209.00（汇总行顺序不保证）',
          explain: '总计 = 18351 + 6158 + 4266 + 2976 + 458 = 32209。`GROUPING(status)` 在总计行为 1，在其他行为 0，能区分真实 NULL 与汇总 NULL。'
        },
        {
          q: '找出下单至少 2 笔、且非取消订单实付总额超过 1000 的用户，显示用户 ID、订单数和总额。',
          level: 3,
          tag: '综合',
          answer: "SELECT user_id,\n       COUNT(*) AS order_count,\n       SUM(total_amount - discount) AS spent\nFROM orders\nWHERE status <> 'cancelled'\nGROUP BY user_id\nHAVING COUNT(*) >= 2 AND SUM(total_amount - discount) > 1000\nORDER BY spent DESC;",
          result: 'user_id 3：2 笔，14256.00；user_id 1：3 笔，10596.00；user_id 2：2 笔，2155.00',
          explain: 'alice 有 3 笔非取消订单：3999 + 6298 + 299 = 10596；carol 有 2 笔：8098 + 6158 = 14256；bob 有 2 笔：1899 + 256 = 2155。先把 cancelled 放进 WHERE 排除，再用 HAVING 过滤组，顺序不能反。',
          hint: '先排除 cancelled，再 GROUP BY user_id。'
        }
      ]
    }
  );
})();
