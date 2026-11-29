#!/usr/bin/env python3
"""
将本地《人祖传》PDF（或纯文本）清洗并结构化为小程序分包与浏览器预览可用的本地数据包。
输出文件（均在 .gitignore 中，不污染公共仓库）：
  - subpackages/renzu/data/renzu-full.local.js
  - web/renzu-full.local.js

用法：
  python3 scripts/import-renzu.py --source "/path/to/人祖传.pdf"
"""

import argparse
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_PDF = Path("./人祖传.pdf")

CN_NUM_MAP = {
    "零": 0, "一": 1, "二": 2, "三": 3, "四": 4,
    "五": 5, "六": 6, "七": 7, "八": 8, "九": 9, "十": 10
}


def cn_to_int(text: str) -> int:
    text = text.strip()
    if text.isdigit():
        return int(text)
    if text == "十":
        return 10
    if "十" in text:
        parts = text.split("十")
        tens = CN_NUM_MAP.get(parts[0], 1) if parts[0] else 1
        ones = CN_NUM_MAP.get(parts[1], 0) if len(parts) > 1 and parts[1] else 0
        return tens * 10 + ones
    return CN_NUM_MAP.get(text, 0)


def map_episode_to_chapter(ep_no: int) -> int:
    """将《人祖传》38 篇映射到典籍五章卷目"""
    if ep_no <= 8:
        return 1
    if ep_no <= 15:
        return 2
    if ep_no <= 26:
        return 3
    if ep_no <= 32:
        return 4
    return 5


def load_entity_vocab(root: Path):
    """直接从 data/gu.js 与 data/characters.js 读取 id 和 name 词表"""
    gu_vocab = []
    char_vocab = []

    def extract_pairs(js_path: Path):
        if not js_path.exists():
            return []
        content = js_path.read_text(encoding="utf-8")
        pattern = re.compile(r"id:\s*'([^']+)'\s*,\s*\n\s*name:\s*'([^']+)'")
        return pattern.findall(content)

    gu_vocab = extract_pairs(root / "data" / "gu.js")
    char_vocab = extract_pairs(root / "data" / "characters.js")
    return gu_vocab, char_vocab


def clean_paragraphs(raw_lines):
    """清理页码、多余空白，并将 PDF 中被硬换行的中文句子重新拼接成自然段"""
    paragraphs = []
    buf = ""
    end_punct = ("。", "！", "？", "”", "」", "…", "；", "：", "）", ")")

    for line in raw_lines:
        s = re.sub(r"\s+", " ", line).strip()
        if not s:
            if buf:
                paragraphs.append(buf)
                buf = ""
            continue
        # 过滤纯数字页码或单字符装饰
        if re.fullmatch(r"[-—·\s]*\d{1,4}[-—·\s]*", s):
            continue
        if s in ("目录", "人祖传"):
            continue

        if not buf:
            buf = s
        else:
            # 判断上一段是否已自然结束，或者当前行是新对话开头
            if buf.endswith(end_punct) or s.startswith(("“", "「", "——")):
                paragraphs.append(buf)
                buf = s
            else:
                buf += s

    if buf:
        paragraphs.append(buf)
    return paragraphs


def extract_toc_titles(doc):
    """从 PDF 书签目录提取每篇完整标题（避免正文中标题折行截断）"""
    titles = {}
    ep_pat = re.compile(r"人祖传[（(]([一二三四五六七八九十0-9]+)[）)]\s*[—\-－:：]*\s*(.*)")
    for item in doc.get_toc() or []:
        if len(item) < 2:
            continue
        raw_title = str(item[1]).strip()
        m = ep_pat.search(raw_title)
        if m:
            ep_no = cn_to_int(m.group(1))
            if ep_no > 0 and ep_no not in titles:
                suffix = m.group(2).strip()
                titles[ep_no] = f"人祖传（{m.group(1)}）——{suffix}" if suffix else f"人祖传（{m.group(1)}）"
    return titles


def parse_pdf(pdf_path: Path):
    try:
        import fitz  # PyMuPDF
    except ImportError:
        sys.exit("错误：未安装 PyMuPDF (fitz)，请先安装 `pip install pymupdf`。")

    doc = fitz.open(str(pdf_path))
    toc_titles = extract_toc_titles(doc)

    # 收集从正文第一篇开始的所有文本行
    ep_pat = re.compile(r"^人祖传[（(]([一二三四五六七八九十0-9]+)[）)](.*)$")
    episodes = []
    current = None
    skip_wrapped_title_line = False

    # 找出第一篇所在页码（避开前面的目录页）
    start_page = 0
    for item in doc.get_toc() or []:
        if len(item) >= 3 and "人祖传（一）" in str(item[1]):
            start_page = max(0, int(item[2]) - 1)
            break

    for page_idx in range(start_page, len(doc)):
        text = doc[page_idx].get_text("text")
        lines = text.splitlines()
        for raw_line in lines:
            s = raw_line.strip()
            if not s:
                if current is not None:
                    current["raw_lines"].append("")
                continue

            m = ep_pat.match(s)
            if m and len(s) <= 45:
                ep_no = cn_to_int(m.group(1))
                if ep_no > 0:
                    full_title = toc_titles.get(ep_no, s)
                    # 检测正文标题是否被拆成两行（例如“生死门之”+下一行“行”）
                    skip_wrapped_title_line = len(full_title) > len(s) and full_title.startswith(s)
                    current = {
                        "episodeNo": ep_no,
                        "id": f"rz-ep-{ep_no}",
                        "chapterNo": map_episode_to_chapter(ep_no),
                        "title": full_title,
                        "pageStart": page_idx + 1,
                        "raw_lines": [],
                        "_titleRemainder": full_title[len(s):].strip() if skip_wrapped_title_line else ""
                    }
                    episodes.append(current)
                    continue

            if current is None:
                continue

            if skip_wrapped_title_line:
                skip_wrapped_title_line = False
                rem = current.get("_titleRemainder", "")
                if rem and (s == rem or rem.startswith(s)):
                    continue

            current["raw_lines"].append(raw_line)

    doc.close()
    return episodes


