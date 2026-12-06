## 00 复习路线与考试地图 {#roadmap}

这份教程依据《MySQL数据库实用教程（含实验）》的章节结构，结合 39 页期末复习课件整理。目标不是重抄教材，而是把“考试会怎么问”压缩成 **7 个专题 + 1 个综合案例 + 26 道自测题**。

### 三遍复习法

1. **第一遍搭框架**：默写 CH1–CH7 的标题和每章关键词。
2. **第二遍攻 SQL**：建表、增删改、查询、视图/索引、存储程序各手写一遍。
3. **第三遍做自测**：先做 26 道客观题，再手写 6 道综合 SQL；错题回到对应专题。

### 考试地图

| 模块 | 章节 | 高频内容 | 常见题型 | 权重 |
| --- | --- | --- | --- | --- |
| 数据库基础 | CH1 | DB/DBMS/DBS、数据模型、E-R 图、关系术语、E-R 转关系 | 选择、名词解释、简答 | 10%–15% |
| MySQL 语言 | CH2 | SQL 四类九动词、数据类型、变量、函数 | 选择、填空 | 10% |
| 数据定义 | CH3 | 建库建表、五类约束、ALTER、复制表 | 建表、改表、选择 | 15%–20% |
| 数据操纵 | CH4 | INSERT、REPLACE、UPDATE、DELETE、TRUNCATE | 写 SQL、改错 | 10% |
| 数据查询 | CH5 | 单表、聚合分组、连接、子查询、UNION | **大题、写查询** | **35%–45%** |
| 视图与索引 | CH6 | 视图、WITH CHECK OPTION、索引、最左前缀 | 选择、简答、写 SQL | 10%–15% |
| 编程技术 | CH7 | 存储过程、函数、触发器、事件、游标 | 程序填空、写过程 | 10%–15% |
| 安全/备份/事务 | CH8–CH10 | 用户权限、mysqldump、ACID、锁 | 选择、简答 | 5%–10% |
| PHP 开发 | CH11 | 一般了解 | 少量选择 | 了解 |

> 时间只够三小时：优先 CH5 查询、CH3 约束、CH7 存储过程；还有一天再补 CH1 的 E-R 转换和 CH6 视图/索引。

## 01 数据库基础与 E-R 图 {#ch1}

### 1.1 四个核心名词

| 名词 | 含义 | 记忆 |
| --- | --- | --- |
| 数据 Data | 事物的符号表示 | 是“符号”，不是“意思” |
| 信息 Information | 数据的语义解释 | 数据经过解释才有意义 |
| DB 数据库 | 长期存储、有组织、可共享、冗余小、独立性高的数据集合 | “仓库” |
| DBMS 数据库管理系统 | 创建、管理、维护数据库的系统软件 | DBS 的核心 |
| DBS 数据库系统 | DB + DBMS + 应用软件 + 用户 + DBA | 范围最大 |

> 课件用“DB ⊂ DBMS ⊂ DBS”帮助记忆范围；严格答题应写“DBS 由 DB、DBMS、应用软件、用户和 DBA 组成”。

**C/S 与 B/S：** C/S 是客户机/服务器；B/S 是浏览器/服务器，分为表示层、处理层、数据层，属于瘦客户端。

### 1.2 数据模型

- **概念模型**（信息模型）：面向用户和设计，工具是 **E-R 图**。
- **逻辑模型**：层次、网状、关系模型；关系模型用二维表表示。
- **物理模型**：数据在存储介质上的组织与存取方式。

数据模型三要素：**数据结构**、**数据操作**、**完整性约束**。

### 1.3 E-R 图与联系

| 图形 | 含义 |
| --- | --- |
| 矩形 | 实体 |
| 椭圆 | 属性 |
| 菱形 | 联系 |
| 无向边 | 连接并标注联系类型 |

联系类型：**1:1**、**1:n**、**m:n**。

### 1.4 关系术语与键

| 术语 | 对应 |
| --- | --- |
| 关系 | 二维表 |
| 元组 | 行/记录 |
| 属性 | 列/字段 |
| 域 | 属性的取值范围 |
| 候选码 | 能唯一标识元组的最小属性集 |
| 主键 | 从候选码中选定的一个 |
| 外键 | 本关系的非主键属性，引用另一关系的主键 |

三类完整性：

- **实体完整性**：主键唯一且非空。
- **参照完整性**：外键为空，或等于被参照关系中某个主键值。
- **用户定义完整性**：CHECK、NOT NULL、DEFAULT 等业务规则。

### 1.5 E-R 转关系模式（必考）

| 联系 | 转换规则 |
| --- | --- |
| 一个实体 | 一个关系模式 |
| 1:1 | 独立成表，或把任一端主键并入另一端 |
| 1:n | 独立成表，或把 1 端主键并入 n 端 |
| m:n | **必须独立成表**，主键为两端主键组合 |
| 多元联系 | 独立成表，主键为各实体主键组合 |
| 同码模式 | 可以合并 |

