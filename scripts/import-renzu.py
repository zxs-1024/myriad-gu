#!/usr/bin/env python3
"""
将《人祖传》PDF / TXT 或已有本地数据包清洗并结构化为双端同源正式数据包：
  - subpackages/renzu/data/renzu-full.js（微信小程序 renzu 分包与网页端共用单一真源）

用法：
  python3 scripts/import-renzu.py --source "/path/to/人祖传.pdf"
  python3 scripts/import-renzu.py --from-js "web/renzu-full.local.js"
"""

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_PDF = Path("./人祖传.pdf")
TARGET_JS = ROOT / "subpackages" / "renzu" / "data" / "renzu-full.js"

CN_NUM_MAP = {
    "零": 0, "一": 1, "二": 2, "三": 3, "四": 4,
    "五": 5, "六": 6, "七": 7, "八": 8, "九": 9, "十": 10
}

PDF_WATERMARK = "本文档由抖音快手博主无足鸟排版免费分享任何人不得以此牟利，发现牟利者可联系博主"
PDF_HEADER_MOTTO = "面对困境，就把心交给希望"

# PDF 跨页折行导致的 4 处跨篇串段与标题残字映射：(目标篇号, 水印后的标题末字)
BLEED_FIXES = {
    10: "行",  # 人祖传（十）——生死门之行
    22: "惧",  # 人祖传（二十二）——恐惧
    31: "弱",  # 人祖传（三十一）——强弱
    34: "力",  # 人祖传（三十四）——努力和能力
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
    """按《人祖传》原著正文章节标注精确归入五章：
    第一章 1-6 | 第二章 7-12 | 第三章 13-22 | 第四章 23-30 | 第五章 31-38
    """
    if ep_no <= 6:
        return 1
    if ep_no <= 12:
        return 2
    if ep_no <= 22:
        return 3
    if ep_no <= 30:
        return 4
    return 5


def load_entity_vocab(root: Path):
    """直接从 data/gu.js 与 data/characters.js 读取 id 和 name 词表"""
    def extract_pairs(js_path: Path):
        if not js_path.exists():
            return []
        content = js_path.read_text(encoding="utf-8")
        pattern = re.compile(r"id:\s*'([^']+)'\s*,\s*\n\s*name:\s*'([^']+)'")
        return pattern.findall(content)

    gu_vocab = extract_pairs(root / "data" / "gu.js")
    char_vocab = extract_pairs(root / "data" / "characters.js")
    return gu_vocab, char_vocab


def strip_pdf_noise(text: str) -> str:
    """移除 PDF 页脚博主水印与紧随其后的页眉重复语"""
    s = text.replace(PDF_WATERMARK + PDF_HEADER_MOTTO, "")
    s = s.replace(PDF_WATERMARK, "")
    return s.strip()


def merge_unclosed_quote_paragraphs(paragraphs):
    """合并因 PDF 硬换行导致在同一组中文双引号内被错误切分的段落"""
    merged = []
    i = 0
    while i < len(paragraphs):
        cur = paragraphs[i]
        while i + 1 < len(paragraphs):
            opens = cur.count("“")
            closes = cur.count("”")
            nxt = paragraphs[i + 1]
            nxt_opens = nxt.count("“")
            nxt_closes = nxt.count("”")
            # 仅当前段存在未闭合左引号，且下一段不以新对话开头且能闭合该引号时合并
            if opens > closes and nxt and not nxt.startswith(("“", "「")) and nxt_closes > nxt_opens:
                cur = cur + nxt
                i += 1
            else:
                break
        merged.append(cur)
        i += 1
    return merged


def sanitize_episode_paragraphs(ep_no: int, paragraphs):
    """单篇段落深度清洗：去水印、清结尾非正文杂文、补全标点与合并不当断句"""
    cleaned = []
    for p in paragraphs:
        s = strip_pdf_noise(p)
        if not s:
            continue

        # 第 38 篇结尾清理博主后记与未完提示
        if ep_no == 38:
            if "未完！" in s:
                s = s.split("未完！")[0].rstrip("，,、 ") + "……”"
                cleaned.append(s)
                break
            if s.startswith(("待续", "封杀断更于", "《人祖传》是蛊道第一经典")):
                break

        cleaned.append(s)

    # 修复第 38 篇首段“第三十八节有载”后漏掉破折号导致的粘连
    if ep_no == 38 and cleaned and cleaned[0].startswith("《人祖传》第五章，第三十八节有载落入"):
        cleaned[0] = cleaned[0].replace(
            "《人祖传》第五章，第三十八节有载落入",
            "《人祖传》第五章，第三十八节有载——落入",
            1,
        )

    cleaned = merge_unclosed_quote_paragraphs(cleaned)
    return cleaned


def fix_cross_episode_bleed(episodes):
    """修复 PDF 跨页标题折行造成的 4 处跨篇串段，将前篇尾段归还前篇并剥离残字"""
    by_no = {ep["episodeNo"]: ep for ep in episodes}
    for ep_no, tail_char in BLEED_FIXES.items():
        ep = by_no.get(ep_no)
        prev = by_no.get(ep_no - 1)
        if not ep or not prev:
            continue
        paras = ep["paragraphs"]
        marker = PDF_WATERMARK + tail_char
        split_idx = -1
        for idx, p in enumerate(paras[:6]):
            if marker in p:
                split_idx = idx
                break
        if split_idx > 0:
            prev["paragraphs"].extend(paras[:split_idx])
            rest_head = paras[split_idx].replace(marker, "", 1).strip()
            new_paras = ([rest_head] if rest_head else []) + paras[split_idx + 1:]
            ep["paragraphs"] = new_paras
        elif split_idx == 0:
            rest_head = paras[0].replace(marker, "", 1).strip()
            ep["paragraphs"] = ([rest_head] if rest_head else []) + paras[1:]
    return episodes


def clean_paragraphs(raw_lines):
    """清理页码、页眉水印、多余空白，并将 PDF 中被硬换行的中文句子重新拼接成自然段"""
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
        if re.fullmatch(r"[-—·\s]*\d{1,4}[-—·\s]*", s):
            continue
        if s in ("目录", "人祖传", PDF_WATERMARK, PDF_HEADER_MOTTO):
            continue
        s = strip_pdf_noise(s)
        if not s:
            continue

        if not buf:
            buf = s
        else:
            opens = buf.count("“")
            closes = buf.count("”")
            quote_closed = opens <= closes
            if (quote_closed and buf.endswith(end_punct)) or s.startswith(("“", "「", "——")):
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

    ep_pat = re.compile(r"^人祖传[（(]([一二三四五六七八九十0-9]+)[）)](.*)$")
    episodes = []
    current = None
    skip_wrapped_title_line = False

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
                    skip_wrapped_title_line = len(full_title) > len(s) and full_title.startswith(s)
                    current = {
                        "episodeNo": ep_no,
                        "id": f"rz-ep-{ep_no}",
                        "chapterNo": map_episode_to_chapter(ep_no),
                        "title": full_title,
                        "paragraphs": [],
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
    for ep in episodes:
        ep["paragraphs"] = clean_paragraphs(ep["raw_lines"])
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
                    "paragraphs": [],
                    "raw_lines": []
                }
                episodes.append(current)
                continue
        if current is not None:
            current["raw_lines"].append(line)
    for ep in episodes:
        ep["paragraphs"] = clean_paragraphs(ep["raw_lines"])
    return episodes


def parse_existing_js(js_path: Path):
    raw = js_path.read_text(encoding="utf-8")
    m = re.search(r"return\s+(\{[\s\S]*\})\s*;\s*\}\)\s*;", raw)
    if not m:
        sys.exit(f"错误：无法从 {js_path} 解析 JSON 数据对象。")
    data = json.loads(m.group(1))
    episodes = []
    for ep in data.get("episodes", []):
        ep_no = int(ep["episodeNo"])
        episodes.append({
            "episodeNo": ep_no,
            "id": ep.get("id") or f"rz-ep-{ep_no}",
            "chapterNo": map_episode_to_chapter(ep_no),
            "title": ep["title"],
            "paragraphs": list(ep.get("paragraphs", []))
        })
    return episodes


def enrich_and_build_payload(raw_episodes, gu_vocab, char_vocab, source_name: str):
    raw_episodes = sorted(raw_episodes, key=lambda x: x["episodeNo"])
    raw_episodes = fix_cross_episode_bleed(raw_episodes)

    episodes_out = []
    chapters_map = {}

    for ep in raw_episodes:
        ep_no = ep["episodeNo"]
        ch_no = map_episode_to_chapter(ep_no)
        paragraphs = sanitize_episode_paragraphs(ep_no, ep["paragraphs"])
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
            "id": f"rz-ep-{ep_no}",
            "episodeNo": ep_no,
            "chapterNo": ch_no,
            "title": ep["title"],
            "wordCount": word_count,
            "mentionedGuIds": [gid for _, gid in gu_hits],
            "mentionedCharacterIds": [cid for _, cid in char_hits],
            "paragraphs": paragraphs
        }
        episodes_out.append(clean_ep)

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
        "// 《人祖传》典藏全本数据包（全 38 篇 · 双端同源）\n"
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
    parser = argparse.ArgumentParser(description="导入并清洗《人祖传》全本至双端同源数据包")
    parser.add_argument("--source", type=str, default=str(DEFAULT_PDF), help="人祖传 PDF 或 TXT 文件路径")
    parser.add_argument("--from-js", type=str, default="", help="从已有 JS 数据包直接清洗重建正式数据包")
    args = parser.parse_args()

    gu_vocab, char_vocab = load_entity_vocab(ROOT)
    print(f"[词表加载] 蛊虫 {len(gu_vocab)} 条，人物 {len(char_vocab)} 位")

    if args.from_js:
        src = Path(args.from_js).expanduser().resolve()
        if not src.exists():
            sys.exit(f"错误：找不到源文件 {src}")
        raw_episodes = parse_existing_js(src)
        source_label = "《人祖传》典藏全本（全三十八篇）"
    else:
        src = Path(args.source).expanduser().resolve()
        if not src.exists():
            sys.exit(f"错误：找不到源文件 {src}")
        if src.suffix.lower() == ".pdf":
            raw_episodes = parse_pdf(src)
        else:
            raw_episodes = parse_plain_text(src)
        source_label = "《人祖传》典藏全本（全三十八篇）"

    if not raw_episodes:
        sys.exit("错误：未能识别任何《人祖传》篇目标题，请检查源文件格式。")

    payload = enrich_and_build_payload(raw_episodes, gu_vocab, char_vocab, source_label)
    write_umd_js(TARGET_JS, payload)

    size_kb = TARGET_JS.stat().st_size / 1024
    unique_gu = len({gid for ep in payload["episodes"] for gid in ep["mentionedGuIds"]})
    chapter_summary = " / ".join(
        f"第{c['chapterNo']}章:{len(c['episodeIds'])}篇" for c in payload["chapters"]
    )
    print(
        f"[清洗完成] 共 {payload['episodeCount']} 篇，合计 {payload['totalWordCount']} 字，"
        f"自动关联 {unique_gu} 种蛊虫卡片（{chapter_summary}）"
    )
    print(f"[落盘文件] {TARGET_JS.relative_to(ROOT)} ({size_kb:.1f} KB)")


if __name__ == "__main__":
    main()
