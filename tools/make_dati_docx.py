# -*- coding: utf-8 -*-
"""把 os/_src/dati.md 里的 20 道慕课大题导出为两份 Word：
   一份只有题目（练习用），一份带解析（复习用）。"""
import io
import os
import re

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

SRC = r"E:\code\revsie\site\os\_src\dati.md"
OUT_DIR = r"E:\code\revsie\os\mooc题目\大题"

CH = {
    "ch01": (1, "操作系统引论"), "ch02": (2, "进程的描述与控制"), "ch03": (3, "处理机调度"),
    "ch04": (4, "进程同步与死锁"), "ch05": (5, "存储器管理"), "ch06": (6, "虚拟存储器"),
    "ch07": (7, "输入输出系统"), "ch08": (8, "文件系统"), "ch09": (9, "磁盘存储器管理"),
}

INK = RGBColor(0x14, 0x23, 0x21)
TEAL = RGBColor(0x0B, 0x6B, 0x61)
AMBER = RGBColor(0xC9, 0x6B, 0x27)
GREY = RGBColor(0x75, 0x82, 0x7B)
LIGHT = RGBColor(0x8B, 0x97, 0x8F)

ANSWER_MARKERS = ("**解析", "**判断", "**解**", "**按模板")


# ---------------------------------------------------------------- 解析 markdown
def parse_cards(text):
    cards, i = [], 0
    lines = text.split("\n")
    while i < len(lines):
        m = re.match(r"^:::\s*da\s+(.*)$", lines[i].strip())
        if not m:
            i += 1
            continue
        parts = [x.strip() for x in m.group(1).split("·")]
        no = parts[0]
        title = parts[1] if len(parts) > 1 else ""
        score = parts[2] if len(parts) > 2 else ""
        chap = parts[3] if len(parts) > 3 else ""
        topic = parts[4] if len(parts) > 4 else ""
        body, depth = [], 1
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
        i += 1
        # 题目 / 解析 切分
        cut = len(body)
        for k, line in enumerate(body):
            if line.strip().startswith(ANSWER_MARKERS):
                cut = k
                break
        cards.append({
            "no": no, "title": title, "score": score,
            "chap": chap, "topic": topic,
            "stem": "\n".join(body[:cut]).strip(),
            "answer": "\n".join(body[cut:]).strip(),
        })
    return cards


# ---------------------------------------------------------------- 排版工具
def setup(doc):
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Cm(21.0), Cm(29.7)
    sec.top_margin = sec.bottom_margin = Cm(2.2)
    sec.left_margin = sec.right_margin = Cm(2.2)

    normal = doc.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal.font.size = Pt(10.5)
    normal.element.rPr.rFonts.set(qn("w:eastAsia"), "宋体")
    normal.paragraph_format.line_spacing = 1.45
    normal.paragraph_format.space_after = Pt(4)

    for name, size, color in (("Heading 1", 15, TEAL), ("Heading 2", 12, INK)):
        st = doc.styles[name]
        st.font.name = "Times New Roman"
        st.font.size = Pt(size)
        st.font.bold = True
        st.font.color.rgb = color
        st.element.rPr.rFonts.set(qn("w:eastAsia"), "黑体")
        st.paragraph_format.space_before = Pt(14 if name == "Heading 1" else 10)
        st.paragraph_format.space_after = Pt(6)


def footer_page_number(doc, label):
    p = doc.sections[0].footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(label + "　·　第 ")
    run.font.size = Pt(8)
    run.font.color.rgb = LIGHT
    fld = OxmlElement("w:fldSimple")
    fld.set(qn("w:instr"), "PAGE")
    p._p.append(fld)
    run2 = p.add_run(" 页")
    run2.font.size = Pt(8)
    run2.font.color.rgb = LIGHT
    for r in p.runs:
        r.font.name = "Times New Roman"
        r._element.rPr.rFonts.set(qn("w:eastAsia"), "宋体")


def shade(par, fill):
    pPr = par._p.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:fill"), fill)
    pPr.append(shd)


def left_bar(par, color="0B6B61"):
    pPr = par._p.get_or_add_pPr()
    borders = OxmlElement("w:pBdr")
    left = OxmlElement("w:left")
    left.set(qn("w:val"), "single")
    left.set(qn("w:sz"), "18")
    left.set(qn("w:space"), "6")
    left.set(qn("w:color"), color)
    borders.append(left)
    pPr.append(borders)