> 口诀：m:n 一定独立，1:n 通常并到 n 端；1:1 看查询需求。

### 1.6 必背简答

1. DBS 由哪些部分组成？——DB、DBMS、应用软件、用户、DBA。
2. 概念模型与逻辑模型的区别？——概念模型面向用户和设计，用 E-R 图；逻辑模型面向 DBMS，如关系模型。
3. 主键、候选码、外键的区别？——候选码是能唯一标识的最小属性集；主键是选中的一个；外键引用另一关系主键。
4. E-R 图中 1:n 和 m:n 怎么转？——1:n 可并入 n 端或独立；m:n 必须独立，主键为两端主键组合。

## 02 SQL 语言、数据类型与函数 {#ch2}

### 2.1 SQL 的四类九动词

| 类别 | 动词 | 作用 |
| --- | --- | --- |
| DDL | CREATE、ALTER、DROP | 库、表、视图、索引、存储程序等对象 |
| DML | INSERT、UPDATE、DELETE | 增、改、删记录 |
| DQL | SELECT | 查询 |
| DCL | GRANT、REVOKE | 授权、回收 |

SQL 是非过程性、面向集合的语言。关键字不区分大小写；字符串数据是否区分大小写取决于字符集/排序规则，考试通常按“关键字不区分”作答。

### 2.2 数据类型

| 类型 | 要点 |
| --- | --- |
| `TINYINT` / `SMALLINT` / `MEDIUMINT` / `INT` / `BIGINT` | 整数；`INTEGER` 同义 |
| `DECIMAL(m,d)` | 定点数，精确；`m≤65`、`d≤30`、`d≤m`；金额用它 |
| `FLOAT` / `DOUBLE` | 近似浮点，约 6/16 位有效数字，不要存金额 |
| `CHAR(n)` | 定长字符串，右侧补空格 |
| `VARCHAR(n)` | 变长字符串 |
| `TEXT` | 大文本 |
| `BINARY` / `VARBINARY` / `BLOB` | 二进制字符串/大对象 |
| `DATE` / `TIME` / `DATETIME` / `TIMESTAMP` / `YEAR` | 日期时间；TIMESTAMP 受时区和 2038 限制 |
| `ENUM` | 单选枚举，最多 65535 个成员 |
| `SET` | 多选集合，最多 64 个成员 |

选型原则：越短越好、越简单越好、尽量 `NOT NULL`；金额用 `DECIMAL`。

### 2.3 变量、常量、运算符

```sql
SET @x = 10;                 -- 用户变量：一个 @
SELECT @x + 1;

SELECT @@version;            -- 系统变量：两个 @

SELECT 2 + 3 * 4 AS result,
       'MySQL' AS name,
       TRUE AS t, FALSE AS f,
       NULL AS unknown;
```

- 字符串、日期常量用单引号；`'19800101'` 可自动转日期。
- `NULL` 既不是 0 也不是空字符串。
- `&&` 是逻辑与，`&` 是位与：

```sql
SELECT 2 && 3 AS logical_and,   -- 1
       2 & 3  AS bit_and;        -- 2
SELECT FLOOR(-3.5) AS f,         -- -4
       CEILING(-3.5) AS c;       -- -3
```

### 2.4 常用函数

| 类别 | 函数 |
| --- | --- |
| 数学 | `ABS`、`SQRT`、`RAND`、`ROUND`、`TRUNCATE`、`FLOOR`、`CEILING` |
| 字符串 | `ASCII`、`CHAR`、`LEFT`、`RIGHT`、`LENGTH`、`REPLACE`、`SUBSTRING`、`CONCAT` |
| 日期 | `CURDATE()`、`CURTIME()`、`NOW()`、`DATE_FORMAT`、`DATEDIFF` |
| 其他 | `IF`、`IFNULL`、`VERSION`、`DATABASE()` |

```sql
SELECT CONCAT('My', 'SQL') AS s,
       LEFT('database', 4) AS l,
       NOW() AS current_time,
       IF(1 > 0, 'yes', 'no') AS flag,
       IFNULL(NULL, 'default') AS fallback;
```

## 03 数据定义与完整性约束 {#ch3}

### 3.1 建库建表

```sql
CREATE DATABASE IF NOT EXISTS teaching
  DEFAULT CHARACTER SET utf8mb4;

USE teaching;

CREATE TABLE teacher (
  teacherno CHAR(6)  NOT NULL PRIMARY KEY,
  tname     CHAR(8)  NOT NULL,
  tsex      CHAR(2)  NOT NULL DEFAULT '男',
  tbirthday DATE     NOT NULL,
  title     CHAR(12) NULL,
  school    CHAR(12) NULL
);

SHOW DATABASES;
SHOW TABLES;
DESC teacher;
SHOW CREATE TABLE teacher\G
```

