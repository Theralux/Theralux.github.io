# -*- coding: utf-8 -*-
"""把 os/subei.html（考前速背）打印成本地 PDF：A4、页脚页码、PDF 书签。"""
import io
import os
import re
import subprocess
import tempfile

import pymupdf

EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
SRC = r"E:\code\revsie\site\os\subei.html"
TMP_HTML = r"E:\code\revsie\site\os\_print_subei.html"

PRINT_CSS = """
<style media="print">
@page { size: A4; margin: 15mm 13mm 14mm; }
.prose h2 { break-before: page; page-break-before: always; }
.prose h2:first-of-type { break-before: auto; page-break-before: auto; }
.prose table { font-size: 8.6pt; }
.prose thead th, .prose tbody td { padding: 1.3mm 1.8mm; }
.callout, .exam, .formula { break-inside: avoid; }
</style>
"""
OUT = r"E:\code\revsie\os\操作系统_考前速背.pdf"

HEADS = ["一、操作系统引论", "二、进程的描述与控制", "三、处理机调度",
         "四、进程同步与死锁", "五、存储器管理", "六、虚拟存储器",
         "七、输入输出系统", "八、文件系统", "九、磁盘存储器管理",
         "十、综合题答题模板"]


def prepare_html():
    html = io.open(SRC, encoding="utf-8").read()
    html = html.replace("</head>", PRINT_CSS + "</head>", 1)
    io.open(TMP_HTML, "w", encoding="utf-8", newline="\n").write(html)
    return TMP_HTML


def print_pdf(path, profile, src):
    cmd = [EDGE, "--headless=new", "--disable-gpu", "--no-first-run",
           "--user-data-dir=%s" % profile, "--no-pdf-header-footer",
           "--virtual-time-budget=10000", "--print-to-pdf=%s" % path,
           "file:///" + src.replace("\\", "/")]
    subprocess.run(cmd, capture_output=True, check=False)


def main():
    tmp = os.path.join(tempfile.gettempdir(), "subei_raw.pdf")
    src = prepare_html()
    print_pdf(tmp, os.path.join(tempfile.gettempdir(), "subei_profile"), src)
    os.remove(src)

    doc = pymupdf.open(tmp)
    total = doc.page_count

    # 页脚页码
    for i in range(total):
        page = doc[i]
        label = "%d / %d" % (i + 1, total)
        w = pymupdf.get_text_length(label, fontname="helv", fontsize=8)
        page.insert_text(((page.rect.width - w) / 2, page.rect.height - 24),
                         label, fontname="helv", fontsize=8, color=(0.55, 0.57, 0.56))

    # PDF 书签
    outline = [[1, "考前知识点速背", 1]]
    for title in HEADS:
        for i in range(total):
            if doc[i].search_for(title):
                outline.append([2, title, i + 1])
                break
    doc.set_toc(outline)

    doc.save(OUT, garbage=4, deflate=True)
    doc.close()
    os.remove(tmp)
    print("saved", OUT, "pages:", total, "size:", os.path.getsize(OUT))


if __name__ == "__main__":
    main()
