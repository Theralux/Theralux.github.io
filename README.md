# 期末复习站

两门课的静态复习站点，一个入口，都能离线打开。

在线访问：<https://theralux.github.io/>

| 学科 | 入口 | 内容 |
| --- | --- | --- |
| **操作系统** | <https://theralux.github.io/os/> | 九章讲义 + 108 道选择题 + 20 道慕课大题 + 21 个计算模板 |
| **MySQL** | <https://theralux.github.io/mysql/> | 22 章语法全书 + 135 道练习 + 28 道综合测验 |

## 站点结构

```text
.
├─ index.html                  # 学科入口（选择操作系统 / MySQL）
├─ assets/site.css             # 入口页样式
├─ final-review.html           # 旧链接跳转 → mysql/final-review.html
├─ non-dql.html                # 旧链接跳转 → mysql/non-dql.html
│
├─ os/                         # 操作系统 · 期末讲义
│  ├─ index.html               # 课程总览与考点地图
│  ├─ ch01.html … ch09.html    # 九章讲义（构建产物）
│  ├─ subei.html               # 考前速背（九专题 + 8 套答题模板）
│  ├─ os-review-ch05-09.pdf    # 第 5–9 章详细讲解（A4 打印版，36 页）
│  ├─ bank.html                # 选择题库（108 题，即时判分）
│  ├─ dati.html                # 大题精练（20 题，折叠解析）
│  ├─ exam.html                # 2025–2026 A 卷真题（电子版 + 逐题解析）
│  ├─ mock.html                # 模拟卷 B（同题型仿写 + 参考答案）
│  ├─ cheatsheet.html          # 计算题速查（20 张卡片）
│  ├─ _src/                    # 讲义源文件（Markdown）
│  └─ assets/
│     ├─ os.css                # 视觉系统
│     ├─ os.js                 # 侧栏、主题、进度、题库判分
│     ├─ questions.js          # 题库数据（由 xlsx 生成）
│     └─ favicon.svg
│
├─ mysql/                      # MySQL 语法全书（原站点，整体迁入）
│  ├─ index.html               # 单页应用入口
│  ├─ final-review.html        # 期末总复习
│  ├─ non-dql.html             # 非 DQL 语句专项
│  ├─ mysql-non-dql-review.pdf # PDF 版
│  └─ assets/                  # 样式、脚本、章节数据、示例库脚本
│
└─ tools/
   ├─ build_os.py              # Markdown → os/*.html
   └─ build_questions.py       # 慕课 xlsx → os/assets/questions.js
```

## 本地打开

直接双击 `index.html` 即可，无需安装、无需构建、无需联网。

需要剪贴板等完整能力时，可以在项目根目录起一个静态服务器：

```bash
python -m http.server 8000
# 浏览器打开 http://127.0.0.1:8000
```

## 重新生成 PDF

第 5–9 章那本 PDF 由一个脚本一次生成（封面 → 目录 → 正文 → 页码 → 书签）：

```bash
python tools/make_pdf59.py
```

它内部会调用 `tools/build_pdf59.py` 拼页面，再用 Edge 无头模式打印成 A4，最后用 PyMuPDF 补页码和 PDF 书签。

## 重新生成操作系统讲义

讲义正文写在 `os/_src/*.md`，用两个小脚本编译：

```bash
python tools/build_os.py          # 生成 os/*.html
python tools/build_questions.py   # 从慕课导出的 xlsx 重新生成题库
```

`build_os.py` 支持几种自定义块，写在 Markdown 里即可：

```markdown
::: key 必背结论
……（Markdown 正文）
:::

::: exam 2024 级 · 单选
题干、答案与思路
:::
```

可用类型：`tip`（通俗理解）、`key`（必背结论）、`warn`（易错）、`note`（补充）、`exam`（真题）、`formula`（公式）、`steps`（步骤）、`da`（大题卡片，折叠解析）。

大题卡片写法：`::: da 01 · 用户态与内核态 · 10 分`，块内可用任意 Markdown（含表格、公式、嵌套 callout）。

## 操作系统讲义的依据

- 《操作系统》期末复习纲要（九个专题、题型与分值）；
- 河南理工大学《操作系统》慕课各章单元测验（第一、二、三、四、六、七章，共 108 题）；
- 慕课七次单元作业的 20 道大题（2026-12-11 截图整理），按教材口径重新演算；
- 2025–2026 学年第一学期《操作系统》A 卷（闭卷，占 60%）原卷；
- 模拟卷 B 按 A 卷题型与《期末复习纲要》九个专题仿写。
- 课程课件（引论、进程、调度、同步与死锁、基本存储、虚拟存储、设备管理、文件系统）；
- 汤小丹等《计算机操作系统（慕课版）》作为概念与公式的核对依据。

题库答案取自慕课导出的参考答案，个别判断题的口径可能与教材略有出入，以任课教师课件为准。

## 部署

GitHub Pages 的发布分支是 `gh-pages`，源码与文档在 `main`。更新页面时把静态文件同步到 `gh-pages` 即可。

## 说明

- 两套站点的学习进度、题库作答记录都只保存在浏览器的 `localStorage` 中，不上传任何数据。
- 内容仅供个人复习，请勿用于商业用途或二次分发。