### 3.2 LIKE 与 AS SELECT

| 写法 | 复制结构 | 复制数据 | 索引/约束 |
| --- | --- | --- | --- |
| `CREATE TABLE s1 LIKE student;` | 是 | 否 | 通常复制列与索引；外键通常不复制 |
| `CREATE TABLE s2 AS SELECT * FROM student;` | 结果推断 | 是 | **不复制**主键、唯一、外键等 |

```sql
CREATE TABLE s1 LIKE student;
CREATE TABLE s2 AS SELECT * FROM student;
```

### 3.3 约束

| 约束/属性 | 关键字 | 完整性 | 要点 |
| --- | --- | --- | --- |
| 主键 | `PRIMARY KEY` | 实体 | 唯一且非空，每表一个 |
| 唯一 | `UNIQUE` | 实体 | 可多个；MySQL 允许多个 NULL |
| 外键 | `FOREIGN KEY` | 参照 | 引用另一表主键/唯一键，可带动作 |
| 检查 | `CHECK` | 用户定义 | 限值；MySQL 8.0.16+ 强制执行 |
| 非空 | `NOT NULL` | 用户定义 | 必须有值 |
| 默认 | `DEFAULT` | 用户定义 | 教材按常数掌握 |

**外键动作：** `RESTRICT`（默认拒绝）、`CASCADE`（级联）、`SET NULL`（置空，列必须可空）、`NO ACTION`。

```sql
CREATE TABLE score (
  studentno CHAR(6) NOT NULL,
  courseno  CHAR(4) NOT NULL,
  grade     DECIMAL(5,2) NULL,
  PRIMARY KEY (studentno, courseno),
  CONSTRAINT fk_score_student
    FOREIGN KEY (studentno) REFERENCES student(studentno)
    ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT fk_score_course
    FOREIGN KEY (courseno) REFERENCES course(courseno)
    ON DELETE RESTRICT,
  CONSTRAINT ck_score_grade
    CHECK (grade IS NULL OR grade BETWEEN 0 AND 100)
);
```

> 课件说“五种约束”，表中还列了 DEFAULT。答题时把 DEFAULT 称为“默认值属性”，不要硬说成第六类完整性约束。

### 3.4 ALTER TABLE

```sql
ALTER TABLE teacher
  ADD COLUMN tid INT NOT NULL UNIQUE AUTO_INCREMENT FIRST;

ALTER TABLE teacher1
  CHANGE COLUMN birthday age TINYINT DEFAULT 22;  -- 改名 + 改类型

ALTER TABLE teacher
  MODIFY COLUMN tname VARCHAR(20);                -- 只改定义

ALTER TABLE teacher DROP COLUMN tid;

ALTER TABLE teacher1 RENAME TO teacher2;
RENAME TABLE t2 TO t3;
```

**三种改列：** `CHANGE` 改名+改类型；`MODIFY` 不改名；`ALTER COLUMN` 通常只改默认值。

**删约束语法不同：**

```sql
ALTER TABLE teacher3 DROP PRIMARY KEY;
ALTER TABLE teacher5 DROP INDEX uk_teacher5;       -- 唯一索引
ALTER TABLE lecture2 DROP FOREIGN KEY fk_lecture2; -- 外键
ALTER TABLE score2 DROP CHECK ck_score2;           -- 检查
```

## 04 数据操纵 {#ch4}

### 4.1 INSERT

```sql
-- 省略列名：按表定义顺序给每一列赋值
INSERT INTO teacher1
VALUES ('100004','郭逸超','男','1975-07-24','教授','计算机学院');

-- 指定列：其余取默认值或 NULL
INSERT INTO teacher1 (teacherno, tname, tsex)
VALUES ('120037','杨静','女');

-- 多行
INSERT INTO teacher1 (teacherno, tname, tsex)
VALUES ('130001','张三','男'),
       ('130002','李四','女');

-- 插入查询结果
INSERT INTO teacher2
SELECT * FROM teacher;
```

> 省略列名时，VALUES 的个数必须等于表的列数；顺序与表定义不同则不能省略列名。

### 4.2 REPLACE 与 UPSERT

```sql
-- 冲突时先删除旧行再插入
REPLACE INTO teacher1
VALUES ('120037','杨静','女','1980-01-01','讲师','计算机学院');

-- 冲突时就地更新，不删除整行
INSERT INTO teacher1 (teacherno, tname, tsex)
VALUES ('120037','杨静','女')
ON DUPLICATE KEY UPDATE tname = VALUES(tname);
```

`REPLACE` 未提供的列会取默认值；部分更新优先用 `ON DUPLICATE KEY UPDATE`。

### 4.3 UPDATE、DELETE、TRUNCATE

