# -*- coding: utf-8 -*-
"""把 os/_src/*.md 编译成静态站点 os/*.html"""
import json
import os
import re
import sys

import markdown

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OS_DIR = os.path.join(ROOT, "os")
SRC = os.path.join(OS_DIR, "_src")

CHAPTERS = [
    (1, "ch01", "操作系统引论", "多道批处理、分时、实时；四大特征；双态与系统调用"),
    (2, "ch02", "进程的描述与控制", "前趋图、状态转换、PCB、线程与进程通信、信号量"),
    (3, "ch03", "处理机调度", "三级调度、FCFS / SJF / HRRN / RR / 多级反馈队列与指标计算"),
    (4, "ch04", "进程同步与死锁", "临界区准则、PV 操作、经典同步问题、银行家算法"),
    (5, "ch05", "存储器管理", "动态分区、分页、分段、段页式与地址变换"),
    (6, "ch06", "虚拟存储器", "局部性原理、请求分页、FIFO / LRU、抖动与工作集"),
    (7, "ch07", "输入输出系统", "I/O 控制方式、单双缓冲、SPOOLing、磁盘调度"),
    (8, "ch08", "文件系统", "逻辑/物理结构、FCB 与 inode、目录、文件共享"),
    (9, "ch09", "磁盘存储器管理", "磁盘地址、位示图、成组链接、索引文件容量计算"),
]

TOOLS = [
    ("subei", "背", "考前速背"),
    ("bank", "Q", "真题题库"),
    ("dati", "✎", "大题精练"),
    ("exam", "卷", "A 卷真题"),
    ("mock", "✍", "模拟卷 B"),
    ("cheatsheet", "∑", "计算速查"),
]

MD = markdown.Markdown(extensions=[
    "tables", "fenced_code", "md_in_html", "sane_lists", "def_list", "attr_list",
], output_format="html5")

CALLOUT_TITLES = {"tip": "通俗理解", "key": "必背结论", "warn": "易错", "note": "补充"}


INNER_MD = markdown.Markdown(extensions=[
    "tables", "fenced_code", "md_in_html", "sane_lists", "def_list", "attr_list",
], output_format="html5")


CH_MAP = {slug: (num, title) for num, slug, title, _ in CHAPTERS}


def render_da(arg, body_lines):
    """大题块：先单独把内部 Markdown 渲染好，再塞进 <details>，
    因为 <details> 会被当成原始 HTML 块整体跳过，markdown="1" 不会生效。

    参数格式：题号 · 标题 · 分值 [· 章节 slug（逗号分隔）[· 考点短语]]
    """
    parts = [x.strip() for x in arg.split("\u00b7")]
    no = parts[0] if len(parts) > 0 else ""
    title = parts[1] if len(parts) > 1 else ""
    meta = parts[2] if len(parts) > 2 else ""
    chaps = [c.strip() for c in parts[3].split(",") if c.strip()] if len(parts) > 3 else []
    kp = parts[4] if len(parts) > 4 else ""

    tag = ""
    kp_html = ""
    valid = [c for c in chaps if c in CH_MAP]
    if valid:
        nums = [CH_MAP[c][0] for c in valid]
        label = "第 " + "、".join(str(n) for n in nums) + " 章"
        tag = '<span class="dati-tag">%s</span>' % label
        names = "、".join(CH_MAP[c][1] for c in valid)
        links = "、".join('<a href="%s.html">%s</a>' % (c, CH_MAP[c][1]) for c in valid)
        kp_html = ('<div class="dati-kp"><b>考点</b>'
                   '<span>%s · %s%s</span>'
                   '<span class="dati-kp-go">%s →</span></div>' % (
                       label, names, ("　" + kp) if kp else "", links))

    INNER_MD.reset()
    inner = INNER_MD.convert(preprocess("\n".join(body_lines)))
    return ('<details class="dati">'
            '<summary><span class="dati-no">%s</span>'
            '<span class="dati-title">%s</span>%s'
            '<span class="dati-meta">%s</span></summary>'
            '<div class="dati-body">%s%s</div></details>' % (no, title, tag, meta, kp_html, inner))


