# MySQL 语法全书

一份可直接离线打开的 MySQL 8.0 语法复习网站：**教程 + 习题 + 综合测验 + 语法索引 + 速查表**。

在线访问：<https://theralux.github.io/>

期末总复习（基于教材目录与复习课件）：<https://theralux.github.io/final-review.html>

非 DQL 语句专项（DDL/DML/TCL/DCL/存储程序）：<https://theralux.github.io/non-dql.html>

PDF 版：<https://theralux.github.io/mysql-non-dql-review.pdf>

共 22 章、135 道配套练习、28 道综合测验题，所有示例共用一套电商示例库 `shop_db`。

## 打开方式

直接双击 `index.html` 即可（无需安装、无需构建、无需联网）。

如果希望使用完整剪贴板能力，或浏览器对 `file://` 有限制，可以在项目目录启动一个静态服务器：

```bash
python -m http.server 8000
# 浏览器打开 http://127.0.0.1:8000
```

本项目的 GitHub Pages 部署分支是 `gh-pages`，源码与文档在 `main` 分支；更新页面时把 `index.html`、`assets/` 等静态文件同步到 `gh-pages` 即可。

## 功能

- **22 章系统教程**：从数据类型、单表查询到 JOIN、窗口函数、索引、事务、权限、JSON、运维与优化。
- **135 道练习题**：每题带提示、参考答案、解析与关键结果；先写再展开。
- **28 道综合测验**：即时判分、逐题解析、最佳成绩保存在本地。
- **全文搜索**：按 `/` 或 `Ctrl/Cmd + K` 搜索语法、函数与题目。
- **语法索引**：138 条 MySQL 语句，按数据定义、查询、修改、事务、权限、存储程序、运维、复制分类筛选。
- **速查表**：执行顺序、JOIN、NULL、窗口、类型、索引、事务、权限、JSON、日期函数，可打印。
- **学习进度**：按章节标记完成，保存在浏览器本地存储中。
- **深色模式、响应式布局**：手机、平板与桌面均可阅读。

## 练习与示例数据库

示例库脚本在 [`assets/shop-schema.sql`](assets/shop-schema.sql)。它会先删除同名数据库再重建，请勿在生产环境执行。

```bash
mysql -u root -p < assets/shop-schema.sql
```

脚本适用于 MySQL 8.0.16+（`CHECK` 约束从 8.0.16 起强制执行）与 MySQL 8.4。使用前请确认：

- 账号有 `CREATE DATABASE` 权限；
- 本机没有同名 `shop_db` 需要保留；
- 客户端字符集为 `utf8mb4`。

示例数据固定在 2025-09 至 2026-03，查询使用固定日期，便于复现结果。

## 目录结构

```text
.
├─ index.html                  # 单页入口
├─ assets/
│  ├─ css/style.css            # 视觉系统与响应式
│  ├─ img/er.svg               # shop_db ER 图
│  ├─ js/
│  │  ├─ app.js                # 路由、搜索、进度、测验、渲染
│  │  ├─ highlight.js          # 离线 SQL 语法高亮
│  │  └─ data/
│  │     ├─ 01-foundation.js   # 01–02
│  │     ├─ 02-basics.js       # 03–06
│  │     ├─ 03-query.js        # 07–10
│  │     ├─ 04-mutation.js     # 11–14
│  │     ├─ 05-advanced.js     # 15–18
│  │     ├─ 06-practice.js     # 19–22
│  │     ├─ 90-exam.js         # 综合测验
│  │     └─ 91-reference.js    # 语法索引与速查表
│  └─ shop-schema.sql          # 示例库建库与种子数据
├─ preview.png                 # 首页预览截图
└─ README.md
```

## 章节

| 单元 | 章节 |
| --- | --- |
| 准备篇 | 01 学习地图与 MySQL 8.0 环境；02 示例数据库 shop_db |
| 基础篇 | 03 数据类型、列属性与约束；04 库与表 DDL；05 SELECT 基础；06 聚合、分组与 HAVING |
| 查询篇 | 07 JOIN；08 子查询与 CTE；09 集合运算与窗口函数；10 内置函数 |
| 变更与对象篇 | 11 数据修改；12 索引与执行计划；13 视图、临时表与物化汇总；14 存储程序 |
| 进阶篇 | 15 事务与锁；16 用户、角色与权限；17 JSON、全文检索与 GIS；18 管理与运维 |
| 实战篇 | 19 性能优化；20 分区、字符集与 SQL_MODE；21 高级语法与诊断；22 总复习与综合挑战 |

## 版本说明

内容以 **MySQL 8.0 LTS** 为主，标注了 8.4 的关键变化；少数 8.0.19+/8.0.31+ 才支持的语法（如 `TABLE`、`VALUES`、`INTERSECT`、`EXCEPT`、行别名 UPSERT）在文中已注明。企业版特性、NDB Cluster、组复制完整配置等偏 DBA 的内容只做索引与概念说明，不替代官方文档。

## 说明

- 参考答案通常只展示一种写法，SQL 往往有多种解法。
- 题目基于示例数据；若你修改过示例库，预期结果可能变化。
- 学习进度、最佳成绩只保存在当前浏览器的 `localStorage` 中，不上传任何数据。