```sql
UPDATE teacher1
SET tbirthday = '1984-03-12'
WHERE tname = '杨静';

UPDATE student SET tc = tc + 2;   -- 没有 WHERE，全表更新！

DELETE FROM teacher1 WHERE teacherno = '120037';
DELETE FROM teacher1;             -- 全表删除，保留表结构
TRUNCATE TABLE teacher1;          -- 清空全表，重置自增
```

| 语句 | 删除对象 | WHERE | 回滚 | 自增 | 速度 |
| --- | --- | --- | --- | --- | --- |
| `DELETE` | 符合条件的行 | 支持 | 事务内可 | 不重置 | 逐行 |
| `TRUNCATE` | 全表数据 | 不支持 | 不可 | 重置 | 快 |
| `DROP` | 表结构 + 数据 | 不支持 | 不可 | — | 快 |

> **最大失分点：** UPDATE/DELETE 漏写 WHERE 会作用于整张表。写完先检查 WHERE。

## 05 数据查询：SELECT 全攻略 {#ch5}

### 5.1 子句顺序与执行顺序

```sql
SELECT [ALL | DISTINCT] 列或表达式
FROM 表或视图
WHERE 行条件
GROUP BY 分组表达式
HAVING 组条件
ORDER BY 列/表达式/序号 [ASC | DESC]
LIMIT [offset,] row_count;
```

**实际执行：** `FROM → WHERE → GROUP BY → 聚合 → HAVING → SELECT → ORDER BY → LIMIT`

- WHERE 作用于行，分组前；HAVING 作用于组，分组后，可用聚合。
- `LIMIT 1,3` 从 0 开始偏移，取第 2–4 行。

### 5.2 单表查询

```sql
SELECT teacherno AS 教师编号, tname, school
FROM teacher;

SELECT DISTINCT title FROM teacher;

SELECT studentno, tc, tc + 2 AS 增加2分后的学分
FROM student
ORDER BY tc DESC
LIMIT 3;
```

- `AS` 只改结果列标题，不改表结构。
- `DISTINCT` 作用于整个 SELECT 列表。
- ORDER BY 可用列名、表达式或列序号；`ORDER BY 2 DESC` 按第 2 列降序。

### 5.3 WHERE 运算符

| 运算符 | 说明 | 示例 |
| --- | --- | --- |
| `= <> != < <= > >=` | 比较 | `grade >= 60` |
| `AND OR NOT` | 逻辑，优先级 `NOT > AND > OR` | `NOT (a OR b)` |
| `BETWEEN a AND b` | 闭区间 | `grade BETWEEN 60 AND 100` |
| `IN (…)` | 集合 | `courseno IN ('1004','4008')` |
| `LIKE` | 模糊：`%` 任意长度，`_` 单个字符 | `tname LIKE '杨%'` |
| `IS NULL` | 判空 | `grade IS NULL` |
| `REGEXP` / `RLIKE` | 正则，`|` 表示或 | `cname REGEXP '系统|工程'` |

> `= NULL` 永远不成立，必须 `IS NULL`；`NOT IN` 子查询含 NULL 时要小心。

### 5.4 聚合、分组与 HAVING

```sql
SELECT COUNT(*) AS 总人数 FROM teacher;

SELECT school AS 学院, tsex AS 性别, COUNT(*) AS 人数
FROM teacher
GROUP BY school, tsex;

SELECT courseno, MAX(grade) AS 最高分,
       MIN(grade) AS 最低分, AVG(grade) AS 平均分
FROM score
GROUP BY courseno;

SELECT studentno, AVG(grade) AS 平均分
FROM score
GROUP BY studentno
HAVING AVG(grade) > 90;
```

- 聚合函数忽略 NULL；`COUNT(*)` 数行，`COUNT(列)` 不计 NULL。
- 聚合函数不能放 WHERE，可放 HAVING、SELECT、ORDER BY。
- 分组后 SELECT 只应出现分组列或聚合函数；`ONLY_FULL_GROUP_BY` 会检查。

| 对比项 | WHERE | HAVING |
| --- | --- | --- |
| 作用对象 | 行 | 分组后的组 |
| 执行时机 | 分组前 | 分组后 |
| 聚合函数 | 不能 | 可以 |
| 列别名 | 不能（逻辑上 SELECT 尚未执行） | MySQL 可用 |
| 典型写法 | `WHERE grade >= 60` | `HAVING COUNT(*) > 5` |

### 5.5 连接查询