def parse_plain_text(txt_path: Path):
    text = txt_path.read_text(encoding="utf-8", errors="replace")
    ep_pat = re.compile(r"^人祖传[（(]([一二三四五六七八九十0-9]+)[）)](.*)$")
    episodes = []
    current = None
    for line in text.splitlines():
        s = line.strip()
        m = ep_pat.match(s)
        if m and len(s) <= 45:
            ep_no = cn_to_int(m.group(1))
            if ep_no > 0:
                current = {
                    "episodeNo": ep_no,
                    "id": f"rz-ep-{ep_no}",
                    "chapterNo": map_episode_to_chapter(ep_no),
                    "title": s,
                    "pageStart": 0,
                    "raw_lines": []
                }
                episodes.append(current)
                continue
        if current is not None:
            current["raw_lines"].append(line)
    return episodes


def enrich_and_build_payload(raw_episodes, gu_vocab, char_vocab, source_name: str):
    episodes_out = []
    chapters_map = {}

    for ep in raw_episodes:
        paragraphs = clean_paragraphs(ep["raw_lines"])
        joined = "\n".join(paragraphs)
        word_count = len(re.sub(r"\s+", "", joined))

        gu_hits = []
        for gid, gname in gu_vocab:
            cnt = joined.count(gname)
            if cnt > 0:
                gu_hits.append((cnt, gid))
        gu_hits.sort(reverse=True)

        char_hits = []
        for cid, cname in char_vocab:
            cnt = joined.count(cname)
            if cnt > 0:
                char_hits.append((cnt, cid))
        char_hits.sort(reverse=True)

        clean_ep = {
            "id": ep["id"],
            "episodeNo": ep["episodeNo"],
            "chapterNo": ep["chapterNo"],
            "title": ep["title"],
            "wordCount": word_count,
            "mentionedGuIds": [gid for _, gid in gu_hits],
            "mentionedCharacterIds": [cid for _, cid in char_hits],
            "paragraphs": paragraphs
        }
        episodes_out.append(clean_ep)

        ch_no = ep["chapterNo"]
        if ch_no not in chapters_map:
            chapters_map[ch_no] = {
                "chapterNo": ch_no,
                "episodeIds": [],
                "wordCount": 0,
                "paragraphs": []
            }
        chapters_map[ch_no]["episodeIds"].append(clean_ep["id"])
        chapters_map[ch_no]["wordCount"] += word_count

    chapters_out = [chapters_map[k] for k in sorted(chapters_map.keys())]
    total_words = sum(e["wordCount"] for e in episodes_out)

    return {
        "source": source_name,
        "episodeCount": len(episodes_out),
        "totalWordCount": total_words,
        "chapters": chapters_out,
        "episodes": episodes_out
    }


def write_umd_js(target_path: Path, payload: dict):
    target_path.parent.mkdir(parents=True, exist_ok=True)
    json_str = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    content = (
        "// 自动生成的本地《人祖传》完整数据包（已加入 .gitignore，请勿提交至公共仓库）\n"
        "(function (root, factory) {\n"
        "  if (typeof module === 'object' && module.exports) {\n"
        "    module.exports = factory();\n"
        "  } else {\n"
        "    root.GuCodexDataRenzuFull = factory();\n"
        "  }\n"
        "})(typeof globalThis !== 'undefined' ? globalThis : this, function () {\n"
        "  return " + json_str + ";\n"
        "});\n"
    )
    target_path.write_text(content, encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description="导入本地《人祖传》PDF/TXT 到小程序本地分包")
    parser.add_argument("--source", type=str, default=str(DEFAULT_PDF), help="人祖传 PDF 或 TXT 文件路径")
    args = parser.parse_args()

    src = Path(args.source).expanduser().resolve()
    if not src.exists():
        sys.exit(f"错误：找不到源文件 {src}")

    gu_vocab, char_vocab = load_entity_vocab(ROOT)
    print(f"[词表加载] 蛊虫 {len(gu_vocab)} 条，人物 {len(char_vocab)} 位")

    if src.suffix.lower() == ".pdf":
        raw_episodes = parse_pdf(src)
    else:
        raw_episodes = parse_plain_text(src)

    if not raw_episodes:
        sys.exit("错误：未能识别任何《人祖传》篇目标题，请检查源文件格式。")

    payload = enrich_and_build_payload(raw_episodes, gu_vocab, char_vocab, src.name)

    sub_target = ROOT / "subpackages" / "renzu" / "data" / "renzu-full.local.js"
    web_target = ROOT / "web" / "renzu-full.local.js"
    write_umd_js(sub_target, payload)
    write_umd_js(web_target, payload)

    size_kb = sub_target.stat().st_size / 1024
    unique_gu = len({gid for ep in payload["episodes"] for gid in ep["mentionedGuIds"]})
    print(
        f"[导入完成] 共解析 {payload['episodeCount']} 篇，合计 {payload['totalWordCount']} 字，"
        f"自动关联 {unique_gu} 种蛊虫卡片"
    )
    print(f"[落盘文件] {sub_target.relative_to(ROOT)} ({size_kb:.1f} KB)")
    print(f"[预览副本] {web_target.relative_to(ROOT)} ({size_kb:.1f} KB)")


if __name__ == "__main__":
    main()
