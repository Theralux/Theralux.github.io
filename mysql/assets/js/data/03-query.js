(function () {
  'use strict';
  window.MYSQL_CHAPTERS = window.MYSQL_CHAPTERS || [];

  window.MYSQL_CHAPTERS.push(
    {
      id: 'joins',
      num: '07',
      unit: 'query',
      title: 'JOIN：把多张表连起来',
      subtitle: 'JOIN 的难点不在语法，而在“连接后有多少行、NULL 去哪了、过滤条件写在哪”。这一章覆盖内连接、外连接、自连接、反连接与 LATERAL。',
      level: '进阶',
      minutes: 50,
      objectives: [
        '区分 INNER、LEFT、RIGHT、CROSS 与自连接',
        '理解 ON 与 WHERE 在外连接中的差异',
        '用反连接找出“没有发生”的数据',
        '避免连接膨胀与 NULL 造成的行数错误'
      ],
      sections: [
        {
          id: 'join-types',
          title: '五种连接方式',
          blocks: [
            { type: 'p', text: '连接的本质是“按条件把两张表的行配对”。`INNER JOIN` 只保留配对成功的行；`LEFT JOIN` 保留左表全部行，右表没有匹配时补 NULL；`RIGHT JOIN` 反过来。`CROSS JOIN` 不做条件，返回笛卡尔积。' },
            { type: 'table', caption: '连接类型', head: ['类型', '保留哪些行', '典型场景'], rows: [
              ['`INNER JOIN`', '两表都匹配的行', '订单 + 用户（只查有用户的订单）'],
              ['`LEFT JOIN`', '左表全部 + 右表匹配', '用户 + 订单（包含没下单的用户）'],
              ['`RIGHT JOIN`', '右表全部 + 左表匹配', '少用，通常可改写为 LEFT JOIN'],
              ['`CROSS JOIN`', '所有组合', '生成日期/数字序列、维度组合'],
              ['自连接', '同一张表按别名连接', '员工与经理、分类层级']
            ]},
            { type: 'code', caption: '内连接与左连接', sql: '-- 只保留有订单的用户\nSELECT u.username, o.order_no\nFROM users AS u\nINNER JOIN orders AS o ON o.user_id = u.id\nORDER BY o.id;\n\n-- 保留所有用户；没有订单时订单列为 NULL\nSELECT u.username, o.order_no\nFROM users AS u\nLEFT JOIN orders AS o ON o.user_id = u.id\nORDER BY u.id, o.id;' },
            { type: 'p', text: 'MySQL 没有 `FULL OUTER JOIN`。需要“两边都保留”时，用 `LEFT JOIN ... UNION ALL RIGHT JOIN ...`，并排除重复部分。' },
            { type: 'code', caption: '模拟 FULL OUTER JOIN', sql: 'SELECT u.id AS user_id, u.username, o.id AS order_id\nFROM users AS u\nLEFT JOIN orders AS o ON o.user_id = u.id\nUNION ALL\nSELECT u.id, u.username, o.id\nFROM users AS u\nRIGHT JOIN orders AS o ON o.user_id = u.id\nWHERE u.id IS NULL;' },
            { type: 'note', tone: 'info', title: '连接条件不一定是等号', text: '`ON` 可以写 `>=`、`BETWEEN` 甚至函数条件，例如把订单金额匹配到优惠区间。非等值连接无法用普通索引等值查找，数据量大时要特别小心。' }
          ]
        },
        {
          id: 'on-using',
          title: 'ON、USING 与 NATURAL JOIN',
          blocks: [
            { type: 'p', text: '`ON` 是最明确的写法：写清两张表如何关联。`USING(col)` 是简写，要求两表有同名列，结果里该列只出现一次。`NATURAL JOIN` 会自动用所有同名列连接，看起来省事，实则非常危险：表结构一变，连接条件就变了。' },
            { type: 'code', caption: 'ON 与 USING', sql: '-- 推荐：显式 ON\nSELECT o.order_no, u.username\nFROM orders AS o\nJOIN users AS u ON u.id = o.user_id;\n\n-- USING：order_items 与 payments 都有 order_id，输出只保留一个 order_id\nSELECT order_id, oi.product_id, p.name\nFROM order_items AS oi\nJOIN payments AS pay USING (order_id)\nJOIN products AS p ON p.id = oi.product_id\nWHERE order_id = 3;' },
            { type: 'note', tone: 'danger', title: '不要在生产代码里用 NATURAL JOIN', text: '`NATURAL JOIN` 依赖“所有同名列”这一隐式规则。新增一个同名列（例如两表都有 `created_at`）就会悄悄改变连接条件，结果可能错得毫无提示。' },
            { type: 'p', text: '多表连接时，每张表都应该有别名，并用别名限定列。尤其是 `id`、`status`、`created_at` 这类高频列，不限定就会报 `Column ... is ambiguous`。' }
          ]
        },
        {
          id: 'outer-filter',
          title: '外连接最关键的一课：过滤条件放哪',
          blocks: [
            { type: 'p', text: '左连接中，右表的行在未匹配时是 NULL。**把右表条件写在 ON 里**，只是限制“哪些右表行可以参与匹配”，左表仍然全部保留；**写在 WHERE 里**，则会在连接后过滤掉右表为 NULL 的行，效果往往退化成内连接。' },
            { type: 'code', caption: '想保留所有用户，只带出已完成订单', sql: "-- 正确：条件在 ON 中\nSELECT u.id, u.username, o.order_no, o.status\nFROM users AS u\nLEFT JOIN orders AS o\n  ON o.user_id = u.id AND o.status = 'completed'\nORDER BY u.id;", out: '8 行：有完成订单的用户带订单号，其余订单列为 NULL' },
            { type: 'code', caption: '条件放 WHERE，左连接退化为内连接', sql: "SELECT u.id, u.username, o.order_no\nFROM users AS u\nLEFT JOIN orders AS o ON o.user_id = u.id\nWHERE o.status = 'completed'\nORDER BY u.id;", out: '4 行：只有 alice、bob、carol、grace' },
            { type: 'p', text: '判断某行“没有匹配”时，用右表主键 `IS NULL`。不要用右表的可空列判断，因为真实数据也可能为 NULL。' },
            { type: 'code', caption: '反连接：没有写过评论的用户', sql: 'SELECT u.id, u.username\nFROM users AS u\nLEFT JOIN reviews AS r ON r.user_id = u.id\nWHERE r.id IS NULL\nORDER BY u.id;', out: '4 dave\n6 frank\n7 grace' }
          ]
        },
        {
          id: 'self-join',
          title: '自连接与反连接',
          blocks: [
            { type: 'p', text: '自连接把同一张表当成两张表，用不同别名区分。员工与经理、分类与父分类、推荐人与被推荐人，都是典型场景。' },
            { type: 'code', caption: '员工、部门与经理', sql: "SELECT e.id,\n       e.name AS employee,\n       d.name AS department,\n       m.name AS manager\nFROM employees AS e\nLEFT JOIN departments AS d ON d.id = e.department_id\nLEFT JOIN employees AS m ON m.id = e.manager_id\nORDER BY e.id;", out: '1 张伟 技术部 NULL\n2 李娜 产品部 张伟\n3 王强 技术部 张伟\n4 赵敏 市场部 NULL\n5 陈晨 技术部 李娜\n6 刘洋 市场部 赵敏\n7 孙悦 财务部 NULL\n8 周杰 NULL NULL' },
            { type: 'p', text: '反连接（anti-join）用来找“在 A 中但不在 B 中”的数据。常见三种写法：`LEFT JOIN ... IS NULL`、`NOT EXISTS`、`NOT IN`。其中 `NOT IN` 遇到 NULL 最容易出错。' },
            { type: 'code', caption: '三种反连接写法', sql: '-- 写法一：LEFT JOIN + IS NULL\nSELECT u.id FROM users u\nLEFT JOIN reviews r ON r.user_id = u.id\nWHERE r.id IS NULL;\n\n-- 写法二：NOT EXISTS（推荐，语义最清楚）\nSELECT u.id FROM users u\nWHERE NOT EXISTS (\n  SELECT 1 FROM reviews r WHERE r.user_id = u.id\n);\n\n-- 写法三：NOT IN（注意右侧不能有 NULL）\nSELECT id FROM users\nWHERE id NOT IN (SELECT user_id FROM reviews);' },
            { type: 'note', tone: 'warn', title: 'NOT IN 的 NULL 陷阱', text: '若子查询返回的集合里有 NULL，`x NOT IN (1, NULL)` 的结果是 UNKNOWN 而不是 TRUE，可能一行都查不到。用 `NOT EXISTS` 或给子查询加 `WHERE col IS NOT NULL`。' }
          ]
        },
        {
          id: 'lateral-multi',
          title: '多表连接、LATERAL 与连接膨胀',
          blocks: [
            { type: 'p', text: '三表以上的连接要从“主表 → 事实表 → 维度表”理清方向。先确定一行代表什么（订单？订单明细？用户？），再检查连接键是否唯一，否则行数会翻倍。' },
            { type: 'code', caption: '订单 → 明细 → 商品', sql: "SELECT o.order_no, p.name AS product, oi.quantity, oi.unit_price,\n       oi.quantity * oi.unit_price AS amount\nFROM orders AS o\nJOIN order_items AS oi ON oi.order_id = o.id\nJOIN products AS p ON p.id = oi.product_id\nWHERE o.id = 3\nORDER BY p.id;" },
            { type: 'p', text: 'MySQL 8.0.14 支持 `LATERAL` 派生表：子查询可以引用左侧表的列，适合“每个用户取最新一单”这类 Top-N per group 问题。' },
            { type: 'code', caption: '每个用户的最新订单', sql: 'SELECT u.id, u.username, x.order_no, x.total_amount\nFROM users AS u\nJOIN LATERAL (\n  SELECT o.order_no, o.total_amount\n  FROM orders AS o\n  WHERE o.user_id = u.id\n  ORDER BY o.created_at DESC\n  LIMIT 1\n) AS x ON TRUE\nORDER BY u.id;' },
            { type: 'note', tone: 'danger', title: '连接膨胀', text: '如果一个订单有 3 条明细，再连接评论表（同一商品 10 条评论），会得到 30 行，`SUM(oi.quantity)` 被重复计算 10 次。先确认连接键的基数，或先聚合再连接。' },
            { type: 'p', text: '连接顺序和执行算法由优化器决定。`STRAIGHT_JOIN`、`/*+ JOIN_ORDER(...) */` 等提示只在确实验证过执行计划后使用，不要凭感觉固定顺序。' }
          ]
        }
      ],
      exercises: [
        {
          q: '统计每个用户的订单数，要求包含没有订单的用户（当前数据中所有用户都有订单，但仍按左连接写）。',
          level: 1,
          tag: '左连接',
          answer: 'SELECT u.id, u.username, COUNT(o.id) AS order_count\nFROM users AS u\nLEFT JOIN orders AS o ON o.user_id = u.id\nGROUP BY u.id, u.username\nORDER BY u.id;',
          result: 'alice 3；bob 2；carol 2；dave 1；erin 1；frank 1；grace 1；henry 1',
          explain: '`COUNT(o.id)` 只统计右表非 NULL 的匹配行；若写 `COUNT(*)`，没有订单的用户会被算成 1。这是左连接计数最经典的错误。'
        },
        {
          q: '找出没有任何直接挂载商品的分类，显示分类名。',
          level: 2,
          tag: '反连接',
          answer: 'SELECT c.id, c.name\nFROM categories AS c\nLEFT JOIN products AS p ON p.category_id = c.id\nWHERE p.id IS NULL\nORDER BY c.id;',
          result: '6 阅读',
          explain: '“阅读”是父分类，商品实际挂在子分类“图书”下。该查询只判断直接挂载关系，不递归子分类；若要看整个子树是否为空，需要递归 CTE。'
        },
        {
          q: '查询订单 3 的订单号、商品名、数量、单价与明细金额，按商品 ID 排序。',
          level: 1,
          tag: '多表连接',
          answer: 'SELECT o.order_no, p.name, oi.quantity, oi.unit_price,\n       oi.quantity * oi.unit_price AS amount\nFROM orders AS o\nJOIN order_items AS oi ON oi.order_id = o.id\nJOIN products AS p ON p.id = oi.product_id\nWHERE o.id = 3\nORDER BY p.id;',
          result: 'ORD20260105003 | 远航 14 笔记本 | 1 | 5999.00 | 5999.00\nORD20260105003 | 晨光台灯 | 1 | 299.00 | 299.00',
          explain: '订单主表只用于取订单号和过滤；金额从明细表计算，商品名从商品表取。三张表通过主外键连接，`order_items` 是事实表。'
        },
        {
          q: '列出每位员工及其经理姓名；没有经理的员工经理列显示 NULL。',
          level: 2,
          tag: '自连接',
          answer: 'SELECT e.name AS employee, m.name AS manager\nFROM employees AS e\nLEFT JOIN employees AS m ON m.id = e.manager_id\nORDER BY e.id;',
          result: '张伟 NULL；李娜 张伟；王强 张伟；赵敏 NULL；陈晨 李娜；刘洋 赵敏；孙悦 NULL；周杰 NULL',
          explain: '自连接必须给同一张表起两个不同别名。用 LEFT JOIN 才能保留没有经理的员工；用 INNER JOIN 会丢掉 4 个人。'
        },
        {
          q: '用 NOT EXISTS 找出从没写过评论的用户。',
          level: 2,
          tag: 'EXISTS',
          answer: 'SELECT u.id, u.username\nFROM users AS u\nWHERE NOT EXISTS (\n  SELECT 1 FROM reviews AS r WHERE r.user_id = u.id\n)\nORDER BY u.id;',
          result: 'dave、frank、grace',
          explain: '`NOT EXISTS` 只关心子查询是否返回行，不关心 SELECT 列表，所以写 `SELECT 1` 即可。它不受 NULL 影响，通常比 `NOT IN` 更安全。'
        },
        {
          q: '为什么下面的查询只返回 4 行，而不是 8 行用户？改写为保留全部 8 位用户。\n`SELECT u.username, o.order_no FROM users u LEFT JOIN orders o ON o.user_id = u.id WHERE o.status = \'completed\';`',
          level: 3,
          tag: '外连接',
          answer: "SELECT u.username, o.order_no\nFROM users AS u\nLEFT JOIN orders AS o\n  ON o.user_id = u.id AND o.status = 'completed'\nORDER BY u.id;",
          result: '8 行；alice、bob、carol、grace 带完成订单，其余 4 人订单列为 NULL',
          explain: '原查询的 `WHERE o.status = ...` 在连接后执行，右表为 NULL 的行被过滤掉，左连接退化为内连接。把右表条件移到 ON 中，才能先保留左表所有行，再限制匹配。'
        }
      ]
    },

    {
      id: 'subqueries-cte',
      num: '08',
      unit: 'query',
      title: '子查询与 CTE',
      subtitle: '把一条大查询拆成可读的步骤：标量、列、行、表子查询，EXISTS 与相关子查询，派生表，以及能处理层级与序列的递归 CTE。',
      level: '进阶',
      minutes: 50,
      objectives: [
        '区分标量、列、行、表子查询',
        '正确使用 IN、ANY、ALL、EXISTS',
        '用派生表与 CTE 拆分复杂查询',
        '写出递归 CTE 遍历层级或生成序列'
      ],
      sections: [
        {
          id: 'subquery-kinds',
          title: '子查询的四种形态',
          blocks: [
            { type: 'p', text: '子查询是嵌套在另一个语句中的 SELECT。按返回结果分为：标量（一行一列）、列（一列多行）、行（一行多列）、表（多行多列）。不同形态能出现的位置不同。' },
            { type: 'table', caption: '形态与用法', head: ['形态', '返回', '常用位置'], rows: [
              ['标量子查询', '一行一列', 'SELECT 列表、WHERE 比较、SET'],
              ['列子查询', '一列多行', '`IN`、`ANY`、`ALL`、`EXISTS`'],
              ['行子查询', '一行多列', '行构造器比较 `(a,b) = (SELECT ...)`'],
              ['表子查询', '多行多列', '`FROM` 派生表、CTE、`IN` 子查询']
            ]},
            { type: 'code', caption: '标量子查询', sql: 'SELECT p.name,\n       p.price,\n       (SELECT ROUND(AVG(price), 2) FROM products) AS avg_price,\n       p.price - (SELECT AVG(price) FROM products) AS diff\nFROM products AS p\nORDER BY diff DESC\nLIMIT 5;' },
            { type: 'p', text: '标量子查询必须只返回一行一列。若返回多行，MySQL 会报 `Subquery returns more than 1 row`。在 SELECT 列表中写相关子查询时，每一行都会执行一次，数据量大时要特别谨慎。' },
            { type: 'code', caption: '行子查询', sql: "SELECT id, name, price, category_id\nFROM products\nWHERE (category_id, price) = (\n  SELECT category_id, MAX(price)\n  FROM products\n  WHERE category_id = 3\n);" },
            { type: 'note', tone: 'tip', title: '可读性优先', text: '一个嵌套三层的子查询通常可以改写成 CTE 或 JOIN。先写清楚每一步的输入输出，再考虑优化；不要为了“看起来高级”把查询嵌套得难以维护。' }
          ]
        },
        {
          id: 'in-exists',
          title: 'IN、ANY、ALL 与 EXISTS',
          blocks: [
            { type: 'p', text: '`IN` 判断值是否属于集合；`= ANY` 与 `IN` 等价；`> ALL` 表示大于集合中的每一个值，等价于大于最大值；`EXISTS` 判断子查询是否至少返回一行。' },
            { type: 'code', caption: 'IN、ANY、ALL', sql: "SELECT name, price\nFROM products\nWHERE category_id IN (\n  SELECT id FROM categories WHERE name IN ('手机','笔记本')\n)\nORDER BY price DESC;\n\nSELECT name, salary\nFROM employees\nWHERE salary > ALL (\n  SELECT salary FROM employees WHERE department_id = 3\n);\n\nSELECT name, salary\nFROM employees\nWHERE salary > ANY (\n  SELECT salary FROM employees WHERE department_id = 3\n);" },
            { type: 'p', text: '`EXISTS` 的语义是“存在”，通常配合相关子查询：子查询引用外层表的列。它会在找到第一行时短路，因此适合判断“有没有”。' },
            { type: 'code', caption: 'EXISTS 与 NOT EXISTS', sql: "SELECT u.id, u.username\nFROM users AS u\nWHERE EXISTS (\n  SELECT 1 FROM orders AS o\n  WHERE o.user_id = u.id AND o.status = 'completed'\n)\nORDER BY u.id;", out: '1 alice\n2 bob\n3 carol\n7 grace' },
            { type: 'note', tone: 'warn', title: 'IN 与 NULL', text: '`IN` 的右侧若有 NULL，不会像 `NOT IN` 那样灾难性，但仍会增加 UNKNOWN 分支。`NOT EXISTS` 对 NULL 的语义更直观，反连接优先用它。' }
          ]
        },
        {
          id: 'derived',
          title: '派生表：FROM 里的子查询',
          blocks: [
            { type: 'p', text: '派生表是写在 `FROM` 或 `JOIN` 中的子查询，必须起别名。它可以把“先聚合、再连接”拆成两步，避免连接膨胀。' },
            { type: 'code', caption: '先聚合再连接', sql: 'SELECT u.username, t.order_count, t.spent\nFROM users AS u\nJOIN (\n  SELECT user_id,\n         COUNT(*) AS order_count,\n         SUM(total_amount - discount) AS spent\n  FROM orders\n  WHERE status <> \'cancelled\'\n  GROUP BY user_id\n) AS t ON t.user_id = u.id\nORDER BY t.spent DESC;' },
            { type: 'p', text: 'MySQL 8.0 可能把派生表合并进外层查询，也可能先物化再连接。是否合并取决于查询结构、聚合、LIMIT 和优化器成本。用 `EXPLAIN` 查看派生表的实际处理方式。' },
            { type: 'code', caption: 'LATERAL 派生表', sql: 'SELECT c.name AS category, x.name AS top_product, x.price\nFROM categories AS c\nJOIN LATERAL (\n  SELECT p.name, p.price\n  FROM products AS p\n  WHERE p.category_id = c.id\n  ORDER BY p.price DESC\n  LIMIT 1\n) AS x ON TRUE\nORDER BY c.id;' },
            { type: 'note', tone: 'info', title: 'LATERAL 不是普通 JOIN', text: '普通派生表不能引用左侧表的列；`LATERAL` 可以。它适合“每组取前 N 行”，但可能对每一行执行一次子查询，需结合索引与执行计划评估。' }
          ]
        },
        {
          id: 'cte',
          title: 'CTE：给查询步骤起名字',
          blocks: [
            { type: 'p', text: '公共表表达式（CTE）用 `WITH` 定义临时结果集，只在当前语句有效。它可以被多次引用，让复杂查询按步骤阅读，也支持递归。' },
            { type: 'code', kind: 'syntax', caption: 'CTE 语法', sql: 'WITH cte_name [(col1, col2, ...)] AS (\n  SELECT ...\n),\nsecond_cte AS (\n  SELECT ... FROM cte_name ...\n)\nSELECT ... FROM second_cte;' },
            { type: 'code', caption: '多个 CTE 串联', sql: "WITH paid_orders AS (\n  SELECT id, user_id, total_amount - discount AS paid_amount\n  FROM orders\n  WHERE status IN ('paid','shipped','completed')\n),\nuser_spend AS (\n  SELECT user_id, SUM(paid_amount) AS spent\n  FROM paid_orders\n  GROUP BY user_id\n)\nSELECT u.username, s.spent\nFROM user_spend AS s\nJOIN users AS u ON u.id = s.user_id\nORDER BY s.spent DESC;" },
            { type: 'p', text: '在 MySQL 8.0 中，CTE 也能出现在 `UPDATE`、`DELETE` 前（`WITH ... UPDATE`），但同一个 CTE 不能既被读取又被修改同一张表，具体限制以版本文档为准。' },
            { type: 'note', tone: 'tip', title: 'CTE 不等于物化', text: 'CTE 是语法结构，不保证只执行一次。MySQL 可能把 CTE 合并进外层查询，也可能物化。需要确定复用一份结果时，临时表比 CTE 更可控。' }
          ]
        },
        {
          id: 'recursive-cte',
          title: '递归 CTE：层级与序列',
          blocks: [
            { type: 'p', text: '递归 CTE 由“锚点查询 + 递归查询”通过 `UNION ALL` 连接，必须写 `WITH RECURSIVE`。递归查询引用 CTE 自身，直到不再产生新行。' },
            { type: 'code', caption: '生成 1 到 10 的序列', sql: 'WITH RECURSIVE seq AS (\n  SELECT 1 AS n\n  UNION ALL\n  SELECT n + 1 FROM seq WHERE n < 10\n)\nSELECT n FROM seq;' },
            { type: 'code', caption: '员工汇报链', sql: "WITH RECURSIVE emp_tree AS (\n  SELECT id, name, manager_id,\n         1 AS level,\n         CAST(name AS CHAR(200)) AS path\n  FROM employees\n  WHERE id = 1\n  UNION ALL\n  SELECT e.id, e.name, e.manager_id,\n         t.level + 1,\n         CONCAT(t.path, ' > ', e.name)\n  FROM employees AS e\n  JOIN emp_tree AS t ON e.manager_id = t.id\n)\nSELECT id, name, level, path\nFROM emp_tree\nORDER BY level, id;", out: '1 张伟 1 张伟\n2 李娜 2 张伟 > 李娜\n3 王强 2 张伟 > 王强\n5 陈晨 3 张伟 > 李娜 > 陈晨' },
            { type: 'p', text: '递归 CTE 必须有终止条件，否则会一直产生行，直到触发 `cte_max_recursion_depth`（默认 1000）报错。字符串列在递归前最好用 `CAST` 固定宽度，避免被锚点列的类型截断。' },
            { type: 'note', tone: 'danger', title: '递归不是无限层级', text: '组织架构可能出现环（A 的经理是 B，B 的经理又是 A）。生产查询要加路径检测或最大层级限制，否则递归会失控。' }
          ]
        },
        {
          id: 'optimization',
          title: '子查询如何写得更稳',
          blocks: [
            { type: 'list', ordered: true, items: [
              '**优先用 EXISTS 做存在性判断**：语义清楚，找到一行即可停止。',
              '**IN 的子查询结果要小**：大结果集的 `IN` 可能被改写为半连接，也可能物化，需看执行计划。',
              '**相关子查询注意执行次数**：SELECT 列表中的相关子查询可能逐行执行，能用 JOIN 或窗口函数替代就替代。',
              '**派生表先聚合**：一对多连接前先聚合，避免行数膨胀后再 DISTINCT 补救。',
              '**CTE 用于可读性，不假设性能**：用 EXPLAIN ANALYZE 验证实际执行，而不是凭直觉。'
            ]},
            { type: 'code', caption: '把相关子查询改成 JOIN', sql: "-- 相关子查询：每行执行一次\nSELECT u.username,\n       (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS cnt\nFROM users u;\n\n-- 聚合后左连接：一次扫描\nSELECT u.username, COALESCE(t.cnt, 0) AS cnt\nFROM users u\nLEFT JOIN (\n  SELECT user_id, COUNT(*) AS cnt\n  FROM orders\n  GROUP BY user_id\n) t ON t.user_id = u.id;" },
            { type: 'note', tone: 'info', title: '没有绝对更快的写法', text: 'MySQL 优化器会把 `IN`、`EXISTS` 改写为半连接，也可能把子查询物化。判断依据永远是 `EXPLAIN` / `EXPLAIN ANALYZE` 与真实数据量，而不是语法形态。' }
          ]
        }
      ],
      exercises: [
        {
          q: '找出工资高于全公司平均工资的员工，显示姓名和工资。',
          level: 1,
          tag: '标量子查询',
          answer: 'SELECT name, salary\nFROM employees\nWHERE salary > (SELECT AVG(salary) FROM employees)\nORDER BY salary DESC;',
          result: '张伟 32000；赵敏 28000；李娜 26000；王强 24000（平均 22000）',
          explain: '标量子查询先算出全公司平均工资 22000，再逐行比较。这里的子查询与外层无关，只会执行一次（逻辑上）。'
        },
        {
          q: '用 EXISTS 找出至少有一笔已完成订单的用户。',
          level: 2,
          tag: 'EXISTS',
          answer: "SELECT u.id, u.username\nFROM users AS u\nWHERE EXISTS (\n  SELECT 1 FROM orders AS o\n  WHERE o.user_id = u.id AND o.status = 'completed'\n)\nORDER BY u.id;",
          result: 'alice、bob、carol、grace',
          explain: 'EXISTS 不关心子查询返回什么列，只关心有没有行；因此 `SELECT 1` 是惯用写法。相关条件 `o.user_id = u.id` 把内外层联系起来。'
        },
        {
          q: '找出价格高于同分类平均价的商品（相关子查询）。',
          level: 2,
          tag: '相关子查询',
          answer: 'SELECT p.id, p.name, p.price, c.name AS category\nFROM products AS p\nJOIN categories AS c ON c.id = p.category_id\nWHERE p.price > (\n  SELECT AVG(p2.price)\n  FROM products AS p2\n  WHERE p2.category_id = p.category_id\n)\nORDER BY p.id;',
          result: '星尘 X1 手机、远航 16 笔记本、夜色落地灯、高性能 MySQL',
          explain: '子查询引用了外层的 `p.category_id`，所以每个商品都会按自己的分类求平均价。注意“高于平均”不包含等于平均价的情况。'
        },
        {
          q: '用递归 CTE 生成 1 到 10 的整数序列。',
          level: 2,
          tag: '递归 CTE',
          answer: 'WITH RECURSIVE seq AS (\n  SELECT 1 AS n\n  UNION ALL\n  SELECT n + 1 FROM seq WHERE n < 10\n)\nSELECT n FROM seq ORDER BY n;',
          result: '1 到 10',
          explain: '锚点 `SELECT 1` 产生第一行，递归部分每次加 1，直到 `n < 10` 不成立。没有终止条件会触发递归深度上限。'
        },
        {
          q: '用递归 CTE 输出张伟（id=1）及其所有下属，包含层级和路径。',
          level: 3,
          tag: '层级',
          answer: "WITH RECURSIVE emp_tree AS (\n  SELECT id, name, manager_id, 1 AS level,\n         CAST(name AS CHAR(200)) AS path\n  FROM employees WHERE id = 1\n  UNION ALL\n  SELECT e.id, e.name, e.manager_id, t.level + 1,\n         CONCAT(t.path, ' > ', e.name)\n  FROM employees e\n  JOIN emp_tree t ON e.manager_id = t.id\n)\nSELECT id, name, level, path\nFROM emp_tree\nORDER BY level, id;",
          result: '张伟 level 1；李娜、王强 level 2；陈晨 level 3',
          explain: '锚点是张伟，递归部分连接 `manager_id = 当前节点 id`。`CAST` 固定路径列宽度，避免 MySQL 用锚点行的短字符串类型推断导致截断。'
        },
        {
          q: '解释 `NOT IN (SELECT user_id FROM reviews)` 为什么可能返回空结果，并给出安全改写。',
          level: 3,
          tag: 'NULL 陷阱',
          answerText: '如果 `reviews.user_id` 中存在 NULL，`x NOT IN (1, 2, NULL)` 对任何 x 都不会得到 TRUE，而是 UNKNOWN，WHERE 会过滤掉所有行。安全改写是 `WHERE NOT EXISTS (SELECT 1 FROM reviews r WHERE r.user_id = u.id)`，或在子查询中加 `WHERE user_id IS NOT NULL`。',
          explain: '当前示例的 `reviews.user_id` 是 NOT NULL，所以原写法能工作；但表结构变化或外连接产生 NULL 时就会翻车。反连接优先用 NOT EXISTS。',
          hint: '想想 NULL 参与 NOT IN 时的三值逻辑。'
        }
      ]
    },

    {
      id: 'sets-windows',
      num: '09',
      unit: 'query',
      title: '集合运算与窗口函数',
      subtitle: 'UNION 把结果拼起来，窗口函数把“分组统计”变成“保留明细的组内计算”。这一章解决排名、累计、环比、Top-N per group 四类高频问题。',
      level: '进阶',
      minutes: 55,
      objectives: [
        '正确使用 UNION、INTERSECT、EXCEPT',
        '写出 OVER、PARTITION BY、ORDER BY 与窗口帧',
        '用排名函数与 LAG/LEAD 解决业务问题',
        '用窗口函数做累计值与每组 Top-N'
      ],
      sections: [
        {
          id: 'set-ops',
          title: 'UNION、INTERSECT 与 EXCEPT',
          blocks: [
            { type: 'p', text: '集合运算把两个查询结果按行合并。它们要求列数相同、对应列类型兼容，最终列名取第一个查询的列名。`ORDER BY` 和 `LIMIT` 只能写在整条集合语句的最后。' },
            { type: 'table', caption: '三种集合运算', head: ['运算', '含义', '去重'], rows: [
              ['`UNION`', '并集', '默认去重（等价于 UNION DISTINCT）'],
              ['`UNION ALL`', '并集', '保留重复，通常更快'],
              ['`INTERSECT`', '交集', '默认去重，MySQL 8.0.31+'],
              ['`EXCEPT`', '差集（左有右无）', '默认去重，MySQL 8.0.31+']
            ]},
            { type: 'code', caption: 'UNION 与 UNION ALL', sql: "SELECT username FROM users WHERE city = '上海'\nUNION\nSELECT username FROM users WHERE level >= 3\nORDER BY username;", out: 'alice\ncarol\ngrace' },
            { type: 'code', caption: 'INTERSECT 与 EXCEPT', sql: "SELECT id FROM users WHERE city = '上海'\nINTERSECT\nSELECT id FROM users WHERE level >= 3;\n\nSELECT id FROM users WHERE city = '上海'\nEXCEPT\nSELECT id FROM users WHERE level >= 4;" },
            { type: 'p', text: '`INTERSECT` 的优先级高于 `UNION` 和 `EXCEPT`。混用时用括号明确顺序，别让读者猜。`EXCEPT ALL` 的重复行语义也受版本支持影响，跨版本项目先验证。' },
            { type: 'note', tone: 'warn', title: '列顺序与类型要对齐', text: '集合运算按位置对齐列，而不是按列名。第一个查询是 `id, name`，第二个写 `name, id` 不会报错，却会把姓名塞进 ID 列。每个分支都写显式列名与相同顺序。' }
          ]
        },
        {
          id: 'window-syntax',
          title: '窗口函数语法与窗口帧',
          blocks: [
            { type: 'p', text: '窗口函数在保留明细行的同时，按一个“窗口”计算值。它和 GROUP BY 的区别是：GROUP BY 把多行压成一行，窗口函数仍然返回每一行。' },
            { type: 'code', kind: 'syntax', caption: '窗口函数骨架', sql: 'function_name([arguments]) OVER (\n  [PARTITION BY partition_columns]\n  [ORDER BY sort_columns]\n  [ROWS | RANGE frame_start ... frame_end]\n)\n\n-- 命名窗口\nSELECT ..., SUM(x) OVER w\nFROM t\nWINDOW w AS (PARTITION BY k ORDER BY dt);' },
            { type: 'p', text: '`PARTITION BY` 决定分组，`ORDER BY` 决定窗口内顺序。带 ORDER BY 时，默认帧是 `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`，也就是从组首累计到当前行；不带 ORDER BY 时，默认帧是整个分区。' },
            { type: 'code', caption: '累计金额', sql: 'SELECT id, order_no, created_at,\n       total_amount - discount AS amount,\n       SUM(total_amount - discount) OVER (\n         ORDER BY created_at, id\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ) AS running_total\nFROM orders\nORDER BY created_at, id;' },
            { type: 'p', text: 'MySQL 8.0 的帧单位支持 `ROWS` 与 `RANGE`。`ROWS` 按物理行偏移，`RANGE` 按排序值范围；MySQL 不支持 `GROUPS` 帧和 `EXCLUDE` 子句，写窗口函数时不要照搬 PostgreSQL 语法。' },
            { type: 'note', tone: 'warn', title: 'LAST_VALUE 的默认帧陷阱', text: '`LAST_VALUE(x) OVER (ORDER BY dt)` 默认只看到“当前行”，结果往往等于当前值。要拿整个分区最后一行，显式写 `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`。' }
          ]
        },
        {
          id: 'ranking',
          title: '排名：ROW_NUMBER、RANK、DENSE_RANK',
          blocks: [
            { type: 'table', caption: '排名函数', head: ['函数', '并列时', '示例结果（100,100,90）'], rows: [
              ['`ROW_NUMBER()`', '强制不同序号', '1, 2, 3'],
              ['`RANK()`', '并列同名，后续跳号', '1, 1, 3'],
              ['`DENSE_RANK()`', '并列同名，不跳号', '1, 1, 2'],
              ['`NTILE(n)`', '把行尽量平均分成 n 桶', '按顺序分桶'],
              ['`PERCENT_RANK()`', '相对排名 (rank-1)/(rows-1)', '0 到 1'],
              ['`CUME_DIST()`', '小于等于当前值的行占比', '0 到 1']
            ]},
            { type: 'code', caption: '部门内工资排名', sql: 'SELECT d.name AS department,\n       e.name,\n       e.salary,\n       ROW_NUMBER() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS rn,\n       RANK()       OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS rnk,\n       DENSE_RANK() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS dense_rnk\nFROM employees AS e\nLEFT JOIN departments AS d ON d.id = e.department_id\nORDER BY e.department_id, e.salary DESC;' },
            { type: 'p', text: '当前工资没有并列，所以三个函数在示例里结果相同；一旦出现并列，`ROW_NUMBER` 适合“每组只取一条”，`RANK` 适合体育排名，`DENSE_RANK` 适合等级划分。' },
            { type: 'code', caption: '全局工资排名', sql: 'SELECT name, salary,\n       RANK() OVER (ORDER BY salary DESC) AS salary_rank,\n       NTILE(3) OVER (ORDER BY salary DESC) AS salary_band\nFROM employees\nORDER BY salary DESC;' },
            { type: 'note', tone: 'info', title: '窗口函数不能直接写进 WHERE', text: '`WHERE ROW_NUMBER() OVER (...) = 1` 不合法，因为窗口计算发生在 WHERE 之后。把窗口查询放进 CTE 或派生表，在外层过滤 `rn = 1`。' }
          ]
        },
        {
          id: 'value-functions',
          title: 'LAG、LEAD 与首尾值',
          blocks: [
            { type: 'p', text: '`LAG(col, n, default)` 取窗口内前 n 行的值，`LEAD` 取后 n 行。它们常用于环比、同比、相邻事件间隔。默认值不写时是 NULL。' },
            { type: 'code', caption: '月度实付与环比', sql: "WITH monthly AS (\n  SELECT DATE_FORMAT(created_at, '%Y-%m') AS month,\n         SUM(total_amount - discount) AS revenue\n  FROM orders\n  WHERE status <> 'cancelled'\n  GROUP BY month\n)\nSELECT month,\n       revenue,\n       LAG(revenue) OVER (ORDER BY month) AS prev_revenue,\n       revenue - LAG(revenue) OVER (ORDER BY month) AS mom_diff\nFROM monthly\nORDER BY month;" },
            { type: 'code', caption: 'FIRST_VALUE / LAST_VALUE', sql: 'SELECT id, order_no, created_at,\n       FIRST_VALUE(order_no) OVER (ORDER BY created_at, id) AS first_order,\n       LAST_VALUE(order_no) OVER (\n         ORDER BY created_at, id\n         ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING\n       ) AS last_order\nFROM orders;' },
            { type: 'p', text: '计算相邻事件间隔时，可以先用 `LAG(created_at)` 取上一行时间，再用 `TIMESTAMPDIFF` 求差。窗口函数不会改变行数，所以非常适合做“明细 + 对比列”。' },
            { type: 'note', tone: 'tip', title: '为窗口排序加唯一列', text: '`ORDER BY created_at` 遇到同一秒的多行时顺序不稳定，`LAG` 结果会漂移。追加 `id` 作为次级排序键，保证窗口内顺序确定。' }
          ]
        },
        {
          id: 'topn',
          title: 'Top-N per group 与去重',
          blocks: [
            { type: 'p', text: '“每个分类取价格最高的一个商品”不能直接 `GROUP BY category_id` 后取整行。标准做法是用 `ROW_NUMBER()` 分组编号，再在外层筛 `rn = 1`。' },
            { type: 'code', caption: '每个分类最贵的商品', sql: 'WITH ranked AS (\n  SELECT p.*,\n         c.name AS category_name,\n         ROW_NUMBER() OVER (\n           PARTITION BY p.category_id\n           ORDER BY p.price DESC, p.id\n         ) AS rn\n  FROM products AS p\n  JOIN categories AS c ON c.id = p.category_id\n)\nSELECT category_name, name, price\nFROM ranked\nWHERE rn = 1\nORDER BY category_name;' },
            { type: 'p', text: '把 `WHERE rn <= 3` 就能得到每组前三。若要“并列都保留”，把 `ROW_NUMBER` 换成 `RANK`，此时可能返回超过 N 行。' },
            { type: 'code', caption: '每个用户最近一条评论', sql: 'WITH ranked AS (\n  SELECT r.*,\n         ROW_NUMBER() OVER (\n           PARTITION BY r.user_id\n           ORDER BY r.created_at DESC, r.id DESC\n         ) AS rn\n  FROM reviews AS r\n)\nSELECT user_id, product_id, rating, created_at\nFROM ranked\nWHERE rn = 1\nORDER BY user_id;' },
            { type: 'note', tone: 'warn', title: '去重前先定义“保留哪一条”', text: '`ROW_NUMBER` 的 ORDER BY 就是业务规则：保留最新、最贵还是最早？没有明确规则时，去重结果不可复现。' }
          ]
        },
        {
          id: 'performance',
          title: '窗口函数的执行代价',
          blocks: [
            { type: 'p', text: '窗口函数通常需要排序或哈希分区。`PARTITION BY` 和 `ORDER BY` 能利用索引时，代价会显著降低；多个不同窗口定义可能触发多次排序。' },
            { type: 'code', caption: '查看窗口查询的执行计划', sql: 'EXPLAIN ANALYZE\nSELECT user_id,\n       ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) AS rn\nFROM orders;' },
            { type: 'list', items: [
              '尽量让 `PARTITION BY` 列有索引，并让 `ORDER BY` 与索引顺序一致。',
              '多个窗口函数共用同一个 `WINDOW` 定义，减少重复排序。',
              '先过滤再开窗：把无关行在 CTE 内过滤掉，别对全表开窗后再 WHERE。',
              '窗口函数结果不能下推到 WHERE，必须用外层查询过滤。'
            ]},
            { type: 'note', tone: 'info', title: '窗口函数不是聚合替代品', text: '只需要每组一个数时，GROUP BY 更简单也更省内存。需要“明细 + 组内排名/累计”时才用窗口函数。' }
          ]
        }
      ],
      exercises: [
        {
          q: '用 UNION 找出“来自上海”或“等级大于等于 3”的用户名，去重并按字母排序。',
          level: 1,
          tag: 'UNION',
          answer: "SELECT username FROM users WHERE city = '上海'\nUNION\nSELECT username FROM users WHERE level >= 3\nORDER BY username;",
          result: 'alice、carol、grace',
          explain: '`UNION` 对最终结果去重；如果改成 `UNION ALL`，alice 和 carol 会各出现两次，共 5 行。集合运算的 ORDER BY 只作用于最终结果。'
        },
        {
          q: '分别用 UNION ALL 与 UNION 统计上面两个条件合并后的行数，并解释差异。',
          level: 2,
          tag: '集合语义',
          answer: "SELECT 'UNION ALL' AS op, COUNT(*) AS cnt FROM (\n  SELECT username FROM users WHERE city = '上海'\n  UNION ALL\n  SELECT username FROM users WHERE level >= 3\n) AS a\nUNION ALL\nSELECT 'UNION', COUNT(*) FROM (\n  SELECT username FROM users WHERE city = '上海'\n  UNION\n  SELECT username FROM users WHERE level >= 3\n) AS b;",
          result: 'UNION ALL 5 行；UNION 3 行',
          explain: '上海用户 2 行，等级 ≥3 用户 3 行，直接拼接是 5 行；去重后 alice、carol 的重复被合并，剩 3 行。'
        },
        {
          q: '按部门给员工工资做排名，显示部门、姓名、工资和部门内名次（并列时名次相同且不跳号）。',
          level: 2,
          tag: '窗口排名',
          answer: 'SELECT d.name AS department,\n       e.name,\n       e.salary,\n       DENSE_RANK() OVER (\n         PARTITION BY e.department_id\n         ORDER BY e.salary DESC\n       ) AS dept_rank\nFROM employees AS e\nLEFT JOIN departments AS d ON d.id = e.department_id\nORDER BY e.department_id IS NULL, e.department_id, dept_rank;',
          result: '技术部：张伟 1、王强 2、陈晨 3；产品部：李娜 1；市场部：赵敏 1、刘洋 2；财务部：孙悦 1；周杰（无部门）1',
          explain: '`DENSE_RANK` 在并列时给相同名次且不跳号。若要每组只取第一名，应把这段查询包进 CTE，在外层筛 `dept_rank = 1`。'
        },
        {
          q: '按创建时间计算每笔订单的累计实付金额（含取消订单，仅用于练习），显示订单号、金额和累计值。',
          level: 2,
          tag: '累计',
          answer: 'SELECT order_no,\n       total_amount - discount AS amount,\n       SUM(total_amount - discount) OVER (\n         ORDER BY created_at, id\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ) AS running_total\nFROM orders\nORDER BY created_at, id;',
          result: '最后一行累计 32209.00',
          explain: '`ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` 是累计求和的常用帧。加 `id` 作为次级排序键，避免同一时间戳的顺序不稳定。'
        },
        {
          q: '用 ROW_NUMBER 取每个分类中价格最高的商品（包含所有状态），显示分类名、商品名和价格。',
          level: 3,
          tag: 'Top-N',
          answer: 'WITH ranked AS (\n  SELECT c.name AS category_name, p.name, p.price,\n         ROW_NUMBER() OVER (\n           PARTITION BY p.category_id\n           ORDER BY p.price DESC, p.id\n         ) AS rn\n  FROM products AS p\n  JOIN categories AS c ON c.id = p.category_id\n)\nSELECT category_name, name, price\nFROM ranked\nWHERE rn = 1\nORDER BY category_id;',
          result: '数码 无线充电器 159；手机 星尘 X1 手机 3999；笔记本 远航 16 笔记本 7999；家居 云朵抱枕 129；灯具 夜色落地灯 699；图书 高性能 MySQL 128',
          explain: '窗口函数不能直接写在 WHERE 中，所以先 CTE 编号再外层过滤。分类“阅读”没有直接商品，因此不会出现；若要包含父分类递归，需要额外的层级查询。'
        },
        {
          q: '按月统计非取消订单的实付金额，并用 LAG 计算环比差额。',
          level: 3,
          tag: 'LAG',
          answer: "WITH monthly AS (\n  SELECT DATE_FORMAT(created_at, '%Y-%m') AS month,\n         SUM(total_amount - discount) AS revenue\n  FROM orders\n  WHERE status <> 'cancelled'\n  GROUP BY month\n)\nSELECT month, revenue,\n       LAG(revenue) OVER (ORDER BY month) AS prev_revenue,\n       revenue - LAG(revenue) OVER (ORDER BY month) AS mom_diff\nFROM monthly\nORDER BY month;",
          result: '2026-01 27230.00 / NULL；2026-02 555.00 / -26675.00；2026-03 3966.00 / 3411.00',
          explain: '先聚合到月，再开窗，避免在明细行上做 LAG。1 月没有上月，LAG 返回 NULL，环比差额也是 NULL；展示层可用 COALESCE 处理。'
        }
      ]
    },

    {
      id: 'functions',
      num: '10',
      unit: 'query',
      title: '内置函数全景',
      subtitle: '函数不需要死记，但要能在需要时想起“这一类有现成工具”。按字符串、数值、日期、空值控制、信息与加密分组，配合可运行示例建立索引式记忆。',
      level: '进阶',
      minutes: 55,
      objectives: [
        '熟练使用高频字符串与日期函数',
        '理解 CAST/CONVERT 与隐式转换的差异',
        '用 IFNULL、COALESCE、NULLIF 处理空值',
        '知道加密、UUID、JSON 函数的正确边界'
      ],
      sections: [
        {
          id: 'string-functions',
          title: '字符串函数',
          blocks: [
            { type: 'table', caption: '高频字符串函数', head: ['函数', '作用', '示例 / 结果'], rows: [
              ['`CONCAT(a,b,...)`', '拼接；任一参数为 NULL 则结果为 NULL', '`CONCAT(\'My\',\'SQL\')` → MySQL'],
              ['`CONCAT_WS(sep,a,b)`', '带分隔符拼接，忽略 NULL', '`CONCAT_WS(\'-\',\'A\',NULL,\'B\')` → A-B'],
              ['`LENGTH` / `CHAR_LENGTH`', '字节数 / 字符数', '`CHAR_LENGTH(\'你好\')` → 2'],
              ['`SUBSTRING(s,pos,len)`', '从 pos 开始取子串（1 起始）', '`SUBSTRING(\'abcdef\',2,3)` → bcd'],
              ['`LEFT` / `RIGHT`', '取左 / 右若干字符', '`LEFT(\'abcdef\',2)` → ab'],
              ['`LOCATE(sub,s)` / `INSTR(s,sub)`', '子串位置，找不到返回 0', '`LOCATE(\'SQL\',\'MySQL\')` → 3'],
              ['`REPLACE(s,from,to)`', '替换所有匹配', '`REPLACE(\'a-b\',\'-\',\'/\')` → a/b'],
              ['`TRIM` / `LTRIM` / `RTRIM`', '去首尾空格', '`TRIM(\'  x  \')` → x'],
              ['`LPAD` / `RPAD`', '左 / 右填充到指定长度', '`LPAD(\'7\',3,\'0\')` → 007'],
              ['`UPPER` / `LOWER`', '大小写转换', '`UPPER(\'sql\')` → SQL'],
              ['`SUBSTRING_INDEX(s,delim,n)`', '按分隔符取第 n 段，负号从右数', '`SUBSTRING_INDEX(\'a@b.com\',\'@\',-1)` → b.com'],
              ['`REGEXP_REPLACE(s,pat,repl)`', '正则替换', '`REGEXP_REPLACE(\'a1b2\',\'[0-9]\',\'\')` → ab'],
              ['`FORMAT(x,d)`', '数字格式化，带千分位', '`FORMAT(3999,2)` → 3,999.00']
            ]},
            { type: 'code', caption: '组合字符串函数', sql: "SELECT CONCAT_WS(' / ', c.name, p.name) AS label,\n       CHAR_LENGTH(p.name) AS chars,\n       SUBSTRING_INDEX(p.sku, '-', -1) AS sku_suffix\nFROM products AS p\nJOIN categories AS c ON c.id = p.category_id\nORDER BY p.id\nLIMIT 3;" },
            { type: 'note', tone: 'warn', title: 'LENGTH 不是字符数', text: '`LENGTH` 返回字节数。`utf8mb4` 下一个汉字通常占 3 字节，emoji 占 4 字节。要做字符级截断与长度校验，用 `CHAR_LENGTH`。' }
          ]
        },
        {
          id: 'numeric-cast',
          title: '数值函数与类型转换',
          blocks: [
            { type: 'table', caption: '数值与转换函数', head: ['函数', '作用', '注意'], rows: [
              ['`ROUND(x,d)`', '四舍五入到 d 位', '结果仍是数值，不补尾零'],
              ['`TRUNCATE(x,d)`', '截断到 d 位', '不四舍五入'],
              ['`CEIL` / `FLOOR`', '向上 / 向下取整', '负数方向要验证'],
              ['`MOD(a,b)` / `%`', '取余', '除数为 0 返回 NULL'],
              ['`ABS` / `SIGN`', '绝对值 / 符号', ''],
              ['`POW` / `SQRT`', '幂 / 平方根', '负数开方返回 NULL'],
              ['`GREATEST` / `LEAST`', '多值最大 / 最小', '任一参数 NULL 则结果 NULL'],
              ['`RAND()`', '0–1 随机数', '非加密安全；大表排序昂贵'],
              ['`CAST(expr AS type)`', '显式转换', '`SIGNED`、`UNSIGNED`、`DECIMAL`、`CHAR`、`DATE`、`DATETIME`'],
              ['`CONVERT(expr,type)`', '类型或字符集转换', '`CONVERT(expr USING utf8mb4)`']
            ]},
            { type: 'code', caption: '四舍五入、截断与显式转换', sql: "SELECT ROUND(3.789, 2) AS rounded,\n       TRUNCATE(3.789, 2) AS truncated,\n       CAST('2026-03-05' AS DATE) AS parsed_date,\n       CAST(12.96 AS SIGNED) AS rounded_int,\n       FORMAT(32859, 2) AS formatted;" },
            { type: 'p', text: '隐式转换是很多索引失效的根源：字符串列与数字比较、日期列与字符串格式不匹配，都会让 MySQL 转换列而不是常量。显式写对类型，既清晰又利于索引。' },
            { type: 'code', caption: '隐式转换导致索引失效的典型写法', sql: "-- 假设 phone 是 VARCHAR 且有索引：列被转成数字，索引可能失效\nSELECT * FROM contacts WHERE phone = 13800138000;\n\n-- 推荐：常量与列类型一致\nSELECT * FROM contacts WHERE phone = '13800138000';" },
            { type: 'note', tone: 'info', title: 'CAST 不会自动变出业务正确性', text: '`CAST(\'abc\' AS SIGNED)` 在非严格模式下可能得到 0，在严格模式下报错。转换前校验数据，不要依赖数据库“猜”。' }
          ]
        },
        {
          id: 'date-functions',
          title: '日期与时间函数',
          blocks: [
            { type: 'table', caption: '日期函数速查', head: ['函数', '作用', '示例'], rows: [
              ['`NOW()` / `CURRENT_TIMESTAMP`', '当前日期时间', '`2026-03-05 15:45:00`'],
              ['`CURDATE()` / `CURTIME()`', '当前日期 / 时间', ''],
              ['`DATE_ADD(d, INTERVAL n unit)`', '日期加', '`DATE_ADD(CURDATE(), INTERVAL 7 DAY)`'],
              ['`DATE_SUB` / `DATE_DIFF`', '日期减 / 天数差', '`DATEDIFF(a,b)` 只到天'],
              ['`TIMESTAMPDIFF(unit,a,b)`', 'b-a 的指定单位差', '`TIMESTAMPDIFF(YEAR,hired_at,NOW())`'],
              ['`DATE_FORMAT(d,fmt)`', '格式化', '`%Y-%m-%d %H:%i:%s`'],
              ['`STR_TO_DATE(s,fmt)`', '按格式解析字符串', '导入数据时常用'],
              ['`EXTRACT(unit FROM d)`', '取年/月/日等部分', '`EXTRACT(YEAR FROM d)`'],
              ['`LAST_DAY(d)`', '当月最后一天', ''],
              ['`UNIX_TIMESTAMP` / `FROM_UNIXTIME`', '与 Unix 秒互转', '注意时区'],
              ['`CONVERT_TZ(d,from,to)`', '时区转换', '需加载时区表；可用 `+08:00` 偏移'],
              ['`UTC_TIMESTAMP()`', 'UTC 当前时间', '跨时区存储优先 UTC']
            ]},
            { type: 'code', caption: '日期计算与格式化', sql: "SELECT DATE_FORMAT(created_at, '%Y-%m') AS month,\n       COUNT(*) AS orders,\n       SUM(total_amount - discount) AS revenue\nFROM orders\nWHERE created_at >= '2026-01-01'\n  AND created_at < '2026-04-01'\nGROUP BY month\nORDER BY month;\n\nSELECT DATEDIFF('2026-03-31', '2026-03-01') AS days,\n       TIMESTAMPDIFF(YEAR, '2019-03-11', '2026-03-31') AS years,\n       LAST_DAY('2026-02-05') AS month_end;" },
            { type: 'note', tone: 'tip', title: '日期范围用左闭右开', text: '`created_at >= \'2026-03-01\' AND created_at < \'2026-04-01\'` 能正确覆盖整月并走索引。`DATE_FORMAT(created_at, ...) = \'2026-03\'` 往往无法使用索引。' }
          ]
        },
        {
          id: 'null-info',
          title: '空值控制、信息与加密',
          blocks: [
            { type: 'table', caption: '条件与空值函数', head: ['函数', '作用', '典型用途'], rows: [
              ['`IF(cond,a,b)`', '二选一', '简单分支'],
              ['`IFNULL(a,b)`', 'a 为 NULL 时返回 b', '展示默认值'],
              ['`COALESCE(a,b,...)`', '返回第一个非 NULL', '多级兜底'],
              ['`NULLIF(a,b)`', 'a=b 时返回 NULL', '`x / NULLIF(y,0)` 防除零'],
              ['`CASE WHEN ...`', '多分支', '复杂条件'],
              ['`ISNULL(x)`', '是否 NULL，返回 0/1', '布尔标记']
            ]},
            { type: 'code', caption: '空值兜底与防除零', sql: "SELECT username,\n       COALESCE(city, '未知') AS city_label,\n       profile->>'$.gender' AS gender,\n       ROUND(points / NULLIF(level, 0), 2) AS points_per_level\nFROM users\nORDER BY id;" },
            { type: 'table', caption: '信息与加密函数', head: ['函数', '用途', '注意'], rows: [
              ['`VERSION()`', '服务器版本', ''],
              ['`DATABASE()`', '当前数据库', ''],
              ['`USER()` / `CURRENT_USER()`', '客户端账号 / 认证账号', '排查权限时看后者'],
              ['`LAST_INSERT_ID()`', '本会话最后自增值', '连接池中不可跨请求假设'],
              ['`ROW_COUNT()`', '上一条 DML 影响行数', ''],
              ['`UUID()`', '生成 UUID v1', '无序，做主键会打散 B+Tree'],
              ['`UUID_TO_BIN(uuid,1)`', '转 16 字节二进制并重排时间位', '更适合主键'],
              ['`SHA2(str,256)`', 'SHA-256 摘要', '不要直接用于密码存储'],
              ['`MD5`', 'MD5 摘要', '已不适合安全场景'],
              ['`RANDOM_BYTES(n)`', '加密安全随机字节', '生成盐/密钥材料'],
              ['`AES_ENCRYPT` / `AES_DECRYPT`', '对称加解密', '旧接口；密钥管理交给 KMS/应用层']
            ]},
            { type: 'code', caption: 'UUID 与摘要', sql: "SELECT UUID() AS uuid_text,\n       HEX(UUID_TO_BIN(UUID(), 1)) AS uuid_bin_hex,\n       SHA2('mysql', 256) AS sha256;" },
            { type: 'note', tone: 'danger', title: '不要在数据库里存明文密码', text: '`MD5`、`SHA2` 都不是密码哈希算法，不能替代 bcrypt/Argon2。数据库函数适合生成摘要、校验值，不适合承担完整认证安全。' }
          ]
        },
        {
          id: 'more-functions',
          title: '聚合、JSON、窗口与空间函数',
          blocks: [
            { type: 'p', text: '函数家族很大，先记住“去哪找”：聚合函数在第 6 章，窗口函数在第 9 章，JSON 在第 17 章，空间函数也在第 17 章。这里只做索引。' },
            { type: 'table', caption: '其他常用函数族', head: ['类别', '代表函数', '章节'], rows: [
              ['聚合', '`COUNT`、`SUM`、`AVG`、`GROUP_CONCAT`、`JSON_ARRAYAGG`', '第 6 章'],
              ['窗口', '`ROW_NUMBER`、`RANK`、`LAG`、`LEAD`、`NTILE`', '第 9 章'],
              ['JSON', '`JSON_EXTRACT`、`JSON_SET`、`JSON_TABLE`、`JSON_CONTAINS`', '第 17 章'],
              ['全文', '`MATCH ... AGAINST`', '第 17 章'],
              ['空间', '`ST_GeomFromText`、`ST_Distance_Sphere`', '第 17 章'],
              ['信息', '`VERSION`、`DATABASE`、`USER`、`CONNECTION_ID`', '本章']
            ]},
            { type: 'code', caption: '常用信息函数', sql: 'SELECT VERSION() AS version,\n       DATABASE() AS db,\n       CURRENT_USER() AS account,\n       CONNECTION_ID() AS connection_id;' },
            { type: 'note', tone: 'tip', title: '不要背签名，背分类', text: '遇到“取邮箱域名”能想到 `SUBSTRING_INDEX`，遇到“算年龄”能想到 `TIMESTAMPDIFF`，就已经足够。具体参数查官方文档或速查表。' }
          ]
        }
      ],
      exercises: [
        {
          q: '为商品 1–3 生成标签：`商品名（SKU）`，并把价格格式化为带千分位的两位小数。',
          level: 1,
          tag: '字符串',
          answer: "SELECT CONCAT(name, '（', sku, '）') AS label,\n       CONCAT('¥', FORMAT(price, 2)) AS price_label\nFROM products\nWHERE id <= 3\nORDER BY id;",
          result: '星尘 X1 手机（SKU-PHONE-01） | ¥3,999.00\n轻羽 A2 手机（SKU-PHONE-02） | ¥1,999.00\n远航 14 笔记本（SKU-NB-01） | ¥5,999.00',
          explain: '`CONCAT` 遇到 NULL 会整体返回 NULL；若 SKU 可能为空，用 `CONCAT_WS` 或 `COALESCE` 处理。`FORMAT` 只用于展示，不要用它做金额计算。'
        },
        {
          q: '从 users.email 中提取邮箱域名，统计每个域名的人数。',
          level: 2,
          tag: 'SUBSTRING_INDEX',
          answer: "SELECT SUBSTRING_INDEX(email, '@', -1) AS domain,\n       COUNT(*) AS users\nFROM users\nGROUP BY domain;",
          result: 'example.com | 8',
          explain: '`-1` 表示从右边取第一段，也就是最后一个 @ 后面的内容。若邮箱可能包含多个 @，要先校验格式，不能只靠字符串函数。'
        },
        {
          q: '按 2026-03-31 为基准，计算每位员工的司龄（年），显示姓名、入职日期和司龄。',
          level: 2,
          tag: '日期',
          answer: "SELECT name, hired_at,\n       TIMESTAMPDIFF(YEAR, hired_at, '2026-03-31') AS years\nFROM employees\nORDER BY id;",
          result: '张伟 7；李娜 5；王强 5；赵敏 7；陈晨 3；刘洋 3；孙悦 5；周杰 1',
          explain: '`TIMESTAMPDIFF(YEAR, start, end)` 返回两个日期之间的整年数。它按日历计算，不等同于“天数 / 365”。'
        },
        {
          q: '显示用户名、城市（为空时显示“未知”）和 JSON 标签数量。',
          level: 2,
          tag: '空值 + JSON',
          answer: "SELECT username,\n       COALESCE(city, '未知') AS city_label,\n       JSON_LENGTH(profile->'$.tags') AS tag_count\nFROM users\nORDER BY id;",
          result: 'frank 的城市显示未知；profile 为 NULL 的用户 tag_count 为 NULL',
          explain: '`COALESCE` 返回第一个非 NULL 值。`JSON_LENGTH(NULL)` 返回 NULL；若希望显示 0，可用 `COALESCE(JSON_LENGTH(...), 0)`。'
        },
        {
          q: '把字符串 `2026-03-05` 转成 DATE，并把当前时间格式化为 `YYYY年MM月DD日 HH:mm`。',
          level: 1,
          tag: '转换',
          answer: "SELECT CAST('2026-03-05' AS DATE) AS d,\n       DATE_FORMAT(NOW(), '%Y年%m月%d日 %H:%i') AS formatted;",
          explain: '`CAST` 适合标准格式的日期字符串；复杂格式先用 `STR_TO_DATE` 解析，再格式化。`%i` 是分钟，`%s` 是秒，`%H` 是 24 小时制。'
        },
        {
          q: '统计各订单状态占比（百分比，保留 1 位小数），并避免除零错误。',
          level: 3,
          tag: 'NULLIF',
          answer: "SELECT status,\n       COUNT(*) AS orders,\n       ROUND(COUNT(*) * 100.0 / NULLIF((SELECT COUNT(*) FROM orders), 0), 1) AS pct\nFROM orders\nGROUP BY status\nORDER BY pct DESC;",
          result: 'completed 33.3%；paid 25.0%；pending 16.7%；cancelled 16.7%；shipped 8.3%',
          explain: '`NULLIF(分母, 0)` 在分母为 0 时返回 NULL，避免 `Division by zero` 警告或错误。`100.0` 强制小数运算，否则整数除法会丢精度。'
        }
      ]
    }
  );
})();