```sql
-- 交叉连接：行数相乘
SELECT s.sname, c.cname
FROM student AS s CROSS JOIN course AS c;

-- 内连接（推荐显式 ON）
SELECT s.studentno, s.sname, c.cname, sc.grade
FROM student AS s
JOIN score AS sc ON sc.studentno = s.studentno
JOIN course AS c ON c.courseno = sc.courseno;

-- 左外连接：保留左表全部行
SELECT t.tname, l.courseno
FROM teacher AS t
LEFT JOIN lecture AS l ON l.teacherno = t.teacherno;

-- 自连接：同表两个别名
SELECT a.studentno, a.grade
FROM score AS a
JOIN score AS b
  ON b.courseno = a.courseno
 AND b.studentno = '193002'
WHERE a.courseno = '1201'
  AND a.grade > b.grade;
```

| 连接 | 结果 |
| --- | --- |
| `CROSS JOIN` | 两表行数相乘 |
| `INNER JOIN` | 只保留匹配行 |
| `LEFT JOIN` | 左表全部 + 右表匹配，缺失补 NULL |
| `RIGHT JOIN` | 右表全部 + 左表匹配，缺失补 NULL |
| `NATURAL JOIN` | 按同名同类型列自动连接，同名列只出现一次 |

> 外连接包含 NULL 填充行，统计行数时不要漏；显式连接中连接条件放 `ON`，过滤条件放 `WHERE`。

### 5.6 子查询

```sql
-- IN：选修 1004 的学生
SELECT *
FROM student
WHERE studentno IN (
  SELECT studentno FROM score WHERE courseno = '1004'
);

-- ALL：比通信工程所有学生出生日期都早（年龄都大）
SELECT *
FROM student
WHERE sbirthday < ALL (
  SELECT a.sbirthday
  FROM student AS a
  JOIN speciality AS b ON b.specialityno = a.specialityno
  WHERE b.specialityname = '通信工程'
);

-- EXISTS：选修 4008 的学生姓名
SELECT s.sname
FROM student AS s
WHERE EXISTS (
  SELECT 1
  FROM score AS sc
  WHERE sc.studentno = s.studentno
    AND sc.courseno = '4008'
);
```

- `> ALL(…)` 等价于 `> (SELECT MAX(…))`；`> ANY(…)` 等价于 `> (SELECT MIN(…))`。
- “年龄更大”对应“出生日期更小”，所以是 `< ALL`，不是 `> ALL`。
- EXISTS 只关心子查询有没有行，通常写 `SELECT 1`；往往逐行执行。
- NOT EXISTS 适合反连接，不受 NULL 影响。

### 5.7 UNION

```sql
SELECT studentno, sname, ssex
FROM student
WHERE ssex = '女'
UNION
SELECT a.studentno, a.sname, a.ssex
FROM student AS a
JOIN speciality AS b ON b.specialityno = a.specialityno
WHERE b.specialityname = '网络工程'
ORDER BY studentno;
```

1. 各 SELECT 列数相同。
2. 列顺序对应、类型兼容。
3. ORDER BY / LIMIT 只能放最后。

UNION 去重，UNION ALL 不去重且通常更快；UNION 的语义是“或”，不是“且”。

### 5.8 查询十大易错点

1. WHERE 里不能直接用聚合函数，HAVING 才能。
2. NULL 用 `IS NULL`，不要写 `= NULL`。
3. `COUNT(*)` 与 `COUNT(列)` 可能不同；聚合忽略 NULL。
4. LIKE 的 `%` 任意长度、`_` 单个字符；字符串和日期加单引号。
5. 显式连接：连接条件放 ON，过滤条件放 WHERE；漏条件变笛卡尔积。
6. 外连接会多出 NULL 填充行，数行数不要漏。
7. 自连接必须起别名，字段用别名限定。
8. `> ALL` 是大于所有（最大值），`> ANY` 是大于任意一个（最小值）。
9. EXISTS 通常是相关子查询、逐行；IN 子查询通常先执行一次。
10. UNION 去重、UNION ALL 不去重；ORDER BY 只能放最后。

### 5.9 写查询四步法

1. 查哪几个表？先写 FROM/JOIN 和连接键。
2. 筛哪些行？写 WHERE，注意 NULL 和外连接。
3. 分不分组？需要聚合就 GROUP BY，组条件放 HAVING。
4. 怎么排序/限量？最后 ORDER BY、LIMIT。

## 06 视图与索引 {#ch6}

### 6.1 视图

```sql
CREATE OR REPLACE VIEW v_teacher_lecture AS
SELECT t.teacherno, t.tname, t.title, t.school, l.courseno
FROM teacher AS t
JOIN lecture AS l ON l.teacherno = t.teacherno
WITH CHECK OPTION;

SELECT * FROM v_teacher_lecture;

ALTER VIEW v_teacher_lecture AS
SELECT t.teacherno, t.tname, l.courseno
FROM teacher AS t
JOIN lecture AS l ON l.teacherno = t.teacherno
WHERE t.title = '教授'
WITH CHECK OPTION;

DROP VIEW IF EXISTS v_teacher_lecture;
```

