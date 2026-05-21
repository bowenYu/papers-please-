import os
import glob
import re
import argparse

try:
    import docx
except ImportError:
    print("Please install python-docx: pip install python-docx")
    exit(1)

def get_text(file_path):
    try:
        doc = docx.Document(file_path)
    except Exception:
        return ""
    texts = []
    for p in doc.paragraphs:
        if p.text.strip(): texts.append(p.text.strip())
    for t in doc.tables:
        for r in t.rows:
            for c in r.cells:
                if c.text.strip() and c.text.strip() not in texts:
                    texts.append(c.text.strip())
    return "\n".join(texts)

def extract_section(text, section_id):
    """根据传入的章节号动态构建正则并提取"""
    patterns = {
        "1.1": r'(?:1\.1|1[)）])\s*(?:所选课题的来源|课题来源)(.*?)(?=1\.2|2[)）]|开发目的|目的与意义)',
        "1.2": r'(?:1\.2|2[)）])\s*(?:开发目的和意义|目的与意义|研究意义|开发目的)(.*?)(?=1\.3|3[)）]\s*研究现状|国内外现状|2\.)',
        "1.3": r'(?:1\.3|3[)）])\s*(?:国内外现状|研究现状)(.*?)(?=2\.|2[)）]\s*基本内容|2\.1)',
        "2.1": r'(?:2\.1|1[)）])\s*基本内容(.*?)(?=2\.2|2[)）]\s*预期效果|3\.)',
        "2.2": r'(?:2\.2|2[)）])\s*(?:预期效果|预期设计效果)(.*?)(?=3\.|3\.1)',
        "3.1": r'(?:3\.1)\s*设计思想(.*?)(?=3\.2|1[)）]\s*设计方案)',
        "3.2": r'(?:3\.2|1[)）])\s*设计方案(.*?)(?=3\.3|2[)）]\s*技术路线)',
        "3.3": r'(?:3\.3|2[)）])\s*(?:技术路线|实现方法步骤)(.*?)(?=4\.|设计进度|参考文献)'
    }
    
    if section_id not in patterns:
        return ""
        
    m = re.search(patterns[section_id], text, re.S | re.IGNORECASE)
    if m:
        return m.group(1).strip()[:2000] # 截取前2000字防止过长
    return ""

def main():
    parser = argparse.ArgumentParser(description="动态规则进化引擎 - 从真实文档提取特定章节内容")
    parser.add_argument("section", help="要提取的章节号，如 1.2, 3.3")
    parser.add_argument("--dir", default=r"E:\git_download\papers-please--main\papers-please--main\开题报告", help="文档目录")
    args = parser.parse_args()

    docx_files = glob.glob(os.path.join(args.dir, "**", "*.docx"), recursive=True)
    if not docx_files:
        print("未找到文档！")
        return

    extracted_data = []
    for f in docx_files:
        text = get_text(f)
        content = extract_section(text, args.section)
        if content and len(content) > 50:
            extracted_data.append((os.path.basename(f), content))

    out_file = f"skills/history/sections/miner_target_{args.section}.md"
    os.makedirs(os.path.dirname(out_file), exist_ok=True)
    
    with open(out_file, "w", encoding="utf-8") as out:
        out.write(f"# 章节 {args.section} 真实案例提取池\n\n")
        for name, content in extracted_data:
            out.write(f"## {name}\n> {content}\n\n---\n")

    print(f"✅ 提取成功！共抓取 {len(extracted_data)} 篇有效文档。文件：{out_file}")
    print("\n💡 【下一步操作指引】请将以下指令发送给 AI 代理进行规则提炼：\n")
    print(f"请阅读文件 {out_file}，这是学生撰写【{args.section}】时的真实样本。")
    print("1. 请以极其严苛的盲审专家视角，逐字精读每一篇，深挖其中的逻辑跳跃、常识违背、内容越界等低级错误。")
    print("2. 归纳出 8-10 个高频的核心错误分类，记录真实出现频次，并为每个错误提供直白、精准的命名（如“错把采购清单当设计方案”）。")
    print(f"3. 基于这些真实问题，直接为我重新起草 `skills/rules/.../{args.section}_xxx.md` 规则文件，包含【必写核心要素】与【严苛学术审查专项规则】两部分。")

if __name__ == "__main__":
    main()