def preprocess(text):
    """:::tip 标题 / :::key ... → 带样式的 div，内部仍按 Markdown 解析"""
    lines = text.split("\n")
    out = []
    stack = []  # 每项是要补上的闭合标签
    i = 0
    while i < len(lines):
        line = lines[i]
        stripped = line.strip()
        m = re.match(r"^:::\s*(\w+)\s*(.*)$", stripped)
        if m:
            kind, arg = m.group(1), m.group(2).strip()
            if kind == "da":
                depth, body = 1, []
                i += 1
                while i < len(lines):
                    t = lines[i].strip()
                    if re.match(r"^:::\s*\w", t):
                        depth += 1
                    elif t == ":::":
                        depth -= 1
                        if depth == 0:
                            break
                    body.append(lines[i])
                    i += 1
                out.append(render_da(arg, body))
                i += 1
                continue
            if kind == "exam":
                title = arg or "真题"
                out.append('<div class="exam" markdown="1">')
                out.append('<div class="exam-head"><span class="exam-badge">真题</span>'
                           '<span class="exam-title">%s</span></div>' % title)
                out.append('<div class="exam-body" markdown="1">')
                stack.append("</div></div>")
                i += 1
                continue
            if kind == "demo":
                out.append('<div class="exam demo" markdown="1">')
                out.append('<div class="exam-head"><span class="exam-badge">例题</span>'
                           '<span class="exam-title">%s</span></div>' % (arg or "例题"))
                out.append('<div class="exam-body" markdown="1">')
                stack.append("</div></div>")
                i += 1
                continue
            if kind == "formula":
                out.append('<div class="formula" markdown="1">')
                stack.append("</div>")
                i += 1
                continue
            if kind == "steps":
                out.append('<ol class="steps" markdown="1">')
                stack.append("</ol>")
                i += 1
                continue
            css = "callout callout-" + kind
            title = arg or CALLOUT_TITLES.get(kind, "")
            out.append('<div class="%s" markdown="1">' % css)
            if title:
                out.append('<span class="callout-title">%s</span>' % title)
                out.append("")
            stack.append("</div>")
            i += 1
            continue
        if stripped == ":::" and stack:
            out.append(stack.pop())
            i += 1
            continue
        out.append(line)
        i += 1
    while stack:
        out.append(stack.pop())
    return "\n".join(out)


def slug_heads(html):
    """给 h2 编号 + 生成目录"""
    toc = []
    counter = [0]

    def repl(m):
        counter[0] += 1
        hid = "s%d" % counter[0]
        inner = m.group(1)
        label = re.sub(r"<[^>]+>", "", inner).strip()
        toc.append((hid, label))
        return '<h2 id="%s">%s</h2>' % (hid, inner)

    html = re.sub(r"<h2>(.*?)</h2>", repl, html, flags=re.S)
    html = html.replace("<table>", '<div class="table-wrap"><table>').replace("</table>", "</table></div>")
    return html, toc


def render(md_text):
    MD.reset()
    src = preprocess(md_text)
    html = MD.convert(src)
    return slug_heads(html)


def sidebar(active, toc):
    rows = ['<div class="nav-label">复习路线</div>']
    rows.append('<a class="nav-link%s" href="index.html"><span class="nav-num">00</span><span>课程总览</span></a>'
                % (" is-active" if active == "index" else ""))
    for num, slug, title, _ in CHAPTERS:
        cls = " is-active" if active == slug else ""
        rows.append('<a class="nav-link%s" href="%s.html"><span class="nav-num">%02d</span><span>%s</span></a>'
                    % (cls, slug, num, title))
    rows.append('<div class="nav-label">工具</div>')
    for idx, (slug, mark, title) in enumerate(TOOLS):
        cls = " is-active" if active == slug else ""
        tags = {"bank": "108", "dati": "20"}
        extra = '<span class="nav-tag">%s</span>' % tags[slug] if slug in tags else ""
        rows.append('<a class="nav-link%s" href="%s.html"><span class="nav-num">%s</span><span>%s</span>%s</a>'
                    % (cls, slug, mark, title, extra))
    if toc:
        rows.append('<div class="nav-label">本章目录</div>')
        for hid, label in toc:
            rows.append('<a class="nav-link toc-link" data-target="%s" href="#%s"><span class="nav-num">·</span>'
                        '<span>%s</span></a>' % (hid, hid, label))
    return "\n      ".join(rows)