- 视图是虚拟表，数据库只保存定义，数据仍在基础表。
- 优点：简化查询、提高安全性、共享、逻辑独立性。
- `WITH CHECK OPTION`：通过视图修改后的行必须仍满足视图条件；LOCAL 只查本视图，CASCADED 连同依赖视图一起查。
- 可更新视图的增删改会作用到基础表；含聚合、DISTINCT、GROUP BY、UNION 等通常不可更新。

### 6.2 索引

```sql
CREATE INDEX idx_course_courseno
  ON course (courseno(2) DESC);

CREATE INDEX idx_teacher_bd_tname
  ON teacher (tbirthday DESC, tname);

ALTER TABLE teacher
  ADD UNIQUE INDEX uk_teacher_tname (tname DESC);

SHOW INDEX FROM teacher;

DROP INDEX uk_teacher_tname ON teacher;
```

- 作用：加快查询、保证唯一性、加速 ORDER BY/GROUP BY。
- 分类：普通、唯一、主键、聚簇、全文。
- **组合索引最左前缀：** `(tbirthday, tname)` 能用于 `tbirthday` 或 `tbirthday + tname`；只查 `tname` 通常用不上。
- 前缀索引 `courseno(2)` 只索引前两个字符。
- 三种创建方式：`CREATE INDEX`、`ALTER TABLE ... ADD INDEX`、建表时 `INDEX`。
- 删除索引不影响表数据；主键是特殊的唯一索引，每表一个。
- 索引不是越多越好：占空间、增加写入成本。

## 07 MySQL 编程技术 {#ch7}

### 7.1 存储过程与 DELIMITER

```sql
DELIMITER $$

CREATE PROCEDURE p_teacher(IN v_teacherno CHAR(6))
BEGIN
  SELECT tname, school
  FROM teacher
  WHERE teacherno = v_teacherno;
END $$

DELIMITER ;

CALL p_teacher('100004');
```

| 参数模式 | 方向 | 实参要求 |
| --- | --- | --- |
| `IN` | 外部 → 过程内，过程内只读 | 常量或变量 |
| `OUT` | 过程内 → 外部，结束时回传 | 必须是变量 |
| `INOUT` | 双向 | 必须是变量 |

```sql
DELIMITER $$
CREATE PROCEDURE p_delete_teacher(
  IN v_teacherno CHAR(6),
  OUT v_msg CHAR(8)
)
BEGIN
  DELETE FROM teacher WHERE teacherno = v_teacherno;
  SET v_msg = '删除成功';
END $$
DELIMITER ;

CALL p_delete_teacher('191005', @msg);
SELECT @msg;
```

> DELIMITER 是 mysql 客户端命令，不是服务器 SQL；过程体里有分号，必须临时改结束符，结束后恢复 `DELIMITER ;`。

### 7.2 变量与流程控制

- 局部变量：`DECLARE v INT DEFAULT 0;` 必须写在 BEGIN 最开头。
- 赋值：`SET v = 4, s = 'abc';`
- 查询赋值：`SELECT sname, ssex INTO v_name, v_sex FROM student WHERE ...;` 结果必须一行，变量个数等于列数。
- 用户变量 `@x`；系统变量 `@@x`。

```sql
IF v_avg > 90 THEN
  SET v_level = '优秀';
ELSEIF v_avg > 80 THEN
  SET v_level = '良好';
ELSEIF v_avg >= 60 THEN
  SET v_level = '及格';
ELSE
  SET v_level = '不及格';
END IF;

CASE
  WHEN grade >= 90 THEN SET v = '优';
  WHEN grade >= 60 THEN SET v = '及格';
  ELSE SET v = '不及格';
END CASE;
```

**循环：**

- `WHILE ... DO ... END WHILE;` 先判断，可能 0 次。
- `REPEAT ... UNTIL ... END REPEAT;` 后判断，至少 1 次。
- `LOOP ... END LOOP label;` 无内置条件，靠 `LEAVE label` 退出；`ITERATE label` 进入下一轮。

### 7.3 游标四步曲

```sql
DELIMITER $$
CREATE PROCEDURE p_count_teacher(OUT v_rows INT)
BEGIN
  DECLARE v_no CHAR(6);
  DECLARE done BOOLEAN DEFAULT FALSE;
  DECLARE cur CURSOR FOR SELECT teacherno FROM teacher;
  DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

  SET v_rows = 0;
  OPEN cur;
  FETCH cur INTO v_no;
  WHILE NOT done DO
    SET v_rows = v_rows + 1;
    FETCH cur INTO v_no;
  END WHILE;
  CLOSE cur;
END $$
DELIMITER ;
```

1. `DECLARE ... CURSOR FOR SELECT ...`（不能带 INTO）。
2. `OPEN`。
3. `FETCH ... INTO ...`。
4. `CLOSE`。

游标结束靠 `CONTINUE HANDLER FOR NOT FOUND`；游标只能在存储过程/函数中使用。

