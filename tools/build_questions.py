# -*- coding: utf-8 -*-
"""把 mooc题目/*.xlsx 转成前端题库 os/assets/questions.js"""
import glob
import json
import os
import re
import sys

import openpyxl

SRC = sys.argv[1] if len(sys.argv) > 1 else r"E:\code\revsie\os\mooc题目"
OUT = sys.argv[2] if len(sys.argv) > 2 else r"E:\code\revsie\site\os\assets\questions.js"

# 慕课导出的题干里混了零宽字符 / 方向控制符
INVISIBLE = dict.fromkeys(map(ord, "\u200b\u200c\u200d\u200e\u200f\u202a\u202b\u202c\u202d\u202e\ufeff\u00a0"), None)

CN_NUM = {"一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9}


def clean(text):
    if text is None:
        return ""
    s = str(text).translate(INVISIBLE)
    s = s.replace("\r", " ")
    s = re.sub(r"[ \t]+", " ", s)
    return s.strip()


def chapter_no(name):
    m = re.search(r"第([一二三四五六七八九十])章", name)
    return CN_NUM.get(m.group(1), 0) if m else 0


def parse_sheet(path):
    wb = openpyxl.load_workbook(path, data_only=True)
    ws = wb.worksheets[0]
    rows = list(ws.iter_rows(values_only=True))
    header = [clean(c) for c in rows[0]]
    idx = {name: i for i, name in enumerate(header)}
    out = []
    for row in rows[1:]:
        if not row or not clean(row[idx["试题题目"]]):
            continue
        qtype = clean(row[idx["试题类型"]])
        stem = clean(row[idx["试题题目"]])
        stem = re.sub(r"^\d+[.、]\s*", "", stem)  # 去掉题号，前端自己编号
        answer_raw = clean(row[idx["参考答案"]])
        options = []
        for key in ["A选项", "B选项", "C选项", "D选项", "E选项", "F选项", "G选项"]:
            if key not in idx:
                continue
            opt = clean(row[idx[key]])
            if opt:
                options.append(opt)
        explain = ""
        if "解析" in idx and row[idx["解析"]] is not None:
            explain = clean(row[idx["解析"]])
        out.append({
            "type": qtype,
            "stem": stem,
            "options": options,
            "answerRaw": answer_raw,
            "explain": explain,
        })
    return out


def answer_indices(qtype, answer_raw, options):
    letters = "ABCDEFG"
    if qtype == "判断":
        # 参考答案是「正确/错误」，选项固定 A=正确 B=错误
        return [0] if answer_raw.startswith("正确") else [1]
    if qtype in ("单选", "多选"):
        picked = sorted({letters.index(ch) for ch in answer_raw.upper() if ch in letters})
        return [i for i in picked if i < max(len(options), 1)]
    return []  # 填空：无固定选项


def main():
    files = sorted(glob.glob(os.path.join(SRC, "*.xlsx")))
    if not files:
        sys.exit("没有找到 xlsx：" + SRC)
    questions = []
    for path in files:
        ch = chapter_no(os.path.basename(path))
        for item in parse_sheet(path):
            options = item["options"]
            if item["type"] == "判断" and not options:
                options = ["正确", "错误"]
            if item["type"] == "填空":
                options = []
            questions.append({
                "ch": ch,
                "type": item["type"],
                "stem": item["stem"],
                "options": options,
                "answer": answer_indices(item["type"], item["answerRaw"], options),
                "answerText": item["answerRaw"] if item["type"] == "填空" else "",
                "explain": item["explain"],
            })

    # 按章、按原始顺序编号
    counters = {}
    for q in questions:
        counters[q["ch"]] = counters.get(q["ch"], 0) + 1
        q["id"] = "c%02d-%02d" % (q["ch"], counters[q["ch"]])

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    payload = json.dumps(questions, ensure_ascii=False, separators=(",", ":"))
    with open(OUT, "w", encoding="utf-8", newline="\n") as fh:
        fh.write("/* 由 tools/build_questions.py 从慕课导出的 xlsx 生成，请勿手改 */\n")
        fh.write("window.OS_QUESTIONS = ")
        fh.write(payload)
        fh.write(";\n")

    stat = {}
    for q in questions:
        stat[q["ch"]] = stat.get(q["ch"], 0) + 1
    print("共 %d 题，写入 %s" % (len(questions), OUT))
    for ch in sorted(stat):
        print("  第 %d 章：%d 题" % (ch, stat[ch]))


if __name__ == "__main__":
    main()