SHELL = """<!DOCTYPE html>
<html lang="zh-CN" data-theme="light">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#0f201d">
<script>
(function(){{try{{var s=localStorage.getItem('os-book-theme');var t=s==='dark'||s==='light'?s:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.setAttribute('data-theme',t);}}catch(e){{}}}})();
</script>
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/os.css">
</head>
<body data-page="{active}">
<div class="reading-bar"><span id="readbar"></span></div>

<aside class="sidebar" id="sidebar">
  <div class="side-head">
    <a class="brand" href="index.html">
      <span class="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" fill="none">
          <rect x="7" y="9" width="26" height="18" rx="3" stroke="currentColor" stroke-width="1.7"/>
          <path d="M14 32h12M20 27v5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
          <path d="M11.5 14h6M11.5 18h10M11.5 22h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          <circle cx="27" cy="16" r="2.6" stroke="currentColor" stroke-width="1.5"/>
        </svg>
      </span>
      <span class="brand-text"><strong>操作系统 · 期末讲义</strong><small>OS FINAL REVIEW</small></span>
    </a>
    <button class="side-close" id="side-close" aria-label="关闭目录">✕</button>
  </div>
  <nav class="side-nav">
      {nav}
  </nav>
  <div class="side-foot">
    <div class="mini-progress"><div class="mini-bar"><i id="minibar"></i></div><span id="minipct">0%</span></div>
    <a class="side-link" href="../index.html">返回学科入口 <span>OPEN ↗</span></a>
    <a class="side-link" href="../mysql/index.html">MySQL 复习 <span>OPEN ↗</span></a>
  </div>
</aside>
<div class="scrim" id="scrim" hidden></div>

<div class="main" id="top">
  <header class="topbar">
    <div class="top-left">
      <button class="menu-btn" id="menu-btn" aria-label="打开目录" aria-expanded="false">
        <svg viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      </button>
      <div class="crumbs">操作系统 · 期末讲义 <span>/</span> <strong class="crumb-tail">{crumb}</strong></div>
    </div>
    <div class="top-actions">
      <a class="top-link" href="bank.html">
        <svg viewBox="0 0 24 24" fill="none"><path d="M5 4h14v16H5z" stroke="currentColor" stroke-width="1.7"/><path d="M8 8h8M8 12h6M8 16h4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
        <span>真题题库</span>
      </a>
      <button class="icon-btn" id="print-btn" aria-label="打印或导出 PDF">
        <svg viewBox="0 0 24 24" fill="none"><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><rect x="6" y="14" width="12" height="7" rx="1" stroke="currentColor" stroke-width="1.7"/></svg>
      </button>
      <button class="icon-btn" id="theme-btn" aria-label="切换深色模式">
        <svg viewBox="0 0 24 24" fill="none"><path d="M20 14.5A8 8 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>
      </button>
    </div>
  </header>

  <main class="page prose{wide}">
{content}
  </main>

  <footer class="site-footer">
    <div><strong>操作系统 · 期末讲义</strong>　依河南理工大学《操作系统》慕课与汤小丹《计算机操作系统》整理。</div>
    <div class="footer-links">
      <a href="index.html">课程总览</a>
      <a href="bank.html">真题题库</a>
      <a href="cheatsheet.html">计算速查</a>
      <a href="../index.html">学科入口</a>
    </div>
  </footer>
</div>

<button class="back-top" id="back-top" aria-label="回到顶部">
  <svg viewBox="0 0 24 24" fill="none"><path d="M12 19V5M6 11l6-6 6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
</button>

{extra}
<script src="assets/os.js"></script>
</body>
</html>
"""