### 7.4 存储函数 vs 存储过程

| 对比项 | 存储过程 | 存储函数 |
| --- | --- | --- |
| 调用 | `CALL p(...)` | `SELECT f(...)` |
| 返回 | 通过 OUT 参数/结果集 | 必须 `RETURNS type` + `RETURN` |
| 参数 | 可写 IN/OUT/INOUT | 只写名称和类型，不能写 IN/OUT |
| 事务 | 可控制事务 | 通常不能显式事务 |
| 适用 | 多步骤业务 | 可复用计算 |

```sql
DELIMITER $$
CREATE FUNCTION f_teacher_school(v_no CHAR(6))
RETURNS CHAR(12)
DETERMINISTIC
BEGIN
  RETURN (SELECT school FROM teacher WHERE teacherno = v_no);
END $$
DELIMITER ;

SELECT f_teacher_school('800023');
```

### 7.5 触发器

```sql
CREATE TRIGGER trg_teacher_after_update
AFTER UPDATE ON teacher
FOR EACH ROW
BEGIN
  UPDATE lecture
  SET teacherno = NEW.teacherno
  WHERE teacherno = OLD.teacherno;
END;
```

- 语法：`BEFORE|AFTER` + `INSERT|UPDATE|DELETE` + `ON 表 FOR EACH ROW`。
- 不手工调用，由表事件自动激活。
- 每表每种事件/时机最多一个，所以最多 6 个。
- INSERT 用 NEW；UPDATE 用 OLD（前）和 NEW（后）；DELETE 用 OLD。
- OLD 永远只读；BEFORE INSERT 中的 NEW 可以修改。

### 7.6 事件

```sql
SET GLOBAL EVENT_SCHEDULER = ON;

CREATE EVENT e_insert_realtime
ON SCHEDULE EVERY 3 SECOND
DO
  INSERT INTO realtimetb VALUES (CURRENT_TIMESTAMP);

ALTER EVENT e_insert_realtime DISABLE;
DROP EVENT IF EXISTS e_insert_realtime;
```

- 事件按时间周期触发，触发器按表事件触发。
- 必须先开启 `event_scheduler`。
- AT 执行一次，EVERY 周期执行；STARTS/ENDS 限定区间。
- 多语句事件体用 BEGIN ... END。

## 08 安全、备份与事务 {#ch8}

### 8.1 用户与权限

```sql
CREATE USER 'app'@'localhost' IDENTIFIED BY 'Str0ng-Pass!';

GRANT SELECT, INSERT, UPDATE, DELETE
ON teaching.* TO 'app'@'localhost';

REVOKE DELETE ON teaching.* FROM 'app'@'localhost';

SHOW GRANTS FOR 'app'@'localhost';
DROP USER 'app'@'localhost';
```

- `REVOKE ALL` 会收回全部权限，不是只收回某一种。
- 生产应用不要用 root；按库/表/列最小授权。
- `FLUSH PRIVILEGES` 只在直接改系统表后需要。

### 8.2 备份与恢复

```bash
mysqldump -u root -p --single-transaction teaching > teaching.sql
mysql -u root -p teaching < teaching.sql
```

```sql
SELECT * FROM teacher
INTO OUTFILE '/var/lib/mysql-files/teacher.csv'
FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"'
LINES TERMINATED BY '\n';
```

- `INTO OUTFILE` 受 `secure_file_priv` 限制，不能覆盖已有文件。
- `mysqldump --single-transaction` 适合 InnoDB 一致性备份；备份要实际恢复验证。
- TRUNCATE/DROP 不可回滚，操作前确认备份。

### 8.3 事务与锁

```sql
START TRANSACTION;
UPDATE account SET balance = balance - 100 WHERE id = 1;
UPDATE account SET balance = balance + 100 WHERE id = 2;
COMMIT;
-- 失败时 ROLLBACK;
```

- ACID：原子性、一致性、隔离性、持久性。
- 事务控制：START TRANSACTION、COMMIT、ROLLBACK、SAVEPOINT。
- 并发问题：脏读、不可重复读、幻读；InnoDB 默认 REPEATABLE READ。
- 锁：行锁、表锁、共享锁、排他锁；死锁时数据库回滚一个事务，应用应重试。
- DDL 会隐式提交，不能放在事务里指望回滚。

## 09 综合实战：医院病房管理系统 {#case}

课件最后给出了“医院病房管理系统”综合题，期末很可能按这个形式考。假设表如下（字段名可按题目调整）：

| 表 | 关键字段 |
| --- | --- |
| `departments` | `dept_id` 主键，`dept_name` |
| `t_beds` | `bed_no` 主键，`room_no`，`dept_id`，`status ENUM('占用','空闲')` |
| `patients` | `patient_id` 主键，`name`，`dept_id`，`bed_no`，`admission_date`，`discharge_date` |
| `doctors` | `doctor_id` 主键，`doctor_name`，`dept_id` |
| `doctor_patients` | `doctor_id`，`patient_id` |