def run_cn(run, size=None, bold=None, color=None, mono=False):
    run.font.name = "Consolas" if mono else "Times New Roman"
    run._element.rPr.rFonts.set(qn("w:eastAsia"), "Consolas" if mono else "宋体")
    if size:
        run.font.size = Pt(size)
    if bold is not None:
        run.bold = bold
    if color:
        run.font.color.rgb = color


def add_rich(par, text, size=10.5, color=INK, bold=False):
    """处理 **粗体** 与 `code`"""
    for token in re.split(r"(\*\*[^*]+\*\*|`[^`]+`)", text):
        if not token:
            continue
        if token.startswith("**") and token.endswith("**"):
            r = par.add_run(token[2:-2])
            run_cn(r, size=size, bold=True, color=color)
        elif token.startswith("`") and token.endswith("`"):
            r = par.add_run(token[1:-1])
            run_cn(r, size=size - 0.5, color=AMBER, mono=True)
        else:
            r = par.add_run(token)
            run_cn(r, size=size, bold=bold, color=color)


# ---------------------------------------------------------------- 正文渲染
def render_block(doc, lines, in_answer=False):
    i = 0
    while i < len(lines):
        raw = lines[i]
        line = raw.strip()

        # 原始 HTML 标签直接跳过，内联标签剥掉，避免漏成源码
        if re.match(r"^</?(table|thead|tbody|tr|td|th|div|p|br)\b", line):
            i += 1
            continue
        line = re.sub(r"</?(b|strong|i|em|span|br)\s*/?>", "", line).strip()
        if not line:
            i += 1
            continue

        # 嵌套提示框
        m = re.match(r"^:::\s*(\w+)\s*(.*)$", line)
        if m:
            kind, title = m.group(1), m.group(2)
            body = []
            depth = 1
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
            fill = {"warn": "FBEDEA", "tip": "E9F3F0", "key": "E9F3F0",
                    "note": "FBF1E4"}.get(kind, "F4F1EA")
            bar = "B03A30" if kind == "warn" else "0B6B61"
            head = doc.add_paragraph()
            head.paragraph_format.space_before = Pt(6)
            head.paragraph_format.space_after = Pt(0)
            head.paragraph_format.left_indent = Cm(0.2)
            shade(head, fill)
            left_bar(head, bar)
            r = head.add_run(("⚠ " if kind == "warn" else "◆ ") + (title or ""))
            run_cn(r, size=9.5, bold=True, color=RGBColor(0xB0, 0x3A, 0x30) if kind == "warn" else TEAL)
            render_block(doc, body, in_answer)
            i += 1
            continue

        # 代码块
        if line.startswith("```"):
            code = []
            i += 1
            while i < len(lines) and not lines[i].strip().startswith("```"):
                code.append(lines[i])
                i += 1
            i += 1
            for cl in code:
                p = doc.add_paragraph()
                p.paragraph_format.space_after = Pt(0)
                p.paragraph_format.left_indent = Cm(0.4)
                shade(p, "F2F4F3")
                r = p.add_run(cl.rstrip() or " ")
                run_cn(r, size=8.5, mono=True, color=RGBColor(0x1B, 0x2B, 0x28))
            doc.add_paragraph().paragraph_format.space_after = Pt(2)
            continue

        # 表格
        if line.startswith("|") and i + 1 < len(lines) and re.match(r"^\|[\s:\-|]+\|$", lines[i + 1].strip()):
            rows = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append([c.strip() for c in lines[i].strip().strip("|").split("|")])
                i += 1
            header, data = rows[0], rows[2:]
            table = doc.add_table(rows=1, cols=len(header))
            table.style = "Table Grid"
            table.alignment = WD_TABLE_ALIGNMENT.CENTER
            table.autofit = True
            for k, text in enumerate(header):
                cell = table.rows[0].cells[k]
                cell.paragraphs[0].paragraph_format.space_after = Pt(2)
                add_rich(cell.paragraphs[0], text, size=9, bold=True, color=INK)
                shade(cell.paragraphs[0], "EFF3F1")
            for row in data:
                cells = table.add_row().cells
                for k, text in enumerate(row[:len(header)]):
                    fmt = cells[k].paragraphs[0].paragraph_format
                    fmt.space_after = Pt(1)
                    fmt.space_before = Pt(1)
                    fmt.line_spacing = 1.05
                    add_rich(cells[k].paragraphs[0], text, size=9, color=INK)
            doc.add_paragraph().paragraph_format.space_after = Pt(2)
            continue

        # 有序列表
        mo = re.match(r"^(\d+)\.\s+(.*)$", line)
        if mo:
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Cm(0.75)
            p.paragraph_format.first_line_indent = Cm(-0.45)
            p.paragraph_format.space_after = Pt(3)
            r = p.add_run(mo.group(1) + ". ")
            run_cn(r, size=10.5, color=TEAL, bold=True)
            add_rich(p, mo.group(2))
            i += 1
            continue

        # 无序列表
        if line.startswith("- "):
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Cm(0.75)
            p.paragraph_format.first_line_indent = Cm(-0.45)
            p.paragraph_format.space_after = Pt(3)
            r = p.add_run("· ")
            run_cn(r, size=10.5, color=TEAL, bold=True)
            add_rich(p, line[2:])
            i += 1
            continue

        if not line:
            i += 1
            continue

        p = doc.add_paragraph()
        add_rich(p, line)
        i += 1


