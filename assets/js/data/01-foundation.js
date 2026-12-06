(function () {
  'use strict';
  window.MYSQL_CHAPTERS = window.MYSQL_CHAPTERS || [];

  window.MYSQL_CHAPTERS.push(
    {
      id: 'environment',
      num: '01',
      unit: 'prepare',
      title: '学习地图与 MySQL 8.0 环境',
      subtitle: '先把地图摊开：MySQL 的语法分成哪几层、8.0 与 8.4 该怎么选、一条 SQL 在服务器里按什么顺序执行。环境跑通之后，后面的每一章才不会变成“背语法”。',
      level: '入门',
      minutes: 25,
      objectives: [
        '区分 DDL、DML、DQL、DCL、TCL 与存储程序',
        '连接 MySQL 8.0 并执行第一条查询',
        '记住 SELECT 的逻辑执行顺序',
        '掌握标识符、字符串、注释与命名规范'
      ],
      sections: [
        {
          id: 'grammar-map',
          title: '先建立地图：MySQL 语法分几层',
          blocks: [
            { type: 'p', text: 'MySQL 的语法不是一个平面清单，而是按“你相对数据库做什么”分成几层。复习时先认层，再记具体语句，回忆成本会低很多。' },
            { type: 'table', caption: 'SQL 语言的六个层次', head: ['层次', '作用', '代表语句'], rows: [
              ['DDL 数据定义', '定义库、表、列、索引、视图、存储程序等对象', '`CREATE`、`ALTER`、`DROP`、`TRUNCATE`、`RENAME`'],
              ['DQL 数据查询', '从表中读取、聚合、连接数据', '`SELECT`、`WITH`、`TABLE`、`VALUES`'],
              ['DML 数据修改', '增删改表中的行', '`INSERT`、`UPDATE`、`DELETE`、`REPLACE`、`LOAD DATA`'],
              ['DCL 数据控制', '账号、角色与权限', '`CREATE USER`、`GRANT`、`REVOKE`、`SET ROLE`'],
              ['TCL 事务控制', '提交、回滚、保存点与隔离级别', '`START TRANSACTION`、`COMMIT`、`ROLLBACK`、`SAVEPOINT`'],
              ['存储程序与管理', '把逻辑写进数据库，以及诊断、备份、复制', '`CREATE PROCEDURE`、`CREATE TRIGGER`、`EXPLAIN`、`SHOW`、`FLUSH`']
            ]},
            { type: 'p', text: '日常写业务 SQL，90% 的时间在 DQL、DML 和 DDL 之间来回；真正把 MySQL 用稳，则还要掌握索引、事务、权限和运维语句。这本书按“会写 → 写对 → 写快 → 管得住”推进。' },
            { type: 'note', tone: 'tip', title: '复习顺序建议', text: '第一次系统学：按章节顺序。已有基础：先做综合测验定位薄弱章节，再跳读。面试前：看第 22 章的语句索引与速查表，配合错题回看。' }
          ]
        },
        {
          id: 'environment',
          title: '版本、安装与连接',
          blocks: [
            { type: 'p', text: '本教程以 **MySQL 8.0 LTS** 为基准，同时标注 8.4 的变化。8.0 引入了窗口函数、CTE、`JSON_TABLE`、不可见索引、函数索引、`EXPLAIN ANALYZE` 等关键能力；8.4 是新的 LTS，默认认证插件为 `caching_sha2_password`，并默认禁用 `mysql_native_password`。' },
            { type: 'table', caption: '版本选择', head: ['版本', '定位', '复习建议'], rows: [
              ['MySQL 8.0', '成熟 LTS，资料最多', '本教程的主线，优先掌握'],
              ['MySQL 8.4', '新 LTS，默认行为有收紧', '注意认证插件、部分弃用参数与升级检查'],
              ['MySQL 9.x', '创新版本，包含向量等新特性', '先掌握 8.0 语法，再补差异']
            ]},
            { type: 'h3', text: '连接服务器' },
            { type: 'p', text: '安装完成后，可以用命令行客户端连接。`-h` 是主机、`-P` 是端口、`-u` 是用户，`-p` 表示交互式输入密码；`-p` 与密码之间不要加空格，否则密码会被当作数据库名。' },
            { type: 'code', caption: '命令行连接与版本检查', sql: 'mysql --version\nmysql -h 127.0.0.1 -P 3306 -u root -p\nmysql -u root -p shop_db', out: 'Welcome to the MySQL monitor...\nServer version: 8.0.40 MySQL Community Server - GPL' },
            { type: 'code', caption: '进入服务器后确认环境', sql: 'SELECT VERSION() AS version,\n       @@version_comment AS edition,\n       DATABASE() AS current_db,\n       USER() AS current_account;', out: 'version | edition                       | current_db | current_account\n8.0.40  | MySQL Community Server - GPL     | NULL       | root@localhost' },
            { type: 'note', tone: 'info', title: '没有本地环境怎么办', text: '先读示例与结果，仍然可以完成大部分练习。需要动手时，用 Docker 启动 `mysql:8.0`，或在云厂商开一个按量计费的小实例即可；不要在生产库上练习 DDL。' }
          ]
        },
        {
          id: 'execution-order',
          title: '一条 SELECT 的骨架与逻辑执行顺序',
          blocks: [
            { type: 'p', text: 'SELECT 的书写顺序和执行顺序不同。书写从 `SELECT` 开始，但服务器逻辑上先确定数据源，再过滤、分组、计算表达式，最后排序和截断。' },
            { type: 'code', kind: 'syntax', caption: 'SELECT 的常用骨架', sql: 'SELECT [DISTINCT] select_list\nFROM table_reference\n[JOIN other_table ON condition]\nWHERE row_condition\nGROUP BY grouping_columns\nHAVING group_condition\nWINDOW window_name AS (window_spec)\nORDER BY sort_columns\nLIMIT [offset,] row_count;' },
            { type: 'table', caption: '逻辑执行顺序', head: ['顺序', '阶段', '典型问题'], rows: [
              ['1', '`FROM` / `JOIN`', '有哪些表？如何连接？'],
              ['2', '`WHERE`', '逐行过滤，不能使用 SELECT 别名'],
              ['3', '`GROUP BY`', '把行折叠成组'],
              ['4', '`HAVING`', '过滤分组，可以使用聚合函数'],
              ['5', '窗口函数', '在不减少行数的前提下计算排名、累计值'],
              ['6', '`SELECT`', '计算表达式、生成别名'],
              ['7', '`DISTINCT`', '去重'],
              ['8', '`ORDER BY`', '排序，可以使用 SELECT 别名'],
              ['9', '`LIMIT`', '截取最终结果']
            ]},
            { type: 'p', text: '这就解释了一个常见疑惑：为什么 `WHERE` 里不能用 `SELECT` 中定义的别名，而 `ORDER BY` 可以。因为执行到 `WHERE` 时，SELECT 列表还没有被计算。' },
            { type: 'code', caption: '别名在 WHERE 中不可用，在 ORDER BY 中可用', sql: '-- 错误：Unknown column \'price_with_tax\' in \'where clause\'\nSELECT price * 1.1 AS price_with_tax\nFROM products\nWHERE price_with_tax > 5000;\n\n-- 正确：重复表达式，或用 HAVING\nSELECT price * 1.1 AS price_with_tax\nFROM products\nWHERE price * 1.1 > 5000\nORDER BY price_with_tax DESC;' },
            { type: 'note', tone: 'warn', title: 'HAVING 不是万能替代', text: '把普通行过滤写进 HAVING 往往让优化器更难处理。能在 WHERE 过滤的条件就放在 WHERE；HAVING 只用于依赖聚合结果的条件。' }
          ]
        },
        {
          id: 'syntax-rules',
          title: '书写规则、标识符与注释',
          blocks: [
            { type: 'p', text: 'MySQL 的语法相对宽松，但宽松不等于随便。下面这些规则会直接影响 SQL 能否解析、是否跨平台，以及可读性。' },
            { type: 'list', items: [
              '**关键字大小写不敏感**：`select`、`SELECT`、`Select` 等价，习惯上关键字大写、标识符小写。',
              '**字符串用单引号**：`\'上海\'` 是字符串；双引号默认也是字符串，但开启 `ANSI_QUOTES` 后会变成标识符引用，所以不要依赖双引号。',
              '**标识符必要时用反引号**：表名或列名与保留字冲突、包含空格或特殊字符时使用反引号，例如 `order`。',
              '**语句以分号结束**：客户端可以一次发送多条语句，分号是分隔符；存储程序中则要用 `DELIMITER` 临时改变结束符。',
              '**表名大小写依赖系统**：Linux 默认区分大小写，Windows/macOS 通常不区分，受 `lower_case_table_names` 影响。跨平台项目统一用小写。'
            ]},
            { type: 'table', caption: '三种注释', head: ['写法', '范围', '示例'], rows: [
              ['`-- 注释`', '到行尾，`--` 后至少要有一个空白字符', '`SELECT 1; -- 行尾注释`'],
              ['`# 注释`', '到行尾，MySQL 特有', '`# 这是注释`'],
              ['`/* 注释 */`', '块注释，可跨行', '`/* 多行\\n注释 */`']
            ]},
            { type: 'code', caption: '标识符引用与注释', sql: 'CREATE TABLE `order` (\n  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,\n  `select` VARCHAR(20) NOT NULL,\n  `created at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP\n);\n\nSELECT `id`, `select`\nFROM `order`\nWHERE `created at` >= \'2026-01-01\'; -- 反引号保护特殊标识符' },
            { type: 'h3', text: '命名约定' },
            { type: 'list', items: [
              '表名、列名使用小写 `snake_case`，避免大小写迁移问题。',
              '主键统一叫 `id`；外键叫 `{单数表名}_id`，例如 `user_id`。',
              '布尔语义用 `is_active`、`is_deleted` 这类前缀，并在注释里写清 0/1 含义。',
              '时间字段成对设计：`created_at`、`updated_at`；金额用 `DECIMAL`，不要用浮点数。',
              '索引命名 `idx_{表}_{列}`，唯一索引 `uk_`，外键 `fk_`，检查约束 `chk_`。'
            ]},
            { type: 'note', tone: 'tip', title: '保留字不靠背，靠工具', text: '不需要背完整保留字表。建表时避开 `order`、`group`、`select`、`key`、`desc` 这类词；确实要用时统一加反引号，并接受后续每次查询都要转义的代价。' }
          ]
        },
        {
          id: 'mysql-client',
          title: 'mysql 客户端：命令与 SQL 的区别',
          blocks: [
            { type: 'p', text: '在 `mysql>` 提示符下，有些输入由客户端自己处理，不会发送给服务器。它们不以分号结尾，也不属于 SQL 语法，但在导入脚本、排查问题时非常有用。' },
            { type: 'table', caption: '常用客户端命令', head: ['命令', '作用'], rows: [
              ['`\\s` 或 `status`', '显示连接、服务器版本、字符集、当前库'],
              ['`\\G`', '把行尾分号替换为 `\\G`，结果按列纵向显示，适合宽表'],
              ['`source file.sql`', '执行一个 SQL 脚本，路径用正斜杠或双反斜杠'],
              ['`tee file.log`', '把本次会话输出同时写入文件，`notee` 停止'],
              ['`show warnings;`', '查看上一条语句的警告（这是 SQL）'],
              ['`quit` 或 `exit`', '退出客户端']
            ]},
            { type: 'code', caption: '纵向查看建表语句', sql: 'SHOW CREATE TABLE products\\G\n\nSHOW TABLE STATUS LIKE \'orders\'\\G' },
            { type: 'p', text: '注意：`source` 是客户端命令，不能写在存储过程或应用程序的 SQL 字符串里；`SHOW` 才是服务器支持的 SQL 语句。' }
          ]
        },
        {
          id: 'how-to-study',
          title: '怎样用这本书复习',
          blocks: [
            { type: 'list', ordered: true, items: [
              '**先看骨架，再看示例**：每节先理解语法模板与执行位置，不急着记每个选项。',
              '**把示例跑一遍**：对照预期结果，改一个条件观察结果怎么变，这比读十遍更有效。',
              '**盖住答案做练习**：先写自己的 SQL，再展开参考答案；重点看解析里的边界条件。',
              '**错题回到章节**：不要只收藏答案，回到对应小节补概念，再换一道同类题验证。',
              '**标记完成并做综合测验**：用进度和测验定位盲点，而不是凭“看过”判断掌握。'
            ]},
            { type: 'note', tone: 'info', title: '你不需要背下所有函数', text: '需要背的是：语句骨架、执行顺序、NULL 语义、连接类型、事务边界和索引原则。函数签名可以查速查表；能判断“该用什么函数”才是能力。' }
          ]
        }
      ],
      exercises: [
        {
          q: '写一条查询，同时显示 MySQL 版本、当前数据库和当前登录账号。',
          level: 1,
          tag: '环境',
          answer: 'SELECT VERSION() AS version,\n       DATABASE() AS db_name,\n       USER() AS account;',
          result: 'version | db_name | account\n8.0.40  | shop_db | root@localhost',
          explain: '`VERSION()` 返回服务器版本；`DATABASE()` 在未选择数据库时返回 NULL；`USER()` 返回客户端声明的账号，`CURRENT_USER()` 则返回服务器实际认证的账号，排查权限时后者更准确。'
        },
        {
          q: '把关键字全部改成小写，查询 `products` 中状态为 `on_sale` 的商品，按价格从高到低取前 3 个。',
          level: 1,
          tag: '基础',
          hint: 'SELECT、FROM、WHERE、ORDER BY、LIMIT 都可以小写。',
          answer: "select name, price\nfrom products\nwhere status = 'on_sale'\norder by price desc\nlimit 3;",
          result: 'name            | price\n远航 16 笔记本  | 7999.00\n远航 14 笔记本  | 5999.00\n星尘 X1 手机    | 3999.00',
          explain: 'MySQL 关键字大小写不敏感，真正区分大小写的是部分标识符（取决于操作系统和 `lower_case_table_names`）以及字符串内容。'
        },
        {
          q: '为什么下面这条语句会报错？给出两种修正方式。\n`SELECT price * 1.1 AS price_with_tax FROM products WHERE price_with_tax > 5000;`',
          level: 2,
          tag: '执行顺序',
          answer: '-- 方式一：重复表达式\nSELECT price * 1.1 AS price_with_tax\nFROM products\nWHERE price * 1.1 > 5000;\n\n-- 方式二：用 HAVING 过滤别名（不推荐用于普通行过滤）\nSELECT price * 1.1 AS price_with_tax\nFROM products\nHAVING price_with_tax > 5000;',
          explain: '逻辑上 `WHERE` 早于 `SELECT` 执行，此时别名还没产生。重复表达式让优化器可以直接用索引/条件下推；`HAVING` 能识别别名，但通常发生在分组之后，性能和语义都更差。'
        },
        {
          q: '用三种不同的注释写法，给一条查询各加一行注释，并保证语句可以执行。',
          level: 1,
          tag: '书写规则',
          answer: "-- 第一种：双横线注释\nSELECT COUNT(*) AS total FROM users; # 第二种：井号注释\n/* 第三种：块注释\n   统计用户总数 */\nSELECT COUNT(*) AS total FROM orders;",
          explain: '`--` 后面必须有空白字符；`#` 是 MySQL 特有注释；块注释可以跨行。注释不会发送为可执行逻辑，但会占用 SQL 文本长度。'
        },
        {
          q: '在 mysql 客户端里，如何执行本地的 `shop-schema.sql` 并确认表已经建好？',
          level: 1,
          tag: '客户端',
          answerText: '先连接服务器，再执行 `source E:/code/revsie/mysql/assets/shop-schema.sql;`（路径按实际位置调整），随后执行 `USE shop_db; SHOW TABLES;`。也可以不进入交互界面，直接在系统命令行执行 `mysql -u root -p < E:/code/revsie/mysql/assets/shop-schema.sql`。',
          explain: '`source` 是 mysql 客户端命令，不是 SQL；用重定向 `<` 时则由 shell 把文件内容送入客户端。导入后务必 `USE` 到目标库再查表。'
        },
        {
          q: '按逻辑执行顺序排列：`SELECT`、`FROM`、`WHERE`、`GROUP BY`、`HAVING`、`ORDER BY`、`LIMIT`。并说明窗口函数在哪一步之后计算。',
          level: 2,
          tag: '执行顺序',
          answerText: '`FROM` → `WHERE` → `GROUP BY` → `HAVING` → 窗口函数 → `SELECT` → `DISTINCT` → `ORDER BY` → `LIMIT`。窗口函数在分组和 HAVING 之后、最终 SELECT 列表计算时执行，因此它可以使用聚合后的结果，但窗口函数不能直接写在 WHERE 中。',
          explain: '这是逻辑顺序，不是物理执行计划。优化器可能改变实际执行方式，例如把条件下推、合并派生表，但语义仍按逻辑顺序解释。'
        }
      ]
    },

    {
      id: 'sample-database',
      num: '02',
      unit: 'prepare',
      title: '示例数据库 shop_db',
      subtitle: '一套表，贯穿全书。先认识 10 张表之间的关系，再导入脚本、跑三条热身查询。后面的 JOIN、窗口函数、索引和事务练习都会回到这里。',
      level: '入门',
      minutes: 30,
      objectives: [
        '说清 shop_db 的 10 张表与主要关系',
        '导入脚本并验证数据行数',
        '用 information_schema 查看表结构',
        '完成三条跨表热身查询'
      ],
      sections: [
        {
          id: 'model',
          title: '数据模型总览',
          blocks: [
            { type: 'p', text: '`shop_db` 是一个小型电商库：用户下单，订单包含多个商品，支付与评论分别记录资金流和反馈；另有一组员工/部门表用于自关联与窗口函数练习。所有表都使用 InnoDB、`utf8mb4`，并带有真实的外键与检查约束。' },
            { type: 'html', html: '<figure class="er-board"><a href="assets/img/er.svg" target="_blank" rel="noopener" title="点击打开原图"><img src="assets/img/er.svg" alt="shop_db ER 图：用户、订单、订单明细、商品、分类、支付、评论、员工、部门、每日统计之间的关系"></a><figcaption>点击图片可在新标签页打开原图并缩放查看</figcaption></figure>' },
            { type: 'list', items: [
              '**用户 → 订单**：一对多，`orders.user_id` 指向 `users.id`。',
              '**订单 ↔ 商品**：多对多，通过 `order_items` 连接；同一订单内商品唯一。',
              '**分类 → 商品**：一对多；分类自身还有 `parent_id` 自关联，形成两级分类。',
              '**订单 → 支付**：一对一，`payments.order_id` 上有唯一索引。',
              '**用户 ↔ 商品 → 评论**：一个用户对同一商品最多一条评论。',
              '**员工 → 部门**：多对一；`employees.manager_id` 又指向员工自身，形成汇报链。'
            ]}
          ]
        },
        {
          id: 'tables',
          title: '十张表各自负责什么',
          blocks: [
            { type: 'table', caption: 'shop_db 表清单', head: ['表', '作用', '关键字段', '关系'], rows: [
              ['`users`', '用户账号与画像', '`id`、`username`、`city`、`profile JSON`', '被 orders、reviews 引用'],
              ['`categories`', '商品分类', '`id`、`parent_id`、`name`', '自关联；被 products 引用'],
              ['`products`', '商品与库存', '`id`、`category_id`、`price`、`status`、`attrs JSON`', '属于 categories；被订单明细、评论引用'],
              ['`orders`', '订单主表', '`id`、`user_id`、`status`、`total_amount`、`discount`', '属于 users；有多个 order_items'],
              ['`order_items`', '订单明细', '`order_id`、`product_id`、`quantity`、`unit_price`', '连接 orders 与 products'],
              ['`payments`', '支付流水', '`order_id`、`method`、`amount`、`paid_at`', '一对一关联 orders'],
              ['`reviews`', '商品评价', '`product_id`、`user_id`、`rating`', '关联 users 与 products'],
              ['`departments`', '部门', '`id`、`name`', '被 employees 引用'],
              ['`employees`', '员工与汇报关系', '`department_id`、`manager_id`、`salary`', '自关联 + 关联 departments'],
              ['`daily_stats`', '每日经营汇总', '`stat_date`、`order_count`、`revenue`', '独立汇总表']
            ]},
            { type: 'p', text: '金额字段统一用 `DECIMAL`，避免浮点误差；`orders.total_amount` 是商品原价合计，`discount` 是优惠金额，实付为 `total_amount - discount`。这一点会反复出现在聚合与对账练习里。' },
            { type: 'code', caption: '查看表结构', sql: 'USE shop_db;\n\nDESCRIBE orders;\nSHOW CREATE TABLE products\\G\nSHOW INDEX FROM orders;' },
            { type: 'note', tone: 'info', title: '两个 JSON 字段', text: '`users.profile` 存性别、标签、生日；`products.attrs` 存颜色、容量等可变属性。第 17 章会用它们练习 JSON 路径、`JSON_TABLE` 和生成列索引。' }
          ]
        },
        {
          id: 'import',
          title: '导入脚本与自检',
          blocks: [
            { type: 'html', html: '<p>脚本在项目的 <code>assets/shop-schema.sql</code>，也可以直接 <a href="assets/shop-schema.sql" download>下载建库脚本</a>。它会先 <code>DROP DATABASE IF EXISTS shop_db</code>，再重新建库建表，因此可以反复执行，把数据恢复到初始状态。</p>' },
            { type: 'code', caption: '两种导入方式', sql: '-- 方式一：已在 mysql 客户端中\nSOURCE assets/shop-schema.sql;\n\n-- 方式二：在系统命令行中（Windows PowerShell / macOS / Linux）\nmysql -u root -p < assets/shop-schema.sql' },
            { type: 'code', caption: '验证数据库和表', sql: "USE shop_db;\nSHOW TABLES;\nSELECT COUNT(*) AS user_count FROM users;\nSELECT COUNT(*) AS order_count FROM orders;", out: "user_count\n8\n\norder_count\n12" },
            { type: 'table', caption: '初始数据量', head: ['表', '行数', '表', '行数'], rows: [
              ['`departments`', '5', '`products`', '10'],
              ['`employees`', '8', '`orders`', '12'],
              ['`users`', '8', '`order_items`', '16'],
              ['`categories`', '7', '`payments`', '8'],
              ['`reviews`', '10', '`daily_stats`', '7']
            ]},
            { type: 'note', tone: 'warn', title: '路径与权限', text: 'Windows 下 `SOURCE` 路径建议使用正斜杠，例如 `E:/code/revsie/mysql/assets/shop-schema.sql`。若提示访问被拒绝，先确认连接账号有建库权限；脚本会删除同名库，切勿指向生产环境。' }
          ]
        },
        {
          id: 'warmup',
          title: '三条热身查询',
          blocks: [
            { type: 'p', text: '先用三条查询熟悉数据：筛选、聚合、连接。它们分别对应第 5、6、7 章的核心能力。' },
            { type: 'code', caption: '① 在售商品按价格排序', sql: "SELECT name, price, stock\nFROM products\nWHERE status = 'on_sale'\nORDER BY price DESC\nLIMIT 5;", out: 'name              | price   | stock\n远航 16 笔记本    | 7999.00 | 35\n远航 14 笔记本    | 5999.00 | 80\n星尘 X1 手机      | 3999.00 | 120\n轻羽 A2 手机      | 1999.00 | 300\n晨光台灯          | 299.00  | 500' },
            { type: 'code', caption: '② 订单状态分布', sql: 'SELECT status, COUNT(*) AS orders\nFROM orders\nGROUP BY status\nORDER BY orders DESC, status;', out: 'status    | orders\ncompleted | 4\npaid      | 3\ncancelled | 2\npending   | 2\nshipped   | 1' },
            { type: 'code', caption: '③ 最近五笔订单及用户', sql: 'SELECT o.order_no, u.username, o.status, o.total_amount\nFROM orders AS o\nJOIN users AS u ON u.id = o.user_id\nORDER BY o.created_at DESC\nLIMIT 5;', out: 'order_no       | username | status    | total_amount\nORD20260308012 | frank    | cancelled | 159.00\nORD20260305011 | henry    | pending   | 267.00\nORD20260301010 | grace    | completed | 3999.00\nORD20260214009 | alice    | paid      | 299.00\nORD20260202008 | bob      | completed | 256.00' },
            { type: 'note', tone: 'tip', title: '看结果，也看列名', text: '每次查询后观察列名、排序和 NULL。很多 SQL 错误不是语法错，而是列名歧义、排序不稳定或把 NULL 当成 0。' }
          ]
        },
        {
          id: 'conventions',
          title: '数据约定与练习规则',
          blocks: [
            { type: 'list', items: [
              '**时间**：示例数据集中在 2025-09 至 2026-03，查询里使用固定日期，保证任何时间运行结果一致。',
              '**状态**：订单状态为 `pending`、`paid`、`shipped`、`completed`、`cancelled`；商品状态为 `on_sale`、`off_sale`、`sold_out`。',
              '**NULL 有意义**：`users.city` 和 `employees.department_id` 允许 NULL，用来练习三值逻辑与左连接。',
              '**不修改原表**：练习 UPDATE/DELETE 时先建临时表或复制数据；第 11 章会给出安全做法。',
              '**SQL 方言**：本书只使用 MySQL 语法。`RETURNING`、`FULL OUTER JOIN`、`EXCLUDE` 窗口帧等属于其他数据库的特性，不要混用。'
            ]},
            { type: 'note', tone: 'info', title: '不会做时先看表关系', text: '复杂查询先写出“我要的每一列来自哪张表”，再决定连接键和过滤条件。画关系图比盯着表名发呆有效得多。' }
          ]
        }
      ],
      exercises: [
        {
          q: '用 `information_schema` 列出 shop_db 中所有表的名称、存储引擎和排序规则。',
          level: 1,
          tag: '元数据',
          answer: "SELECT TABLE_NAME, ENGINE, TABLE_COLLATION\nFROM information_schema.TABLES\nWHERE TABLE_SCHEMA = 'shop_db'\nORDER BY TABLE_NAME;",
          result: '10 行，ENGINE 均为 InnoDB，TABLE_COLLATION 均为 utf8mb4_0900_ai_ci',
          explain: '`information_schema.TABLES` 是查看库表元数据的标准入口；`TABLE_ROWS` 对 InnoDB 只是估算值，不要拿它当精确行数。'
        },
        {
          q: '用一条 SQL 同时统计 users、orders、products 三张表的行数。',
          level: 2,
          tag: '聚合',
          hint: '用 UNION ALL 把三个标量子查询拼起来。',
          answer: "SELECT 'users' AS table_name, COUNT(*) AS rows_count FROM users\nUNION ALL\nSELECT 'orders', COUNT(*) FROM orders\nUNION ALL\nSELECT 'products', COUNT(*) FROM products;",
          result: 'users | 8\norders | 12\nproducts | 10',
          explain: '`UNION ALL` 不做去重，适合拼接结构相同的结果。三个 `COUNT(*)` 各自独立执行；如果表很多，可以改用 `information_schema` 的估算值，但要接受误差。'
        },
        {
          q: '找出所有库存为 0 或状态为 `off_sale` 的商品，显示名称、库存和状态。',
          level: 1,
          tag: '筛选',
          answer: "SELECT name, stock, status\nFROM products\nWHERE stock = 0 OR status = 'off_sale';",
          result: '夜色落地灯 | 0 | sold_out\n无线充电器 | 200 | off_sale',
          explain: '`OR` 只要一侧为真就返回该行。若还有第三个条件，注意 `AND` 优先级高于 `OR`，必要时用括号明确分组。'
        },
        {
          q: '统计来自上海的用户一共下过多少笔订单（按订单行数计数）。',
          level: 2,
          tag: '连接',
          answer: "SELECT COUNT(*) AS order_count\nFROM orders AS o\nJOIN users AS u ON u.id = o.user_id\nWHERE u.city = '上海';",
          result: 'order_count\n5',
          explain: 'alice 有 3 笔订单（1、3、9），carol 有 2 笔（4、6），合计 5。这里用 JOIN 而不是子查询，是因为过滤条件来自用户表，而计数目标在订单表。'
        },
        {
          q: '查询所有指向 `orders` 表的外键，列出约束名、子表和列名。',
          level: 2,
          tag: '元数据',
          answer: "SELECT CONSTRAINT_NAME, TABLE_NAME, COLUMN_NAME,\n       REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME\nFROM information_schema.KEY_COLUMN_USAGE\nWHERE TABLE_SCHEMA = 'shop_db'\n  AND REFERENCED_TABLE_NAME = 'orders';",
          result: 'fk_order_items_order | order_items | order_id | orders | id\nfk_payments_order     | payments    | order_id | orders | id',
          explain: '`KEY_COLUMN_USAGE` 里 `REFERENCED_TABLE_NAME` 不为 NULL 的行就是外键列。复合外键会拆成多行，需要按约束名聚合。'
        },
        {
          q: '核对订单总额：找出 `orders.total_amount` 与明细 `quantity * unit_price` 合计不一致的订单。',
          level: 3,
          tag: '对账',
          hint: '按订单分组求明细金额，再与订单主表比较。',
          answer: 'SELECT o.id, o.total_amount,\n       SUM(oi.quantity * oi.unit_price) AS item_total,\n       o.total_amount - SUM(oi.quantity * oi.unit_price) AS diff\nFROM orders AS o\nJOIN order_items AS oi ON oi.order_id = o.id\nGROUP BY o.id, o.total_amount\nHAVING diff <> 0;',
          result: '空结果集（0 行）',
          explain: '示例数据中 12 笔订单的明细合计都与 `total_amount` 一致。`HAVING` 能引用 SELECT 中定义的 `diff`；`GROUP BY` 包含主键 `o.id` 后，`o.total_amount` 在 `ONLY_FULL_GROUP_BY` 下也是合法的。'
        }
      ]
    }
  );
})();
