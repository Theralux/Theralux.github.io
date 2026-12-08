(function () {
  'use strict';
  window.MYSQL_CHAPTERS = window.MYSQL_CHAPTERS || [];

  window.MYSQL_CHAPTERS.push(
    {
      id: 'dml',
      num: '11',
      unit: 'objects',
      title: '数据修改：INSERT、UPDATE、DELETE',
      subtitle: '写操作才是事故高发区。多行插入、UPSERT、多表更新、限量删除、LOAD DATA，以及每一条语句真正影响多少行，都要心里有数。',
      level: '进阶',
      minutes: 50,
      objectives: [
        '写出单行、多行、查询结果插入与 UPSERT',
        '安全地执行单表/多表 UPDATE 与 DELETE',
        '理解 REPLACE 与 ON DUPLICATE KEY UPDATE 的差异',
        '用 LOAD DATA 批量导入并处理错误'
      ],
      sections: [
        {
          id: 'insert',
          title: 'INSERT：从一行到一批',
          blocks: [
            { type: 'code', kind: 'syntax', caption: 'INSERT 语法骨架', sql: 'INSERT [IGNORE] INTO tbl_name\n  [(col_list)]\n  { VALUES (value_list), ... | SET col = value, ... | SELECT ... }\n  [AS new]\n  [ON DUPLICATE KEY UPDATE col = expr, ...];' },
            { type: 'code', caption: '单行、多行与 SET 写法', sql: "INSERT INTO reviews (product_id, user_id, rating, content)\nVALUES (1, 4, 5, '手感不错');\n\nINSERT INTO reviews (product_id, user_id, rating, content) VALUES\n  (1, 5, 4, '续航满意'),\n  (2, 4, 3, '系统略卡'),\n  (2, 5, 5, '拍照很好');\n\nINSERT INTO reviews\nSET product_id = 3, user_id = 4, rating = 5, content = '屏幕出色';" },
            { type: 'p', text: '多行插入比逐条插入快得多：一次网络往返、一次语句解析、一次事务开销。批量大小要适中，太大可能超过 `max_allowed_packet` 或造成长事务。' },
            { type: 'code', caption: '从查询结果插入', sql: "CREATE TABLE product_snapshot (\n  id INT UNSIGNED PRIMARY KEY,\n  name VARCHAR(120) NOT NULL,\n  price DECIMAL(10,2) NOT NULL,\n  saved_at DATETIME NOT NULL\n);\n\nINSERT INTO product_snapshot (id, name, price, saved_at)\nSELECT id, name, price, NOW()\nFROM products\nWHERE status = 'on_sale';" },
            { type: 'note', tone: 'warn', title: 'INSERT IGNORE 会吞掉错误', text: '`INSERT IGNORE` 不仅忽略重复键，还可能把数据截断、类型转换失败等错误降级为警告。批量导入前明确哪些错误可以忽略，不要习惯性加 IGNORE。' }
          ]
        },
        {
          id: 'upsert',
          title: 'UPSERT：存在就更新，不存在就插入',
          blocks: [
            { type: 'p', text: 'MySQL 没有标准 `MERGE`。实现 UPSERT 的常用方式有两种：`INSERT ... ON DUPLICATE KEY UPDATE` 与 `REPLACE INTO`。前者更安全，后者本质是“删除再插入”。' },
            { type: 'code', caption: 'ON DUPLICATE KEY UPDATE（8.0.19+ 行别名）', sql: "INSERT INTO reviews (product_id, user_id, rating, content)\nVALUES (1, 1, 5, '再次购买，依然满意')\nAS new\nON DUPLICATE KEY UPDATE\n  rating = new.rating,\n  content = new.content;", out: '若 (user_id, product_id) 唯一键冲突，则更新 rating 和 content；否则插入' },
            { type: 'p', text: '8.0.20 起 `VALUES(col)` 写法被标记为弃用，推荐行别名。MySQL 8.0.19 之前只能用 `VALUES(col)` 或先 `SELECT ... FOR UPDATE` 再判断。' },
            { type: 'table', caption: '三种 UPSERT/替换方式', head: ['方式', '冲突时行为', '风险'], rows: [
              ['`ON DUPLICATE KEY UPDATE`', '更新指定列', '触发器、自增消耗；需明确唯一键'],
              ['`INSERT IGNORE`', '跳过该行', '吞掉其他错误，不更新旧数据'],
              ['`REPLACE INTO`', '删除旧行再插入', '触发器被触发两次、外键级联删除、自增值跳变']
            ]},
            { type: 'code', caption: 'REPLACE 的“删除 + 插入”语义', sql: "REPLACE INTO reviews (product_id, user_id, rating, content)\nVALUES (1, 1, 4, '改评价');\n-- 等价于：DELETE 冲突旧行，再 INSERT 新行\n-- 未给出的列会变成默认值或 NULL" },
            { type: 'note', tone: 'danger', title: '不要用 REPLACE 做部分更新', text: '`REPLACE` 未提供的列不会保留旧值，而是取默认值。对于有外键、触发器或自增列的表，删除再插入的副作用可能远超预期。' }
          ]
        },
        {
          id: 'update',
          title: 'UPDATE：单表、多表与限量',
          blocks: [
            { type: 'code', kind: 'syntax', caption: 'UPDATE 语法骨架', sql: 'UPDATE [IGNORE] tbl_name\n  SET col1 = expr1 [, col2 = expr2 ...]\n  [WHERE condition]\n  [ORDER BY ...]\n  [LIMIT row_count];\n\n-- 多表\nUPDATE t1\n  [INNER | LEFT] JOIN t2 ON ...\nSET t1.col = expr, t2.col = expr\n[WHERE ...];' },
            { type: 'code', caption: '单表更新与事务保护', sql: "START TRANSACTION;\n\nUPDATE products\nSET price = ROUND(price * 1.10, 2)\nWHERE category_id = 2 AND status = 'on_sale';\n\nSELECT id, name, price FROM products WHERE category_id = 2;\n-- 确认无误后 COMMIT，否则 ROLLBACK\nROLLBACK;" },
            { type: 'code', caption: '多表更新', sql: "UPDATE products AS p\nJOIN categories AS c ON c.id = p.category_id\nSET p.status = 'off_sale'\nWHERE c.name = '灯具'\n  AND p.stock = 0;" },
            { type: 'p', text: '`UPDATE ... LIMIT` 可以控制单次修改行数，但必须配合 `ORDER BY` 才有确定意义。大批量更新应分批执行，避免长事务、锁等待与主从延迟。' },
            { type: 'note', tone: 'danger', title: '同一张表不能直接在子查询里再改', text: '`UPDATE t SET ... WHERE id IN (SELECT id FROM t ...)` 可能报 `You can\'t specify target table for update in FROM clause`。把子查询包成派生表，或分两步用临时表。' }
          ]
        },
        {
          id: 'delete',
          title: 'DELETE：条件、顺序与级联',
          blocks: [
            { type: 'code', kind: 'syntax', caption: 'DELETE 语法骨架', sql: 'DELETE [IGNORE] FROM tbl_name\n  [WHERE condition]\n  [ORDER BY ...]\n  [LIMIT row_count];\n\n-- 多表删除\nDELETE t1, t2\nFROM t1\nJOIN t2 ON ...\nWHERE ...;' },
            { type: 'code', caption: '安全删除：先查、再限、再确认', sql: "SELECT COUNT(*) FROM reviews WHERE rating <= 2;\n\nSTART TRANSACTION;\nDELETE FROM reviews\nWHERE rating <= 2\nORDER BY id\nLIMIT 100;\nSELECT ROW_COUNT() AS deleted_rows;\n-- 确认后 COMMIT，否则 ROLLBACK\nROLLBACK;" },
            { type: 'p', text: '`DELETE` 支持 `ORDER BY ... LIMIT`，适合分批清理；`TRUNCATE` 不支持条件。MySQL 的 DELETE 没有 `RETURNING` 子句（这是 PostgreSQL/MariaDB 的能力），需要返回被删数据时先用 `SELECT ... FOR UPDATE` 保存。' },
            { type: 'note', tone: 'warn', title: '外键与级联删除', text: '父表删除可能触发 `ON DELETE CASCADE`，把子表数据一起删掉。执行前用 `information_schema.REFERENTIAL_CONSTRAINTS` 查清级联规则；生产删除优先软删除或先归档。' }
          ]
        },
        {
          id: 'load-data',
          title: 'LOAD DATA：批量导入',
          blocks: [
            { type: 'p', text: '`LOAD DATA` 是 MySQL 最快的文本导入方式。默认从服务器端读文件，`LOCAL` 从客户端读文件。`secure_file_priv` 限制服务器端可读目录，`local_infile` 控制客户端本地导入。' },
            { type: 'code', kind: 'syntax', caption: 'LOAD DATA 语法骨架', sql: "LOAD DATA [LOCAL] INFILE 'file.csv'\n[REPLACE | IGNORE]\nINTO TABLE tbl_name\n[CHARACTER SET utf8mb4]\n[FIELDS TERMINATED BY ',' [OPTIONALLY] ENCLOSED BY '\"'\n        ESCAPED BY '\\\\']\n[LINES TERMINATED BY '\\n']\n[IGNORE n LINES]\n[(col1, col2, @var1)]\n[SET col = expr];" },
            { type: 'code', caption: '导入 CSV 到临时表', sql: "CREATE TEMPORARY TABLE tmp_products LIKE products;\n\nLOAD DATA LOCAL INFILE 'E:/data/products.csv'\nINTO TABLE tmp_products\nCHARACTER SET utf8mb4\nFIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '\"'\nLINES TERMINATED BY '\\n'\nIGNORE 1 LINES\n(id, category_id, sku, name, price, stock, status, @attrs)\nSET attrs = NULLIF(@attrs, '');" },
            { type: 'note', tone: 'warn', title: '导入前先校验', text: '文本导入最常见的坑是编码、换行符、引号转义和列顺序。先导入临时表，检查行数、告警和抽样数据，再用 `INSERT ... SELECT` 写入正式表，比直接导入生产表安全得多。' }
          ]
        },
        {
          id: 'write-pitfalls',
          title: '写操作的六个检查项',
          blocks: [
            { type: 'list', ordered: true, items: [
              '**WHERE 是否完整**：先 `SELECT COUNT(*)` 验证影响范围，再写 UPDATE/DELETE。',
              '**是否在事务里**：确认 autocommit 状态；大批量操作显式 `START TRANSACTION`。',
              '**行数是否符合预期**：用 `ROW_COUNT()` 或客户端 affected rows 校验。',
              '**唯一键冲突如何处理**：UPSERT 还是 IGNORE，必须明确。',
              '**触发器与外键的副作用**：级联删除、审计触发器、更新时间戳都会改变结果。',
              '**主从/备份影响**：大批量写会产生大量 binlog，注意延迟与磁盘。'
            ]},
            { type: 'code', caption: '查看影响行数', sql: "UPDATE products SET stock = stock - 1 WHERE id = 1 AND stock > 0;\nSELECT ROW_COUNT() AS affected;\n\n-- 没有库存时 affected = 0，应用层应据此判断扣减是否成功" },
            { type: 'note', tone: 'info', title: '乐观锁与条件更新', text: '库存扣减常用 `UPDATE ... SET stock = stock - 1 WHERE id = ? AND stock >= 1`，用 affected rows 判断是否成功。这比“先查再改”更能抵抗并发。' }
          ]
        }
      ],
      exercises: [
        {
          q: '把在售商品复制到 `product_price_backup` 表（含 id、name、price、saved_at），用一条 INSERT ... SELECT 完成。',
          level: 1,
          tag: 'INSERT SELECT',
          answer: 'CREATE TABLE product_price_backup (\n  id INT UNSIGNED PRIMARY KEY,\n  name VARCHAR(120) NOT NULL,\n  price DECIMAL(10,2) NOT NULL,\n  saved_at DATETIME NOT NULL\n);\n\nINSERT INTO product_price_backup (id, name, price, saved_at)\nSELECT id, name, price, NOW()\nFROM products\nWHERE status = \'on_sale\';',
          result: '8 行（在售商品）',
          explain: '`INSERT ... SELECT` 的列顺序按位置对应，务必显式写列清单。备份表不复制原表索引/约束，需要时自行添加。'
        },
        {
          q: '在一个事务里把手机分类的在售商品价格上调 10%，查询确认后回滚，保证示例数据不被修改。',
          level: 2,
          tag: 'UPDATE',
          answer: "START TRANSACTION;\n\nUPDATE products AS p\nJOIN categories AS c ON c.id = p.category_id\nSET p.price = ROUND(p.price * 1.10, 2)\nWHERE c.name = '手机' AND p.status = 'on_sale';\n\nSELECT id, name, price FROM products WHERE category_id = 2;\nROLLBACK;",
          result: '事务内手机价格变为 4398.90、2198.90；回滚后恢复',
          explain: '多表 UPDATE 用 JOIN 找到目标行。`ROLLBACK` 必须在事务中执行；DDL 会隐式提交，不要把 ALTER 混进来。'
        },
        {
          q: '给所有 2026 年 1 月创建的 pending 订单加 100 元优惠，但优惠后不能超过订单总额。',
          level: 3,
          tag: '条件更新',
          answer: "UPDATE orders\nSET discount = LEAST(discount + 100, total_amount)\nWHERE status = 'pending'\n  AND created_at >= '2026-01-01'\n  AND created_at < '2026-02-01';",
          result: '订单 1：discount 从 0 变为 100；订单 11 不在 1 月，不受影响',
          explain: '`LEAST(discount + 100, total_amount)` 保证优惠不超过总额。`created_at` 用左闭右开区间，能走索引。'
        },
        {
          q: '用 UPSERT 把商品 1 的库存同步为 88；如果商品不存在则插入一条最小记录（仅演示语法）。',
          level: 2,
          tag: 'UPSERT',
          answer: "INSERT INTO products (id, category_id, sku, name, price, stock, status)\nVALUES (1, 2, 'SKU-PHONE-01', '星尘 X1 手机', 3999.00, 88, 'on_sale')\nAS new\nON DUPLICATE KEY UPDATE stock = new.stock;",
          result: '商品 1 的 stock 更新为 88；其他列保持不变',
          explain: '冲突检测依赖主键或唯一键。这里 id=1 冲突，因此只更新 stock。行别名 `new` 是 8.0.19+ 推荐写法；旧版用 `VALUES(stock)`。'
        },
        {
          q: '分批删除 `reviews` 中评分小于等于 2 的记录，每次最多 100 行，按 id 排序。',
          level: 2,
          tag: 'DELETE',
          answer: "DELETE FROM reviews\nWHERE rating <= 2\nORDER BY id\nLIMIT 100;\n\nSELECT ROW_COUNT() AS deleted_rows;",
          result: '当前数据中评分最低为 3，删除 0 行',
          explain: '`ORDER BY` + `LIMIT` 让每批删除确定且可控。循环执行直到 `ROW_COUNT() = 0`，每批之间可短暂停顿，降低锁与复制压力。'
        },
        {
          q: '写一条 LOAD DATA 语句，把 CSV 导入临时表 `tmp_products`，跳过首行，字段用逗号分隔、双引号包裹。',
          level: 3,
          tag: '批量导入',
          answer: "LOAD DATA LOCAL INFILE 'E:/data/products.csv'\nINTO TABLE tmp_products\nCHARACTER SET utf8mb4\nFIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '\"'\nLINES TERMINATED BY '\\n'\nIGNORE 1 LINES\n(id, category_id, sku, name, price, stock, status, @attrs)\nSET attrs = NULLIF(@attrs, '');",
          explain: '`@attrs` 先接住原始字符串，再用 `NULLIF` 把空串转成 NULL，避免把空字符串写进 JSON 列导致报错。使用 LOCAL 时客户端需启用 `--local-infile=1`。'
        }
      ]
    },

    {
      id: 'indexes-explain',
      num: '12',
      unit: 'objects',
      title: '索引与执行计划',
      subtitle: '索引不是“加了就快”。这一章从 InnoDB B+Tree 讲到联合索引、覆盖索引、函数索引，再学会用 EXPLAIN 判断：到底走了哪个索引，为什么没走。',
      level: '进阶',
      minutes: 60,
      objectives: [
        '解释聚簇索引与二级索引的查找路径',
        '设计符合最左前缀与排序需求的联合索引',
        '读懂 EXPLAIN 的 type、key、rows、Extra',
        '识别索引失效的常见写法'
      ],
      sections: [
        {
          id: 'btree',
          title: 'InnoDB 的索引长什么样',
          blocks: [
            { type: 'p', text: 'InnoDB 使用 B+Tree：非叶子节点存键与页指针，叶子节点按键有序并用链表连接。主键索引就是聚簇索引，叶子节点直接存放整行数据；二级索引的叶子节点存放“索引列 + 主键值”，查非覆盖列时需要回表。' },
            { type: 'code', caption: '主键查找与二级索引查找', sql: "-- 聚簇索引：按主键定位整行\nSELECT * FROM orders WHERE id = 3;\n\n-- 二级索引：先查 idx_orders_user_created 得到主键，再回表\nSELECT * FROM orders WHERE user_id = 1 ORDER BY created_at DESC;" },
            { type: 'p', text: '因为二级索引存主键，主键越短，所有二级索引越小。大表主键优先 `BIGINT UNSIGNED` 自增或有序 ID，避免用长 UUID 字符串；随机 UUID 还会导致页分裂与写入放大。' },
            { type: 'note', tone: 'info', title: '覆盖索引', text: '如果查询需要的列都在索引里，数据库不用回表。例如 `INDEX(user_id, created_at)` 对 `SELECT created_at FROM orders WHERE user_id=1` 可能是覆盖索引；`EXPLAIN` 的 Extra 显示 `Using index`。' }
          ]
        },
        {
          id: 'index-types',
          title: '索引类型与创建方式',
          blocks: [
            { type: 'table', caption: '常见索引', head: ['类型', '作用', '注意'], rows: [
              ['主键索引', '唯一、非空，聚簇', '每表一个'],
              ['唯一索引', '保证唯一', '允许多个 NULL'],
              ['普通二级索引', '加速等值/范围/排序', '最常用'],
              ['联合索引', '多列组合', '遵循最左前缀'],
              ['前缀索引', '只索引字符串前 N 个字符', '选择性可能不足，无法覆盖完整列'],
              ['降序索引', '显式支持 DESC 排序', '8.0 才真正生效'],
              ['不可见索引', '优化器默认不用，可测试删除影响', '8.0 支持'],
              ['函数索引', '对表达式建索引', '8.0.13+，表达式要确定'],
              ['全文索引', 'MATCH ... AGAINST', 'InnoDB 支持，中文需 ngram'],
              ['空间索引', 'GIS 几何列', 'InnoDB 支持，列需 SRID']
            ]},
            { type: 'code', caption: '在演示表上创建与删除索引', sql: 'CREATE TABLE index_demo (\n  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,\n  code VARCHAR(20) NOT NULL,\n  name VARCHAR(50) NOT NULL\n) ENGINE=InnoDB;\n\nCREATE UNIQUE INDEX uk_index_demo_code ON index_demo (code);\nCREATE INDEX idx_index_demo_name ON index_demo (name);\n\nDROP INDEX uk_index_demo_code ON index_demo;\nDROP INDEX idx_index_demo_name ON index_demo;\nDROP TABLE index_demo;' },
            { type: 'code', caption: '不可见索引与函数索引', sql: 'ALTER TABLE orders ALTER INDEX idx_orders_status_created INVISIBLE;\n\nCREATE INDEX idx_users_city_lower\n  ON users ((LOWER(city)));\n\nSELECT * FROM users WHERE LOWER(city) = \'shanghai\';' },
            { type: 'note', tone: 'warn', title: '索引不是越多越好', text: '每个二级索引都会增加写入成本、占用缓冲池，并让优化器选择更多。低选择性列（如状态只有 3 个值）单独建索引往往收益很低，通常应放在联合索引的后续位置。' }
          ]
        },
        {
          id: 'design',
          title: '联合索引与最左前缀',
          blocks: [
            { type: 'p', text: '联合索引 `(a, b, c)` 先按 a 排序，a 相同再按 b，b 相同再按 c。它能高效支持 `a`、`a,b`、`a,b,c` 的前缀条件；跳过 a 直接查 b 通常无法使用该索引（除非触发索引跳跃扫描等特殊优化）。' },
            { type: 'code', caption: '联合索引的使用与失效', sql: "-- 索引 idx_products_category_price (category_id, price)\n\n-- 可用：等值 + 范围\nSELECT * FROM products\nWHERE category_id = 2 AND price > 1000;\n\n-- 可用：仅 category_id\nSELECT * FROM products WHERE category_id = 2;\n\n-- 通常不可用：跳过最左列\nSELECT * FROM products WHERE price > 1000;\n\n-- 不可用：列上做函数运算\nSELECT * FROM products WHERE price * 1.1 > 5000;" },
            { type: 'table', caption: '联合索引列顺序原则', head: ['场景', '建议', '原因'], rows: [
              ['等值 + 范围', '等值列在前，范围列在后', '范围列之后无法继续用于精确定位'],
              ['等值 + 排序', '等值列在前，排序列在后', '避免额外 filesort'],
              ['高选择性 + 低选择性', '高选择性通常在前', '但要以实际查询模式为准'],
              ['多个查询共用', '优先覆盖高频、最左前缀', '不为每个查询单独建索引'],
              ['覆盖查询', '把 SELECT 需要的列加入索引', '避免回表，但索引变大']
            ]},
            { type: 'code', caption: '为“状态 + 时间”分页设计索引', sql: 'SELECT id, order_no, created_at\nFROM orders\nWHERE status = \'completed\'\nORDER BY created_at DESC, id DESC\nLIMIT 20;\n\n-- 覆盖过滤、排序与输出\nALTER TABLE orders\n  ADD INDEX idx_orders_status_created_id (status, created_at, id);' },
            { type: 'note', tone: 'tip', title: '用 EXPLAIN 验证，而不是猜', text: '同一个索引在不同数据分布下可能被优化器放弃。设计后必须用真实数据量、真实参数执行 `EXPLAIN` / `EXPLAIN ANALYZE`。' }
          ]
        },
        {
          id: 'explain',
          title: '读懂 EXPLAIN',
          blocks: [
            { type: 'p', text: '`EXPLAIN` 显示优化器选择的访问路径，不真正执行查询（8.0.18+ 的 `EXPLAIN ANALYZE` 会执行）。先看 `type` 和 `key` 判断访问方式，再看 `rows` 与 `filtered` 估算过滤比例，最后看 `Extra` 是否出现临时表、文件排序。' },
            { type: 'table', caption: 'type 常见取值（从好到差）', head: ['type', '含义', '说明'], rows: [
              ['`system` / `const`', '常量查找', '主键/唯一索引等值，最多一行'],
              ['`eq_ref`', '联表时唯一索引查找', '常见于主键 JOIN'],
              ['`ref`', '非唯一索引等值查找', '可能多行'],
              ['`range`', '索引范围扫描', '`BETWEEN`、`>`、`IN`'],
              ['`index`', '全索引扫描', '比全表好，但仍扫全部索引'],
              ['`ALL`', '全表扫描', '需要重点检查']
            ]},
            { type: 'code', caption: '分析一条订单查询', sql: "EXPLAIN\nSELECT id, order_no, created_at\nFROM orders\nWHERE status = 'completed'\nORDER BY created_at DESC\nLIMIT 20;" },
            { type: 'table', caption: 'EXPLAIN 关键列', head: ['列', '看什么'], rows: [
              ['`id`', '查询块编号，子查询/ UNION 会有多行'],
              ['`select_type`', 'SIMPLE、PRIMARY、SUBQUERY、DERIVED、UNION 等'],
              ['`table`', '访问的表或派生表'],
              ['`partitions`', '命中的分区'],
              ['`type`', '访问类型，优先 const/eq_ref/ref/range'],
              ['`possible_keys`', '理论上可用的索引'],
              ['`key`', '实际选择的索引；NULL 表示未用索引'],
              ['`key_len`', '使用的索引字节数，可判断联合索引用了几列'],
              ['`ref`', '与索引比较的列或常量'],
              ['`rows`', '估算扫描行数'],
              ['`filtered`', '扫描后剩余百分比'],
              ['`Extra`', 'Using index / where / temporary / filesort 等']
            ]},
            { type: 'code', caption: 'JSON 与树形执行计划', sql: 'EXPLAIN FORMAT=TREE\nSELECT * FROM orders WHERE status = \'paid\';\n\nEXPLAIN FORMAT=JSON\nSELECT * FROM orders WHERE status = \'paid\';\n\nEXPLAIN ANALYZE\nSELECT status, COUNT(*) FROM orders GROUP BY status;' },
            { type: 'note', tone: 'warn', title: 'rows 是估算值', text: '`rows` 来自统计信息，不是精确行数。统计信息过期时，优化器可能选错索引；用 `ANALYZE TABLE` 更新统计，再重新评估。' }
          ]
        },
        {
          id: 'extra',
          title: 'Extra 里的信号',
          blocks: [
            { type: 'table', caption: '常见 Extra', head: ['Extra', '含义', '行动'], rows: [
              ['`Using index`', '覆盖索引，无需回表', '好事，保持'],
              ['`Using where`', '读取后再过滤', '检查能否把条件下推到索引'],
              ['`Using index condition`', '索引条件下推（ICP）', '通常好事'],
              ['`Using temporary`', '使用内部临时表', '检查 GROUP BY/UNION/派生表'],
              ['`Using filesort`', '额外排序', '尝试让 ORDER BY 走索引'],
              ['`Using join buffer`', 'Join 无索引，使用缓冲', '检查连接列索引'],
              ['`Using MRR`', '多范围读优化', '通常与范围扫描有关']
            ]},
            { type: 'code', caption: '消除 filesort 的索引', sql: "-- 示例库已有 idx_orders_status_created (status, created_at)\nSELECT id, created_at FROM orders\nWHERE status = 'paid'\nORDER BY created_at DESC;\n\n-- 若还没有，可创建同样的联合索引：\n-- ALTER TABLE orders\n--   ADD INDEX idx_orders_status_created_sort (status, created_at);\n\nEXPLAIN SELECT id, created_at FROM orders\nWHERE status = 'paid'\nORDER BY created_at DESC;" },
            { type: 'note', tone: 'info', title: 'filesort 不一定是磁盘排序', text: '`Using filesort` 只是“需要额外排序步骤”，小结果集可能在内存完成。不要为了消除这个词盲目加索引，先看排序行数与实际耗时。' }
          ]
        },
        {
          id: 'maintenance',
          title: '索引提示、统计信息与失效场景',
          blocks: [
            { type: 'code', caption: '索引提示与优化器提示', sql: "SELECT * FROM orders FORCE INDEX (idx_orders_status_created)\nWHERE status = 'paid';\n\nSELECT /*+ MAX_EXECUTION_TIME(1000) */ *\nFROM orders WHERE status = 'paid';\n\nANALYZE TABLE orders;\nSHOW INDEX FROM orders;" },
            { type: 'list', ordered: true, items: [
              '**列上使用函数**：`WHERE DATE(created_at) = ...`，改成范围条件。',
              '**隐式类型转换**：字符串列传数字，或数字列传字符串，可能使索引失效。',
              '**前导通配符**：`LIKE \'%abc\'` 无法利用普通 B-Tree 前缀。',
              '**OR 跨多个索引列**：可能触发 index merge，也可能退化为全表。',
              '**联合索引跳过最左列**：除非满足覆盖索引或跳跃扫描条件。',
              '**低选择性列单独建索引**：如 `status` 只有 3 个值，优化器可能直接全表。'
            ]},
            { type: 'note', tone: 'danger', title: 'FORCE INDEX 不是性能开关', text: '强制索引只在确认优化器选错、且数据分布稳定时使用。数据增长后强制索引可能变成新的瓶颈，必须定期复审。' }
          ]
        }
      ],
      exercises: [
        {
          q: '为“按 status 过滤、按 created_at 倒序分页”的订单查询设计联合索引，并写出验证 SQL。',
          level: 2,
          tag: '联合索引',
          answer: 'ALTER TABLE orders\n  ADD INDEX idx_orders_status_created_page (status, created_at, id);\n\nEXPLAIN\nSELECT id, order_no, created_at\nFROM orders\nWHERE status = \'completed\'\nORDER BY created_at DESC, id DESC\nLIMIT 20;',
          explain: '等值列 `status` 在前，排序列 `created_at`、`id` 在后。把 `id` 也放进索引可支持稳定排序并尽量覆盖查询；是否覆盖取决于 SELECT 的列。'
        },
        {
          q: '下面查询为什么可能用不上 `idx_products_category_price`？给出改写。\n`SELECT * FROM products WHERE category_id = 2 AND price * 1.1 > 5000;`',
          level: 2,
          tag: '索引失效',
          answer: 'SELECT * FROM products\nWHERE category_id = 2\n  AND price > 5000 / 1.1;',
          explain: '`price * 1.1` 对列做了函数运算，B-Tree 无法按原值定位。把运算移到常量侧，条件变成 `price > ...` 后，`(category_id, price)` 索引才能用于范围扫描。'
        },
        {
          q: 'EXPLAIN 的 type 是 ALL、key 为 NULL、rows 很大，通常说明什么？下一步怎么查？',
          level: 1,
          tag: 'EXPLAIN',
          answerText: '说明优化器选择了全表扫描，没有使用索引。下一步先看 WHERE/JOIN/ORDER BY 涉及的列是否有合适索引，再用 `SHOW INDEX` 确认现有索引，检查是否存在函数、隐式转换、前导通配符或最左前缀缺失；最后用 `EXPLAIN ANALYZE` 看真实耗时与行数。',
          explain: 'ALL 不总是坏事：小表、低选择性条件、需要读取大部分行时，全表扫描可能比走索引更便宜。要结合表大小与过滤比例判断。'
        },
        {
          q: '为 `SELECT user_id, SUM(total_amount) FROM orders WHERE status = \'completed\' GROUP BY user_id` 设计一个尽量覆盖的索引。',
          level: 3,
          tag: '覆盖索引',
          answer: 'ALTER TABLE orders\n  ADD INDEX idx_orders_status_user_amount (status, user_id, total_amount);',
          explain: '`status` 等值过滤在前，`user_id` 用于分组，`total_amount` 用于聚合。若索引包含这三列，查询可能显示 `Using index`，避免回表。索引变宽会增加写入成本，需权衡。'
        },
        {
          q: '把 `idx_orders_status_created` 设为不可见，验证影响后再恢复可见。',
          level: 2,
          tag: '不可见索引',
          answer: 'ALTER TABLE orders ALTER INDEX idx_orders_status_created INVISIBLE;\n-- 观察慢查询与 EXPLAIN，确认无影响\nALTER TABLE orders ALTER INDEX idx_orders_status_created VISIBLE;',
          explain: '不可见索引仍会维护，但优化器默认忽略。它是“灰度删除索引”的安全手段；观察期要覆盖完整业务周期，包括报表和批处理。'
        },
        {
          q: '列出 orders 表上的索引名、列顺序和唯一性。',
          level: 2,
          tag: '元数据',
          answer: "SELECT INDEX_NAME, SEQ_IN_INDEX, COLUMN_NAME, NON_UNIQUE\nFROM information_schema.STATISTICS\nWHERE TABLE_SCHEMA = 'shop_db'\n  AND TABLE_NAME = 'orders'\nORDER BY INDEX_NAME, SEQ_IN_INDEX;",
          result: 'PRIMARY(id)、uk_orders_no(order_no)、idx_orders_user_created(user_id,created_at)、idx_orders_status_created(status,created_at)',
          explain: '`STATISTICS` 每行对应索引中的一列，`SEQ_IN_INDEX` 是列在联合索引中的顺序。`NON_UNIQUE=0` 表示唯一索引。'
        }
      ]
    },

    {
      id: 'views-temp',
      num: '13',
      unit: 'objects',
      title: '视图、临时表与物化汇总',
      subtitle: '视图是保存下来的查询，不存数据；临时表是会话级的工作台；MySQL 没有原生物化视图，但可以用汇总表 + 调度实现。分清三者，才能把复杂查询放到正确的位置。',
      level: '进阶',
      minutes: 40,
      objectives: [
        '创建、替换、删除视图并控制算法与权限',
        '判断视图是否可更新、何时用 WITH CHECK OPTION',
        '用临时表保存会话级中间结果',
        '用汇总表模拟物化视图'
      ],
      sections: [
        {
          id: 'create-view',
          title: '创建视图：保存一条查询',
          blocks: [
            { type: 'p', text: '视图是一个命名查询。查询视图时，MySQL 可能把视图定义合并进外层查询（MERGE），也可能先物化到临时表（TEMPTABLE）。视图本身不存储业务数据。' },
            { type: 'code', kind: 'syntax', caption: 'CREATE VIEW 语法', sql: 'CREATE [OR REPLACE]\n  [ALGORITHM = {UNDEFINED | MERGE | TEMPTABLE}]\n  [DEFINER = user@host]\n  [SQL SECURITY {DEFINER | INVOKER}]\n  VIEW view_name [(column_list)] AS\n  SELECT ...\n  [WITH [CASCADED | LOCAL] CHECK OPTION];' },
            { type: 'code', caption: '订单汇总视图', sql: "CREATE OR REPLACE\n  ALGORITHM = MERGE\n  SQL SECURITY INVOKER\nVIEW v_order_summary AS\nSELECT o.id,\n       o.order_no,\n       u.username,\n       o.status,\n       o.total_amount,\n       o.total_amount - o.discount AS paid_amount,\n       o.created_at\nFROM orders AS o\nJOIN users AS u ON u.id = o.user_id;" },
            { type: 'p', text: '`SQL SECURITY INVOKER` 表示用查询者的权限执行；`DEFINER` 表示用视图创建者的权限执行。默认是 DEFINER，跨账号共享视图时要特别小心权限放大。' },
            { type: 'code', caption: '查看与删除视图', sql: "SHOW CREATE VIEW v_order_summary\\G\n\nSELECT * FROM information_schema.VIEWS\nWHERE TABLE_SCHEMA = 'shop_db';\n\nDROP VIEW IF EXISTS v_order_summary;" },
            { type: 'note', tone: 'warn', title: '视图不能替代索引', text: '把复杂 JOIN 包成视图不会自动变快，外层 WHERE 仍要穿透到基表。若视图含聚合、UNION、DISTINCT，常被物化，过滤条件可能无法下推。' }
          ]
        },
        {
          id: 'updatable-view',
          title: '可更新视图与 CHECK OPTION',
          blocks: [
            { type: 'p', text: '简单视图可以执行 INSERT/UPDATE/DELETE，但必须与基表行一一对应。包含聚合、DISTINCT、GROUP BY、UNION、窗口函数、子查询等通常不可更新。' },
            { type: 'code', caption: '可更新视图 + 检查选项', sql: "CREATE OR REPLACE VIEW v_on_sale_products AS\nSELECT id, category_id, sku, name, price, stock, status\nFROM products\nWHERE status = 'on_sale'\nWITH CHECK OPTION;\n\nUPDATE v_on_sale_products\nSET price = 3999.00\nWHERE id = 1;" },
            { type: 'p', text: '`WITH CHECK OPTION` 阻止通过视图写出“视图之后查不到”的行。例如把 `status` 改成 `off_sale` 会被拒绝，因为修改后的行不再满足视图的 WHERE 条件。' },
            { type: 'code', caption: '会被 CHECK OPTION 拒绝的更新', sql: "UPDATE v_on_sale_products\nSET status = 'off_sale'\nWHERE id = 1;\n-- ERROR 1369: CHECK OPTION failed 'shop_db.v_on_sale_products'" },
            { type: 'note', tone: 'info', title: 'LOCAL 与 CASCADED', text: '`CASCADED` 会检查当前视图及其依赖视图的条件；`LOCAL` 只检查当前视图。嵌套视图时，默认的 CASCADED 更严格，也更符合“不能写出视图边界”的直觉。' }
          ]
        },
        {
          id: 'temp-tables',
          title: '临时表：会话里的工作台',
          blocks: [
            { type: 'p', text: '`CREATE TEMPORARY TABLE` 创建的表只在当前连接可见，连接断开自动删除。同名的临时表会遮蔽永久表，`DROP TEMPORARY TABLE` 只删临时表。' },
            { type: 'code', caption: '临时表保存中间结果', sql: 'CREATE TEMPORARY TABLE tmp_product_qty (\n  product_id INT UNSIGNED PRIMARY KEY,\n  total_qty BIGINT NOT NULL\n) ENGINE=InnoDB;\n\nINSERT INTO tmp_product_qty (product_id, total_qty)\nSELECT product_id, SUM(quantity)\nFROM order_items\nGROUP BY product_id;\n\nSELECT p.name, t.total_qty\nFROM tmp_product_qty AS t\nJOIN products AS p ON p.id = t.product_id\nORDER BY t.total_qty DESC;\n\nDROP TEMPORARY TABLE tmp_product_qty;' },
            { type: 'p', text: '临时表适合多步 ETL、复杂报表和需要复用中间结果的存储过程。应用连接池中，连接被复用后临时表可能残留，务必在逻辑结束时显式删除，或使用独立连接。' },
            { type: 'table', caption: '临时表 vs 永久表', head: ['特性', '临时表', '永久表'], rows: [
              ['可见范围', '当前会话', '所有有权限的连接'],
              ['生命周期', '连接断开/显式删除', '持久'],
              ['能否同名遮蔽', '可以', '不适用'],
              ['复制', '通常不参与复制', '参与'],
              ['适用', '中间结果、批处理', '业务数据']
            ]},
            { type: 'note', tone: 'warn', title: '临时表也会写磁盘', text: '临时表默认使用 InnoDB，数据量大时会落盘。`tmp_table_size`、`max_heap_table_size` 影响内部临时表何时转磁盘；不要把大结果集长期留在临时表。' }
          ]
        },
        {
          id: 'derived-vs-temp',
          title: '派生表、CTE 与临时表怎么选',
          blocks: [
            { type: 'table', caption: '三种中间结果', head: ['方式', '作用域', '复用次数', '适用'], rows: [
              ['派生表', '单条语句', '通常一次', '简单拆分，随查随用'],
              ['CTE', '单条语句', '可多次引用但未必物化', '提升可读性、递归'],
              ['临时表', '整个会话', '可多次、可加索引', '复杂 ETL、多语句复用'],
              ['汇总表', '永久', '跨请求', '报表、指标、物化视图替代']
            ]},
            { type: 'code', caption: '派生表与 CTE 的等价写法', sql: '-- 派生表\nSELECT * FROM (\n  SELECT user_id, COUNT(*) AS cnt\n  FROM orders GROUP BY user_id\n) AS t WHERE t.cnt >= 2;\n\n-- CTE\nWITH t AS (\n  SELECT user_id, COUNT(*) AS cnt\n  FROM orders GROUP BY user_id\n)\nSELECT * FROM t WHERE t.cnt >= 2;' },
            { type: 'p', text: '需要给中间结果建索引、跨多条语句复用或控制物化时，临时表更合适。只是一条查询内部的命名步骤，CTE 更轻。' },
            { type: 'note', tone: 'tip', title: '先让 SQL 可读', text: '在数据量不大时，优先选择可读性最好的写法；性能问题用 EXPLAIN 定位后再调整，不要提前把所有查询都拆成临时表。' }
          ]
        },
        {
          id: 'materialized',
          title: 'MySQL 没有物化视图，怎么办',
          blocks: [
            { type: 'p', text: 'MySQL 不支持 `CREATE MATERIALIZED VIEW` 或 `REFRESH MATERIALIZED VIEW`。常见替代是“汇总表 + 定时任务/触发器”，把结果持久化，查询时直接读汇总表。' },
            { type: 'code', caption: '汇总表 + UPSERT 刷新', sql: "CREATE TABLE daily_revenue (\n  stat_date DATE PRIMARY KEY,\n  order_count INT NOT NULL,\n  revenue DECIMAL(12,2) NOT NULL,\n  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP\n    ON UPDATE CURRENT_TIMESTAMP\n) ENGINE=InnoDB;\n\nINSERT INTO daily_revenue (stat_date, order_count, revenue)\nSELECT src.stat_date, src.order_count, src.revenue\nFROM (\n  SELECT DATE(created_at) AS stat_date,\n         COUNT(*) AS order_count,\n         SUM(total_amount - discount) AS revenue\n  FROM orders\n  WHERE status <> 'cancelled'\n  GROUP BY DATE(created_at)\n) AS src\nON DUPLICATE KEY UPDATE\n  order_count = src.order_count,\n  revenue = src.revenue;" },
            { type: 'code', caption: '只刷新指定日期', sql: "DELETE FROM daily_revenue WHERE stat_date = '2026-03-05';\n\nINSERT INTO daily_revenue (stat_date, order_count, revenue)\nSELECT DATE(created_at), COUNT(*), SUM(total_amount - discount)\nFROM orders\nWHERE status <> 'cancelled'\n  AND created_at >= '2026-03-05'\n  AND created_at < '2026-03-06'\nGROUP BY DATE(created_at);" },
            { type: 'p', text: '汇总表要设计好刷新策略：全量重建简单但慢，增量刷新快但要处理迟到数据和重复计算。用事件调度器或外部任务编排，失败要可重试、可监控。' },
            { type: 'note', tone: 'danger', title: '别把汇总表当实时表', text: '汇总表有延迟。对账、实时看板等场景要么读明细，要么在应用层合并增量。刷新任务必须记录水位与失败原因。' }
          ]
        }
      ],
      exercises: [
        {
          q: '创建视图 `v_order_summary`，包含订单号、用户名、状态、实付金额和创建时间，并使用调用者权限。',
          level: 2,
          tag: '视图',
          answer: "CREATE OR REPLACE\n  SQL SECURITY INVOKER\nVIEW v_order_summary AS\nSELECT o.order_no,\n       u.username,\n       o.status,\n       o.total_amount - o.discount AS paid_amount,\n       o.created_at\nFROM orders AS o\nJOIN users AS u ON u.id = o.user_id;",
          explain: '视图列名默认取 SELECT 别名。`SQL SECURITY INVOKER` 让权限检查基于查询者，避免视图创建者权限过大导致越权访问。'
        },
        {
          q: '创建只包含在售商品的视图，并加上 `WITH CHECK OPTION`；尝试把其中一条改成下架状态，说明会发生什么。',
          level: 2,
          tag: '可更新视图',
          answer: "CREATE OR REPLACE VIEW v_on_sale_products AS\nSELECT id, category_id, sku, name, price, stock, status\nFROM products\nWHERE status = 'on_sale'\nWITH CHECK OPTION;\n\nUPDATE v_on_sale_products SET status = 'off_sale' WHERE id = 1;",
          result: 'ERROR 1369 (HY000): CHECK OPTION failed \'shop_db.v_on_sale_products\'',
          explain: '修改后的行不再满足视图 WHERE 条件，CHECK OPTION 会拒绝该更新。若确实需要下架，应直接更新基表。'
        },
        {
          q: '查询 information_schema，列出 shop_db 中所有视图及其定义。',
          level: 1,
          tag: '元数据',
          answer: "SELECT TABLE_NAME, DEFINER, SECURITY_TYPE, VIEW_DEFINITION\nFROM information_schema.VIEWS\nWHERE TABLE_SCHEMA = 'shop_db'\nORDER BY TABLE_NAME;",
          explain: '`VIEW_DEFINITION` 保存视图的 SELECT 文本；`SECURITY_TYPE` 是 DEFINER 或 INVOKER。注意视图定义可能因权限而被截断或隐藏。'
        },
        {
          q: '用临时表统计每个商品的累计销量，并连接商品名输出前 5 名。',
          level: 2,
          tag: '临时表',
          answer: 'CREATE TEMPORARY TABLE tmp_product_qty (\n  product_id INT UNSIGNED PRIMARY KEY,\n  total_qty BIGINT NOT NULL\n);\n\nINSERT INTO tmp_product_qty\nSELECT product_id, SUM(quantity)\nFROM order_items\nGROUP BY product_id;\n\nSELECT p.name, t.total_qty\nFROM tmp_product_qty t\nJOIN products p ON p.id = t.product_id\nORDER BY t.total_qty DESC, p.id\nLIMIT 5;\n\nDROP TEMPORARY TABLE tmp_product_qty;',
          result: '晨光台灯 3；MySQL 语法手册 3；远航 14 笔记本 2；高性能 MySQL 2；无线充电器 2',
          explain: '临时表只对当前连接可见。示例数据中图书销量最高（订单 11 买了 3 本），其余多为 1–2 件；并列时需追加排序键。'
        },
        {
          q: '用“汇总表 + ON DUPLICATE KEY UPDATE”模拟物化视图，刷新每日订单数与实付金额。',
          level: 3,
          tag: '物化汇总',
          answer: "CREATE TABLE daily_revenue (\n  stat_date DATE PRIMARY KEY,\n  order_count INT NOT NULL,\n  revenue DECIMAL(12,2) NOT NULL\n);\n\nINSERT INTO daily_revenue (stat_date, order_count, revenue)\nSELECT DATE(created_at), COUNT(*), SUM(total_amount - discount)\nFROM orders\nWHERE status <> 'cancelled'\nGROUP BY DATE(created_at)\nON DUPLICATE KEY UPDATE\n  order_count = VALUES(order_count),\n  revenue = VALUES(revenue);",
          explain: '先按天聚合，再 UPSERT 到汇总表。若数据会回补历史日期，要定期重算受影响区间；只刷新“今天”会留下永久错误。'
        },
        {
          q: '删除视图 `v_order_summary`，并确认它已经不存在。',
          level: 1,
          tag: '清理',
          answer: 'DROP VIEW IF EXISTS v_order_summary;\n\nSELECT COUNT(*) AS remaining\nFROM information_schema.VIEWS\nWHERE TABLE_SCHEMA = \'shop_db\'\n  AND TABLE_NAME = \'v_order_summary\';',
          result: 'remaining = 0',
          explain: '`DROP VIEW` 只删除视图定义，不影响基表数据。`IF EXISTS` 让脚本可重复执行。'
        }
      ]
    },

    {
      id: 'stored-programs',
      num: '14',
      unit: 'objects',
      title: '存储过程、函数、触发器与事件',
      subtitle: '把逻辑放进数据库：DELIMITER、参数、变量、流程控制、游标、异常处理、触发器与定时事件。能力很强，但隐藏逻辑的代价也同样真实。',
      level: '进阶',
      minutes: 60,
      objectives: [
        '创建带 IN/OUT 参数的存储过程并调用',
        '写确定性函数并在 SQL 中使用',
        '用 IF、LOOP、游标与 HANDLER 组织过程逻辑',
        '创建触发器与事件并理解其副作用'
      ],
      sections: [
        {
          id: 'procedure',
          title: '存储过程与 DELIMITER',
          blocks: [
            { type: 'p', text: '存储过程是一组保存在服务器上的 SQL 语句。`DELIMITER` 是 mysql 客户端命令，用来临时改变语句结束符，避免过程体内的分号提前结束 CREATE。应用程序通过驱动执行时通常不需要 DELIMITER，而是把完整 CREATE 语句作为一个字符串发送。' },
            { type: 'code', kind: 'syntax', caption: '创建与调用过程', sql: 'DELIMITER //\n\nCREATE PROCEDURE procedure_name(\n  IN p_in INT,\n  OUT p_out INT,\n  INOUT p_inout INT\n)\nBEGIN\n  -- statements\nEND//\n\nDELIMITER ;\n\nCALL procedure_name(1, @out_var, @inout_var);\nSELECT @out_var, @inout_var;' },
            { type: 'code', caption: '给用户加积分并返回总积分', sql: 'DELIMITER //\n\nCREATE PROCEDURE add_user_points(\n  IN p_user_id BIGINT UNSIGNED,\n  IN p_points INT,\n  OUT p_total INT\n)\nBEGIN\n  UPDATE users\n  SET points = points + p_points\n  WHERE id = p_user_id;\n\n  SELECT points INTO p_total\n  FROM users\n  WHERE id = p_user_id;\nEND//\n\nDELIMITER ;\n\nCALL add_user_points(1, 100, @total);\nSELECT @total;' },
            { type: 'p', text: '`IN` 是默认参数，调用时传入；`OUT` 用于返回，初值为 NULL；`INOUT` 既可传入也可返回。过程没有返回值类型，结果通过 OUT 参数、结果集或表数据体现。' },
            { type: 'note', tone: 'warn', title: '过程的隐藏成本', text: '业务逻辑进入数据库后，版本管理、测试、调试和扩容都会变难。优先把纯计算和业务流程放在应用层；存储过程适合批量数据操作、权限内封装和强一致的多步 SQL。' }
          ]
        },
        {
          id: 'function',
          title: '存储函数：在 SQL 里调用',
          blocks: [
            { type: 'p', text: '函数必须声明返回类型，并标注确定性/数据访问特性。它可以用在 SELECT、WHERE、ORDER BY 中，因此必须避免不可控的副作用。' },
            { type: 'code', caption: '根据积分返回等级', sql: "DELIMITER //\n\nCREATE FUNCTION fn_user_level(p_points INT)\nRETURNS VARCHAR(10)\nDETERMINISTIC\nNO SQL\nBEGIN\n  RETURN CASE\n    WHEN p_points >= 3000 THEN '钻石'\n    WHEN p_points >= 1500 THEN '金卡'\n    WHEN p_points >= 500  THEN '银卡'\n    ELSE '普通'\n  END;\nEND//\n\nDELIMITER ;\n\nSELECT username, points, fn_user_level(points) AS level_name\nFROM users\nORDER BY points DESC;" },
            { type: 'table', caption: '过程与函数的区别', head: ['维度', '存储过程', '存储函数'], rows: [
              ['返回值', '通过 OUT 参数/结果集', '必须有 RETURNS 类型'],
              ['调用方式', '`CALL proc(...)`', '可出现在 SQL 表达式中'],
              ['事务控制', '可 START/COMMIT/ROLLBACK', '通常不允许显式事务控制'],
              ['结果集', '可返回多个', '只返回一个标量'],
              ['适用', '批处理、多步骤操作', '可复用计算、格式化']
            ]},
            { type: 'note', tone: 'danger', title: 'DETERMINISTIC 不能乱写', text: '如果函数使用 `NOW()`、`RAND()` 或读取会变化的数据，却声明 DETERMINISTIC，会导致基于语句的复制不一致。不确定就如实声明 `READS SQL DATA` 或 `NOT DETERMINISTIC`。' }
          ]
        },
        {
          id: 'variables-flow',
          title: '变量与流程控制',
          blocks: [
            { type: 'table', caption: '变量作用域', head: ['类型', '声明/赋值', '作用域'], rows: [
              ['用户变量', '`SET @x = 1;`', '当前连接'],
              ['局部变量', '`DECLARE x INT DEFAULT 0;`', '当前 BEGIN...END 块'],
              ['系统变量', '`SET SESSION sql_mode = ...;`', '会话或全局'],
              ['参数', '`IN/OUT/INOUT`', '过程/函数体内']
            ]},
            { type: 'p', text: '局部变量必须在 BEGIN 块的最前面声明，顺序通常是变量 → 条件 → 游标 → 处理器。用户变量用 `@` 前缀，不声明即可赋值。' },
            { type: 'code', caption: 'IF / WHILE / LOOP', sql: "DELIMITER //\n\nCREATE PROCEDURE demo_flow(IN p_n INT)\nBEGIN\n  DECLARE i INT DEFAULT 1;\n  DECLARE total INT DEFAULT 0;\n\n  IF p_n <= 0 THEN\n    SIGNAL SQLSTATE '45000'\n      SET MESSAGE_TEXT = 'p_n must be positive';\n  ELSEIF p_n > 100 THEN\n    SET p_n = 100;\n  END IF;\n\n  WHILE i <= p_n DO\n    SET total = total + i;\n    SET i = i + 1;\n  END WHILE;\n\n  SELECT total AS sum_result;\nEND//\n\nDELIMITER ;\n\nCALL demo_flow(10);" },
            { type: 'code', caption: 'LOOP + LEAVE + ITERATE', sql: "DELIMITER //\n\nCREATE PROCEDURE demo_loop()\nBEGIN\n  DECLARE i INT DEFAULT 0;\n  DECLARE out_text VARCHAR(200) DEFAULT '';\n\n  my_loop: LOOP\n    SET i = i + 1;\n    IF i > 5 THEN\n      LEAVE my_loop;\n    END IF;\n    IF i = 3 THEN\n      ITERATE my_loop;\n    END IF;\n    SET out_text = CONCAT(out_text, i, ',');\n  END LOOP;\n\n  SELECT out_text;\nEND//\n\nDELIMITER ;" },
            { type: 'note', tone: 'info', title: '标签让循环可控', text: '`LEAVE label` 跳出循环，`ITERATE label` 进入下一次迭代。没有标签时，复杂嵌套循环很难精确控制；给最外层循环起名是常见做法。' }
          ]
        },
        {
          id: 'cursor-handler',
          title: '游标与异常处理',
          blocks: [
            { type: 'p', text: '游标用于逐行处理结果集，适合必须在存储过程内做逐行逻辑的场景。逐行处理通常比集合 SQL 慢，能写成 JOIN/聚合就不要用游标。' },
            { type: 'code', caption: '游标遍历用户积分', sql: "DELIMITER //\n\nCREATE PROCEDURE sum_points_by_cursor(OUT p_sum INT)\nBEGIN\n  DECLARE v_points INT;\n  DECLARE v_done INT DEFAULT 0;\n  DECLARE v_sum INT DEFAULT 0;\n  DECLARE cur CURSOR FOR SELECT points FROM users;\n  DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1;\n\n  OPEN cur;\n  read_loop: LOOP\n    FETCH cur INTO v_points;\n    IF v_done = 1 THEN\n      LEAVE read_loop;\n    END IF;\n    SET v_sum = v_sum + v_points;\n  END LOOP;\n  CLOSE cur;\n\n  SET p_sum = v_sum;\nEND//\n\nDELIMITER ;\n\nCALL sum_points_by_cursor(@total_points);\nSELECT @total_points;" },
            { type: 'code', caption: 'CONTINUE HANDLER 与 GET DIAGNOSTICS', sql: "DELIMITER //\n\nCREATE PROCEDURE safe_divide(IN a DECIMAL(10,2), IN b DECIMAL(10,2))\nBEGIN\n  DECLARE v_result DECIMAL(10,2);\n  DECLARE CONTINUE HANDLER FOR SQLEXCEPTION\n  BEGIN\n    GET DIAGNOSTICS CONDITION 1\n      @err_sqlstate = RETURNED_SQLSTATE,\n      @err_message = MESSAGE_TEXT;\n    SELECT @err_sqlstate AS sqlstate, @err_message AS message;\n  END;\n\n  SET v_result = a / b;\n  SELECT v_result;\nEND//\n\nDELIMITER ;" },
            { type: 'table', caption: 'HANDLER 类型', head: ['类型', '行为'], rows: [
              ['`CONTINUE`', '执行处理器后继续原语句'],
              ['`EXIT`', '执行处理器后退出当前 BEGIN 块'],
              ['`UNDO`', 'MySQL 不支持 UNDO 处理器']
            ]},
            { type: 'note', tone: 'warn', title: 'HANDLER 会捕获太多', text: '`CONTINUE HANDLER FOR SQLEXCEPTION` 会吞掉块内所有异常，如果没有记录或重新 SIGNAL，问题会被掩盖。优先捕获具体条件，或记录后 `RESIGNAL`。' }
          ]
        },
        {
          id: 'triggers',
          title: '触发器：在行变化前后自动执行',
          blocks: [
            { type: 'p', text: '触发器绑定到表的 INSERT/UPDATE/DELETE，在 BEFORE 或 AFTER 对每一行执行。BEFORE 触发器可以修改 `NEW` 值；AFTER 触发器只能读取。' },
            { type: 'code', kind: 'syntax', caption: '触发器语法', sql: 'CREATE TRIGGER trigger_name\n{BEFORE | AFTER} {INSERT | UPDATE | DELETE}\nON tbl_name FOR EACH ROW\n[FOLLOWS | PRECEDES other_trigger]\nBEGIN\n  -- OLD.col / NEW.col\nEND;' },
            { type: 'code', caption: 'BEFORE INSERT 校验评分', sql: "DELIMITER //\n\nCREATE TRIGGER trg_reviews_before_insert\nBEFORE INSERT ON reviews\nFOR EACH ROW\nBEGIN\n  IF NEW.rating < 1 OR NEW.rating > 5 THEN\n    SIGNAL SQLSTATE '45000'\n      SET MESSAGE_TEXT = 'rating must be between 1 and 5';\n  END IF;\n  IF NEW.created_at IS NULL THEN\n    SET NEW.created_at = NOW();\n  END IF;\nEND//\n\nDELIMITER ;" },
            { type: 'code', caption: 'AFTER UPDATE 写审计表', sql: "CREATE TABLE product_price_audit (\n  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,\n  product_id INT UNSIGNED NOT NULL,\n  old_price DECIMAL(10,2) NOT NULL,\n  new_price DECIMAL(10,2) NOT NULL,\n  changed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP\n);\n\nDELIMITER //\n\nCREATE TRIGGER trg_products_price_audit\nAFTER UPDATE ON products\nFOR EACH ROW\nBEGIN\n  IF OLD.price <> NEW.price THEN\n    INSERT INTO product_price_audit (product_id, old_price, new_price)\n    VALUES (NEW.id, OLD.price, NEW.price);\n  END IF;\nEND//\n\nDELIMITER ;" },
            { type: 'note', tone: 'danger', title: '触发器不能修改同一张表', text: '在 `products` 的触发器里再 `UPDATE products` 会报错或造成递归。要记录审计就写另一张表；要改当前行，在 BEFORE 触发器里改 `NEW`。' }
          ]
        },
        {
          id: 'events',
          title: '事件调度器：数据库里的定时任务',
          blocks: [
            { type: 'p', text: '事件（EVENT）按计划执行 SQL，类似数据库内的 cron。必须先开启 `event_scheduler`，并确保有专门账号与监控。' },
            { type: 'code', caption: '每天清理旧日志', sql: "SET GLOBAL event_scheduler = ON;\n\nCREATE EVENT IF NOT EXISTS ev_purge_old_reviews\nON SCHEDULE EVERY 1 DAY\nSTARTS '2027-01-01 03:00:00'\nON COMPLETION PRESERVE\nENABLE\nDO\n  DELETE FROM reviews\n  WHERE created_at < DATE_SUB(NOW(), INTERVAL 365 DAY)\n  LIMIT 1000;" },
            { type: 'code', caption: '查看与删除事件', sql: 'SHOW EVENTS FROM shop_db;\n\nSELECT EVENT_NAME, STATUS, INTERVAL_VALUE, INTERVAL_FIELD, LAST_EXECUTED\nFROM information_schema.EVENTS\nWHERE EVENT_SCHEMA = \'shop_db\';\n\nDROP EVENT IF EXISTS ev_purge_old_reviews;' },
            { type: 'note', tone: 'warn', title: '事件不是可靠的分布式调度', text: '主从切换、实例重启、时钟变化都可能影响事件执行。关键任务用外部调度系统 + 幂等 SQL，并记录执行日志与失败重试。' }
          ]
        },
        {
          id: 'security',
          title: '安全与工程实践',
          blocks: [
            { type: 'list', ordered: true, items: [
              '**明确 SQL SECURITY**：默认 DEFINER 可能放大权限，跨账号使用优先 INVOKER。',
              '**限制 CREATE ROUTINE/TRIGGER/EVENT 权限**：只给需要的账号。',
              '**版本化**：存储程序也要进 Git，通过迁移脚本发布，而不是手工改生产库。',
              '**可观测**：记录入参、耗时、影响行数与错误，不要静默吞异常。',
              '**避免长事务**：过程内不要包含用户交互等待；大批量操作分批提交。',
              '**测试**：对 NULL、空结果、重复键、权限不足分别验证。'
            ]},
            { type: 'code', caption: 'SHOW CREATE 与权限检查', sql: 'SHOW CREATE PROCEDURE add_user_points\\G\nSHOW CREATE FUNCTION fn_user_level\\G\nSHOW CREATE TRIGGER trg_reviews_before_insert\\G\n\nSELECT ROUTINE_NAME, ROUTINE_TYPE, SECURITY_TYPE, DEFINER\nFROM information_schema.ROUTINES\nWHERE ROUTINE_SCHEMA = \'shop_db\';' },
            { type: 'note', tone: 'info', title: '什么时候不该用存储程序', text: '团队没有数据库版本管理、无法调试、流量需要水平扩展、逻辑频繁变化时，存储过程往往弊大于利。把复杂业务留在应用层，数据库专注数据与约束。' }
          ]
        }
      ],
      exercises: [
        {
          q: '创建存储过程 `add_points`，给指定用户增加积分，并通过 OUT 参数返回新积分。',
          level: 2,
          tag: '存储过程',
          answer: 'DELIMITER //\n\nCREATE PROCEDURE add_points(\n  IN p_user_id BIGINT UNSIGNED,\n  IN p_points INT,\n  OUT p_total INT\n)\nBEGIN\n  UPDATE users SET points = points + p_points WHERE id = p_user_id;\n  SELECT points INTO p_total FROM users WHERE id = p_user_id;\nEND//\n\nDELIMITER ;\n\nCALL add_points(1, 100, @total);\nSELECT @total;',
          result: 'alice 的新积分为 1300',
          explain: '`SELECT ... INTO` 把查询结果赋给变量，要求恰好一行。若用户不存在，UPDATE 影响 0 行，SELECT INTO 会触发 NOT FOUND（未处理时 p_total 仍为 NULL）。'
        },
        {
          q: '创建确定性函数 `fn_level`，按积分返回普通/银卡/金卡/钻石，并在查询中使用。',
          level: 2,
          tag: '函数',
          answer: "DELIMITER //\n\nCREATE FUNCTION fn_level(p_points INT)\nRETURNS VARCHAR(10)\nDETERMINISTIC\nNO SQL\nBEGIN\n  RETURN CASE\n    WHEN p_points >= 3000 THEN '钻石'\n    WHEN p_points >= 1500 THEN '金卡'\n    WHEN p_points >= 500 THEN '银卡'\n    ELSE '普通'\n  END;\nEND//\n\nDELIMITER ;\n\nSELECT username, points, fn_level(points) AS level_name\nFROM users ORDER BY points DESC;",
          explain: '函数只做纯计算，声明 `DETERMINISTIC NO SQL`。若函数读取表，应声明 `READS SQL DATA`，并注意基于语句复制的一致性。'
        },
        {
          q: '创建 BEFORE UPDATE 触发器，禁止把商品库存改成负数。',
          level: 3,
          tag: '触发器',
          answer: "DELIMITER //\n\nCREATE TRIGGER trg_products_stock_check\nBEFORE UPDATE ON products\nFOR EACH ROW\nBEGIN\n  IF NEW.stock < 0 THEN\n    SIGNAL SQLSTATE '45000'\n      SET MESSAGE_TEXT = 'stock cannot be negative';\n  END IF;\nEND//\n\nDELIMITER ;",
          explain: 'BEFORE 触发器可以检查并拒绝 `NEW` 值。表上已有 CHECK 约束时，触发器可能是重复防线；明确约束放在哪一层，避免逻辑分散。'
        },
        {
          q: '创建一个每天凌晨 3 点执行的事件，删除一年前的评论，每次最多 1000 行。',
          level: 3,
          tag: '事件',
          answer: "CREATE EVENT IF NOT EXISTS ev_purge_reviews\nON SCHEDULE EVERY 1 DAY\nSTARTS '2027-01-01 03:00:00'\nON COMPLETION PRESERVE\nENABLE\nDO\n  DELETE FROM reviews\n  WHERE created_at < DATE_SUB(NOW(), INTERVAL 365 DAY)\n  LIMIT 1000;",
          explain: '事件需要 `event_scheduler=ON`。只删 1000 行避免长事务；若要清空全部历史，应在外部循环调度直到删完。`STARTS` 要写成未来时间。'
        },
        {
          q: '用游标统计所有用户积分总和，并通过 OUT 参数返回。',
          level: 3,
          tag: '游标',
          answer: 'DELIMITER //\n\nCREATE PROCEDURE sum_points(OUT p_sum INT)\nBEGIN\n  DECLARE v_points INT;\n  DECLARE v_done INT DEFAULT 0;\n  DECLARE v_sum INT DEFAULT 0;\n  DECLARE cur CURSOR FOR SELECT points FROM users;\n  DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1;\n\n  OPEN cur;\n  read_loop: LOOP\n    FETCH cur INTO v_points;\n    IF v_done = 1 THEN LEAVE read_loop; END IF;\n    SET v_sum = v_sum + v_points;\n  END LOOP;\n  CLOSE cur;\n\n  SET p_sum = v_sum;\nEND//\n\nDELIMITER ;\n\nCALL sum_points(@sum);\nSELECT @sum;',
          result: '8410',
          explain: 'NOT FOUND 处理器在 FETCH 无行时把 done 置 1，循环随后 LEAVE。能用 `SELECT SUM(points)` 时不要用游标；这里只用于演示语法。'
        },
        {
          q: '比较存储过程与存储函数：返回值、调用方式、事务控制和适用场景各有什么不同？',
          level: 2,
          tag: '概念',
          answerText: '存储过程通过 OUT 参数或结果集返回，使用 `CALL` 调用，内部可以控制事务，适合多步骤批处理；存储函数必须声明返回类型，可嵌入 SQL 表达式，通常不允许显式事务控制，适合可复用的纯计算。两者都应版本化、限制权限并记录错误。',
          explain: '选择标准不是“哪个更高级”，而是调用位置与职责：需要在 SELECT 中当表达式用，选函数；需要执行多步写操作，选过程。'
        }
      ]
    }
  );
})();