# ---------------------------------------------------------------- 文档骨架
def cover(doc, title, subtitle, note):
    for _ in range(3):
        doc.add_paragraph()
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("操作系统 · 期末复习")
    run_cn(r, size=10, color=TEAL)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(6)
    r = p.add_run(title)
    run_cn(r, size=26, bold=True, color=INK)
    r.font.name = "Times New Roman"

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(subtitle)
    run_cn(r, size=13, color=GREY)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(18)
    r = p.add_run(note)
    run_cn(r, size=10, color=LIGHT)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("河南理工大学《操作系统》· 慕课七次单元作业")
    run_cn(r, size=9, color=LIGHT)

    doc.add_page_break()


def toc(doc, cards):
    h = doc.add_paragraph()
    r = h.add_run("目　录")
    run_cn(r, size=15, bold=True, color=TEAL)
    h.paragraph_format.space_after = Pt(10)
    for c in cards:
        num, name = CH.get(c["chap"], ("", ""))
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(2)
        r = p.add_run("%s　%s" % (c["no"], c["title"]))
        run_cn(r, size=10.5, bold=True, color=INK)
        r2 = p.add_run("　　%s ｜ 第 %d 章 %s" % (c["score"], num, name) if num else "")
        run_cn(r2, size=9, color=LIGHT)
    doc.add_page_break()


def question_head(doc, c):
    num, name = CH.get(c["chap"], ("", ""))
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.keep_with_next = True
    r = p.add_run("%s" % c["no"])
    run_cn(r, size=12, bold=True, color=AMBER)
    r = p.add_run("　" + c["title"])
    run_cn(r, size=12.5, bold=True, color=INK)
    r = p.add_run("　　" + c["score"])
    run_cn(r, size=9, color=GREY)

    meta = doc.add_paragraph()
    meta.paragraph_format.space_after = Pt(6)
    meta.paragraph_format.keep_with_next = True
    tip = "考点　第 %d 章 %s" % (num, name) if num else "考点"
    if c["topic"]:
        tip += "　·　" + c["topic"]
    r = meta.add_run(tip)
    run_cn(r, size=8.5, color=TEAL)
    left_bar(meta, "C9D8D3")


def build(with_answers):
    cards = parse_cards(io.open(SRC, encoding="utf-8").read())
    doc = Document()
    setup(doc)
    if with_answers:
        cover(doc, "慕课大题 · 含解析", "20 道大题　·　逐题解析与易错点",
              "先自己写一遍，再对照解析看踩分点。")
        footer_page_number(doc, "慕课大题（含解析）")
    else:
        cover(doc, "慕课大题 · 无解析", "20 道大题　·　练习卷",
              "建议限时完成，答完再对照含解析的那份。")
        footer_page_number(doc, "慕课大题（无解析）")

    toc(doc, cards)

    for c in cards:
        question_head(doc, c)
        render_block(doc, c["stem"].split("\n"))
        if with_answers:
            answer = re.sub(r"^\s*\*\*(解析|解)\*\*\s*\n+", "", c["answer"])
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(4)
            r = p.add_run("解　析")
            run_cn(r, size=9, bold=True, color=TEAL)
            shade(p, "F4F1EA")
            render_block(doc, answer.split("\n"), in_answer=True)
        else:
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(2)
            r = p.add_run("答：")
            run_cn(r, size=10, color=GREY)
            for _ in range(6):
                blank = doc.add_paragraph()
                blank.paragraph_format.space_after = Pt(6)
                r = blank.add_run(" ")
                run_cn(r, size=10)

    name = "操作系统_慕课大题_含解析.docx" if with_answers else "操作系统_慕课大题_无解析.docx"
    path = os.path.join(OUT_DIR, name)
    doc.save(path)
    return path, len(cards)


if __name__ == "__main__":
    for flag in (False, True):
        path, n = build(flag)
        print("saved", path, "questions:", n)
