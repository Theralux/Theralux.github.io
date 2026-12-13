# -*- coding: utf-8 -*-
"""把第 5–9 章合成为一册 A4 PDF：封面 + 目录（带页码）+ 正文 + 页脚页码 + 书签。"""
import io
import json
import os
import re
import subprocess
import sys
import tempfile

ROOT = r"E:\code\revsie\site"
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
HTML = os.path.join(ROOT, "os", "_print_ch59.html")
TMP_PDF = os.path.join(ROOT, "os", "_tmp_ch59.pdf")
FINAL = os.path.join(ROOT, "os", "os-review-ch05-09.pdf")
TITLES = {5: "第五讲　存储器管理", 6: "第六讲　虚拟存储器", 7: "第七讲　输入输出系统",
          8: "第八讲　文件系统", 9: "第九讲　磁盘存储器管理"}


def print_pdf(profile):
    cmd = [EDGE, "--headless=new", "--disable-gpu", "--no-first-run",
           "--user-data-dir=%s" % profile, "--no-pdf-header-footer",
           "--virtual-time-budget=12000", "--print-to-pdf=%s" % TMP_PDF,
           "file:///" + HTML.replace("\\", "/")]
    subprocess.run(cmd, capture_output=True)


def find_pages():
    import pymupdf
    doc = pymupdf.open(TMP_PDF)
    pages = {}
    for num, title in TITLES.items():
        for i in range(2, doc.page_count):      # 跳过封面与目录页，避免命中目录里的标题
            if doc[i].search_for(title):
                pages[num] = i + 1
                break
    doc.close()
    return pages


def build(pages_path=None):
    cmd = [sys.executable, os.path.join(ROOT, "tools", "build_pdf59.py")]
    if pages_path:
        cmd.append(pages_path)
    subprocess.run(cmd, check=True, capture_output=True)


def stamp():
    import pymupdf
    doc = pymupdf.open(TMP_PDF)
    total = doc.page_count
    for i in range(1, total):                      # 封面不编号
        page = doc[i]
        label = "%d / %d" % (i + 1, total)
        width = pymupdf.get_text_length(label, fontname="helv", fontsize=8)
        page.insert_text(((page.rect.width - width) / 2, page.rect.height - 26),
                         label, fontname="helv", fontsize=8, color=(0.55, 0.57, 0.56))
    outline = [[1, "封面", 1], [1, "目录", 2]]
    for num, title in TITLES.items():
        pg = find_pages_in(doc, title)
        if pg:
            outline.append([1, title, pg])
    doc.set_toc(outline)
    doc.save(FINAL, garbage=4, deflate=True)
    doc.close()
    return total


def find_pages_in(doc, title):
    for i in range(doc.page_count):
        if doc[i].search_for(title):
            return i + 1
    return None


def main():
    tmp = os.path.join(tempfile.gettempdir(), "ch59_pages.json")
    build()

    print_pdf(os.path.join(tempfile.gettempdir(), "pdfpass1"))
    pages = find_pages()
    print("chapter pages:", pages)

    io.open(tmp, "w", encoding="utf-8").write(json.dumps({str(k): v for k, v in pages.items()},
                                                         ensure_ascii=False))
    build(tmp)

    print_pdf(os.path.join(tempfile.gettempdir(), "pdfpass2"))
    total = stamp()
    print("final:", FINAL, "pages:", total, "size:", os.path.getsize(FINAL))
    for f in (HTML, TMP_PDF):
        if os.path.exists(f):
            os.remove(f)


if __name__ == "__main__":
    main()