def write_page(path, title, desc, active, content, toc=None, extra="", wide=""):
    html = SHELL.format(
        title=title, desc=desc, active=active, crumb=title.split(" · ")[0],
        nav=sidebar(active, toc), content=content, extra=extra, wide=wide,
    )
    with open(path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(html)
    return path


def read(name):
    with open(os.path.join(SRC, name), encoding="utf-8") as fh:
        return fh.read()


def main():
    built = []

    # 首页
    body, toc = render(read("index.md"))
    built.append(write_page(
        os.path.join(OS_DIR, "index.html"),
        "操作系统 · 期末讲义 — 九章考点串讲",
        "覆盖操作系统期末全部考点：九章通俗讲义、108 道慕课真题、计算题模板与速查。",
        "index", body, toc=None, wide=" wide",
    ))

    # 章节
    for num, slug, title, sub in CHAPTERS:
        body, toc = render(read(slug + ".md"))
        prev_link = next_link = ""
        i = [c[1] for c in CHAPTERS].index(slug)
        if i > 0:
            p = CHAPTERS[i - 1]
            prev_link = ('<a class="prev" href="%s.html"><span class="cn-label">← 上一章</span>'
                         '<span class="cn-title">%02d %s</span></a>' % (p[1], p[0], p[2]))
        else:
            prev_link = ('<a class="prev" href="index.html"><span class="cn-label">← 返回</span>'
                         '<span class="cn-title">课程总览</span></a>')
        if i < len(CHAPTERS) - 1:
            n = CHAPTERS[i + 1]
            next_link = ('<a class="next" href="%s.html"><span class="cn-label">下一章 →</span>'
                         '<span class="cn-title">%02d %s</span></a>' % (n[1], n[0], n[2]))
        else:
            next_link = ('<a class="next" href="bank.html"><span class="cn-label">下一步 →</span>'
                         '<span class="cn-title">去刷真题</span></a>')
        body += '\n<nav class="chapter-nav">%s%s</nav>\n' % (prev_link, next_link)
        qcount = {"ch01": 22, "ch02": 29, "ch03": 16, "ch04": 17, "ch06": 8, "ch08": 16}.get(slug, 0)
        kicker = "Chapter %02d　·　%s" % (num, ("%d 道真题" % qcount) if qcount else "计算题专题")
        body = '<div class="ch-head"><span class="kicker">%s</span></div>\n' % kicker + body
        built.append(write_page(
            os.path.join(OS_DIR, slug + ".html"),
            "%02d %s · 操作系统期末讲义" % (num, title),
            sub, slug, body, toc=toc,
        ))

    # 考前速背
    body, toc = render(read("subei.md"))
    built.append(write_page(
        os.path.join(OS_DIR, "subei.html"),
        "考前速背 · 操作系统期末讲义",
        "严格按期末复习纲要九个专题整理的速背表，附八套综合题答题模板。",
        "subei", body, toc=toc, wide=" wide",
    ))

    # 题库
    body, toc = render(read("bank.md"))
    built.append(write_page(
        os.path.join(OS_DIR, "bank.html"),
        "真题题库 · 操作系统期末讲义",
        "108 道慕课单元测验真题，按章节与题型筛选，即时判分并给出解析。",
        "bank", body, toc=None,
        extra='<script src="assets/questions.js"></script>',
    ))

    # 大题精练
    body, toc = render(read("dati.md"))
    built.append(write_page(
        os.path.join(OS_DIR, "dati.html"),
        "大题精练 · 操作系统期末讲义",
        "慕课七次作业的 20 道大题，先做后看解析，覆盖引论、进程、调度、同步死锁、存储、虚拟存储与文件系统。",
        "dati", body, toc=None, wide=" wide",
    ))

    # A 卷真题
    body, toc = render(read("exam.md"))
    built.append(write_page(
        os.path.join(OS_DIR, "exam.html"),
        "真题：2025-2026 A 卷 · 操作系统期末讲义",
        "河南理工大学 2025-2026 学年第一学期《操作系统》A 卷电子版与逐题解析。",
        "exam", body, toc=None, wide=" wide",
    ))

    # 模拟卷
    body, toc = render(read("mock.md"))
    built.append(write_page(
        os.path.join(OS_DIR, "mock.html"),
        "模拟卷 B · 操作系统期末讲义",
        "按 A 卷题型仿写的模拟卷：判断改错 2 题 + 设计型综合题 3 题，附计算小问与参考答案。",
        "mock", body, toc=None, wide=" wide",
    ))

    # 速查
    body, toc = render(read("cheatsheet.md"))
    built.append(write_page(
        os.path.join(OS_DIR, "cheatsheet.html"),
        "计算题速查 · 操作系统期末讲义",
        "调度、地址变换、页面置换、磁盘调度、缓冲区、索引文件容量的计算模板。",
        "cheatsheet", body, toc=None, wide=" wide",
    ))

    for p in built:
        print("built", os.path.relpath(p, ROOT))


if __name__ == "__main__":
    main()