### 任务 1：创建病床表

```sql
CREATE TABLE t_beds (
  bed_no  VARCHAR(10) NOT NULL PRIMARY KEY,
  room_no VARCHAR(10) NOT NULL,
  dept_id INT NOT NULL,
  status  ENUM('占用','空闲') NOT NULL DEFAULT '空闲'
);
```

### 任务 2：查询心内科当前空闲病床

```sql
SELECT b.bed_no, b.room_no
FROM t_beds AS b
JOIN departments AS d ON d.dept_id = b.dept_id
WHERE d.dept_name = '心内科'
  AND b.status = '空闲'
ORDER BY b.room_no, b.bed_no;
```

### 任务 3：统计某时间段某科室入院人数

```sql
SELECT COUNT(*) AS 入院人数
FROM patients AS p
JOIN departments AS d ON d.dept_id = p.dept_id
WHERE d.dept_name = '心内科'
  AND p.admission_date >= '2025-01-01'
  AND p.admission_date <  '2025-02-01';
```

### 任务 4：新病人入院（插入 + 更新病床）

```sql
START TRANSACTION;

SELECT status INTO @bed_status
FROM t_beds
WHERE bed_no = 'B101'
FOR UPDATE;

-- 应用层确认 @bed_status = '空闲'，否则 ROLLBACK

INSERT INTO patients
  (patient_id, name, dept_id, bed_no, admission_date, discharge_date)
VALUES
  (1001, '张三', 1, 'B101', '2025-01-05', NULL);

UPDATE t_beds
SET status = '占用'
WHERE bed_no = 'B101' AND status = '空闲';

COMMIT;
```

> 插入病人和更新病床必须在同一事务；更新时加 `AND status='空闲'`，防并发抢床。

### 任务 5：统计医生当前管理的病人数

```sql
SELECT d.doctor_id, d.doctor_name, COUNT(*) AS 当前病人数
FROM doctors AS d
JOIN doctor_patients AS dp ON dp.doctor_id = d.doctor_id
JOIN patients AS p ON p.patient_id = dp.patient_id
WHERE p.discharge_date IS NULL
GROUP BY d.doctor_id, d.doctor_name
ORDER BY 当前病人数 DESC;
```

> 同名医生必须按 `doctor_id` 分组；“当前”= `discharge_date IS NULL`。

### 任务 6：存储过程统计某科室某年出院人数

```sql
DELIMITER $$
CREATE PROCEDURE sp_discharge_count(
  IN  p_dept_id INT,
  IN  p_year    INT,
  OUT p_count   INT
)
BEGIN
  SELECT COUNT(*) INTO p_count
  FROM patients
  WHERE dept_id = p_dept_id
    AND discharge_date IS NOT NULL
    AND YEAR(discharge_date) = p_year;
END $$
DELIMITER ;

CALL sp_discharge_count(1, 2025, @count);
SELECT @count;
```

## 10 考前清单与自测 {#checklist}

### 10.1 草稿纸上的 6 句话

1. **查询四问：** 查哪几个表？用什么键连接？筛哪些行？分不分组？
2. **建表三件套：** 列类型 + NOT NULL/DEFAULT + PRIMARY KEY/FOREIGN KEY。
3. **操纵警句：** UPDATE/DELETE 先看 WHERE；INSERT 的列数与 VALUES 个数一致。
4. **编程骨架：** `DELIMITER $$ → CREATE PROCEDURE → BEGIN → DECLARE → 逻辑 → END $$ → DELIMITER ;`
5. **游标四步：** DECLARE CURSOR → OPEN → FETCH INTO → CLOSE，配 `CONTINUE HANDLER FOR NOT FOUND`。
6. **触发器：** BEFORE/AFTER + INSERT/UPDATE/DELETE + FOR EACH ROW；INSERT 用 NEW，DELETE 用 OLD。

### 10.2 最后检查

- 字符串、日期加单引号了吗？
- NULL 用 `IS NULL` 了吗？
- 外连接的结果行数对了吗？
- GROUP BY 的非聚合列都在分组里吗？
- UPDATE/DELETE 的 WHERE 写了吗？
- 存储过程的分号是否用 DELIMITER 处理了？
- 函数是否有 RETURNS 和 RETURN？
- 视图/索引的删除语法是否用对？

### 10.3 自测说明

下面有 **26 道客观题**（自动判分）和 **6 道 SQL 实战题**（参考答案）。建议先合上教程做客观题，再手写 SQL。

- 客观题每题 1 分，满分 26 分；答对 20 题以上算通过。
- SQL 题按“表、连接、过滤、分组、排序”五步自评。
- 做完后把错题对应到专题编号，回看相关章节。
