# -*- coding: utf-8 -*-
import io, json, os, re, sys

ROOT = r"E:\code\revsie\site"
sys.path.insert(0, os.path.join(ROOT, "tools"))
import build_os

CH = [
    (5, "ch05", "第五讲　存储器管理", "动态分区分配 · 分页存储 · 地址变换"),
    (6, "ch06", "第六讲　虚拟存储器", "局部性原理 · 请求分页 · FIFO / LRU"),
    (7, "ch07", "第七讲　输入输出系统", "缓冲区的三种组织方式与计算"),
    (8, "ch08", "第八讲　文件系统", "目录结构 · FCB · 索引结点"),
    (9, "ch09", "第九讲　磁盘存储器管理", "文件物理结构 · 存储空间管理"),
]

def build(pages=None):
    pages = pages or {}
    sections, toc_rows = [], []
    for num, slug, title, sub in CH:
        md = build_os.read(slug + ".md")
        md = re.sub(r"^# .*\n", "", md, count=1)
        html, toc = build_os.render(md)
        prefix = "c%d-" % num
        html = html.replace('id="s', 'id="%ss' % prefix)
        html = re.sub(r'href="#s(\d+)"', lambda m: 'href="#%ss%s"' % (prefix, m.group(1)), html)
        html = re.sub(r'<a href="(?!https?:)[^"]*"[^>]*>(.*?)</a>', r"\1", html, flags=re.S)
        html = html.replace("<details>", "<details open>")
        sections.append(
            '<section class="chapter" id="%s">'
            '<div class="ch-head"><span class="ch-no">PART %02d</span>'
            '<h1 class="ch-title">%s</h1><p class="ch-sub">%s</p></div>%s</section>'
            % (slug, num, title, sub, html)
        )
        pg = pages.get(str(num), "")
        toc_rows.append(
            '<li class="toc-ch"><span class="toc-name">%s</span>'
            '<i class="toc-pg">%s</i>'
            '<span class="toc-sub">%s</span></li>' % (title, pg, sub)
        )
        for hid, label in toc:
            if not re.match(r"^\d", label):
                continue
            toc_rows.append('<li class="toc-sec">%s</li>' % label)

    cover = '''
<section class="cover">
  <div class="cover-mark">操作系统 · 期末复习</div>
  <h1 class="cover-title">存储器 · 虚拟存储<br>I/O · 文件 · 磁盘</h1>
  <p class="cover-sub">第 5–9 章详细讲解</p>
  <div class="cover-line"></div>
  <ul class="cover-list">
    <li><b>五</b> 存储器管理<span>动态分区分配、分页基本方法、地址变换机构</span></li>
    <li><b>六</b> 虚拟存储器<span>局部性原理、请求分页硬件、分配与回收、FIFO / LRU</span></li>
    <li><b>七</b> 输入输出系统<span>缓冲区管理（课本 242–243）</span></li>
    <li><b>八</b> 文件系统<span>文件目录及组织方式</span></li>
    <li><b>九</b> 磁盘存储器管理<span>文件的物理结构、存储空间管理</span></li>
  </ul>
  <div class="cover-foot">
    <span>依据《期末复习纲要》第 5–9 条整理</span>
    <span>河南理工大学《操作系统》</span>
  </div>
</section>

<section class="toc-page">
  <h2 class="toc-title">目　录</h2>
  <ul class="toc-list">%s</ul>
</section>
''' % ("\n".join(toc_rows))

    STYLE = '''
@page { size: A4; margin: 17mm 15mm 17mm; }
html, body { background: #fff !important; }
body { font-size: 10.5pt; }
.page { max-width: none !important; padding: 0 !important; margin: 0 !important; overflow: visible !important; }
.prose { font-size: 10.5pt; line-height: 1.78; }
/* 封面 */
.cover { height: 245mm; display: flex; flex-direction: column; justify-content: center;
  break-after: page; page-break-after: always; }
.prose .cover-mark { color: #0b6b61; font-family: var(--mono); font-size: 9pt; letter-spacing: .2em; }
.prose .cover-title { margin: 9mm 0 4mm !important; font-family: var(--serif); font-size: 27pt !important;
  font-weight: 600; line-height: 1.32; letter-spacing: -.01em; border: 0; padding: 0; }
.prose .cover-title::before { display: none; }
.prose .cover-sub { margin: 0; color: #40504a; font-size: 13pt; }
.cover-line { width: 34mm; height: 2px; margin: 8mm 0 9mm; background: #0b6b61; }
.cover-list { list-style: none; margin: 0; padding: 0; }
.cover-list li { display: flex; align-items: baseline; gap: 4mm; padding: 2.2mm 0;
  border-bottom: 1px dashed rgba(20,35,33,.18); font-size: 10.5pt; }
.cover-list b { flex: 0 0 9mm; color: #c96b27; font-family: var(--mono); font-size: 10pt; }
.cover-list span { margin-left: auto; color: #75827b; font-size: 8.8pt; }
.cover-foot { display: flex; justify-content: space-between; margin-top: 11mm;
  color: #9aa49f; font-size: 8.5pt; }
/* 目录 */
.toc-page { break-after: page; page-break-after: always; }
.prose .toc-title { margin: 0 0 4mm; padding: 0 0 3mm; border-top: 0; border-bottom: 2px solid #142321;
  font-size: 16pt; }
.prose .toc-title::before { display: none; }
.toc-list { list-style: none; margin: 0; padding: 0; }
.toc-ch { position: relative; margin-top: 2.6mm; padding-right: 12mm; font-size: 10.5pt;
  break-inside: avoid; page-break-inside: avoid; }
.toc-name { font-weight: 600; }
.toc-pg { position: absolute; right: 0; top: 0; color: #75827b; font-family: var(--mono);
  font-size: 9pt; font-style: normal; }
.toc-sub { display: none; }
.toc-sec { margin: .55mm 0 .55mm 7mm; color: #40504a; font-size: 8.8pt; line-height: 1.5; }
/* 正文 */
.chapter { break-before: page; page-break-before: always; }
.ch-head { margin-bottom: 6mm; padding-bottom: 3.5mm; border-bottom: 2px solid #142321; }
.ch-no { color: #c96b27; font-family: var(--mono); font-size: 8.5pt; letter-spacing: .16em; }
.prose .ch-title { margin: 1.5mm 0 1mm !important; padding: 0; border: 0; font-size: 20pt !important; }
.ch-sub { margin: 0; color: #75827b; font-size: 9.5pt; }
.prose h2 { margin: 7mm 0 3mm; padding-top: 1.5mm; font-size: 14.5pt; break-after: avoid; }
.prose h3 { margin: 4.5mm 0 2mm; font-size: 11.5pt; break-after: avoid; }
.prose table { font-size: 8.8pt; }
.prose thead th, .prose tbody td { padding: 1.4mm 2mm; }
.prose pre { font-size: 8.3pt; padding: 2.6mm 3mm; break-inside: avoid; }
.callout, .exam, .formula, details, .table-wrap { break-inside: avoid; }
details > summary { display: none; }
.prose h2::before, .reading-bar, .sidebar, .topbar, .site-footer, .back-top { display: none !important; }
'''

    html = """<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="UTF-8">
<title>操作系统 · 第 5–9 章详细讲解</title>
<link rel="stylesheet" href="assets/os.css">
<style>%s</style>
</head><body><main class="page prose wide">
%s
%s
</main></body></html>""" % (STYLE, cover, "\n".join(sections))

    out = os.path.join(ROOT, "os", "_print_ch59.html")
    io.open(out, "w", encoding="utf-8", newline="\n").write(html)
    return out

if __name__ == "__main__":
    pages = {}
    if len(sys.argv) > 1 and os.path.exists(sys.argv[1]):
        pages = json.load(io.open(sys.argv[1], encoding="utf-8"))
    p = build(pages)
    print("written", p, len(io.open(p, encoding="utf-8").read()), "chars")
