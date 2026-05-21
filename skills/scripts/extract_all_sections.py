import os
import glob
import re
import docx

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

def main():
    target_dir = r"E:\git_download\papers-please--main\papers-please--main\开题报告"
    docx_files = glob.glob(os.path.join(target_dir, "**", "*.docx"), recursive=True)
    
    results = {
        "1.2": [], "1.3": [], "2.1": [], "2.2": [], "3.1": [], "3.2": [], "3.3": []
    }
    
    for f in docx_files:
        text = get_text(f)
        filename = os.path.basename(f)
        
        # 1.2
        m12 = re.search(r'(?:开发目的和意义|目的与意义|研究意义|开发目的)(.*?)(?=1\.3|3[)）]\s*研究现状|国内外研究现状|国内外现状|2\.)', text, re.S)
        if m12: results["1.2"].append((filename, m12.group(1).strip()[:1500]))
        
        # 1.3
        m13 = re.search(r'(?:国内外现状|国内外研究现状|3[)）]\s*研究现状)(.*?)(?=2\.\s*开发设计|2\.|2[)）]\s*基本内容|1[)）]\s*基本内容|2\.1)', text, re.S)
        if m13: results["1.3"].append((filename, m13.group(1).strip()[:1500]))
        
        # 2.1
        m21 = re.search(r'(?:1[)）]\s*基本内容|2\.1\s*基本内容)(.*?)(?=2[)）]\s*预期效果|2\.2\s*预期|3\.)', text, re.S)
        if m21: results["2.1"].append((filename, m21.group(1).strip()[:1500]))
        
        # 2.2
        m22 = re.search(r'(?:2[)）]\s*预期效果|2\.2\s*预期设计效果|预期效果)(.*?)(?=3\.开发设计|3\.\s*开发设计方案|3\.|3\.1)', text, re.S)
        if m22: results["2.2"].append((filename, m22.group(1).strip()[:1500]))
        
        # 3.1
        m31 = re.search(r'(?:3\.1\s*设计思想|设计思想)(.*?)(?=3\.2\s*设计方案|1[)）]\s*设计方案)', text, re.S)
        if m31: results["3.1"].append((filename, m31.group(1).strip()[:1500]))
        
        # 3.2
        m32 = re.search(r'(?:3\.2\s*设计方案|1[)）]\s*设计方案)(.*?)(?=3\.3|2[)）]\s*技术路线)', text, re.S)
        if m32: results["3.2"].append((filename, m32.group(1).strip()[:2000]))
        
        # 3.3
        m33 = re.search(r'(?:3\.3\s*技术路线|2[)）]\s*技术路线|技术路线或实现方法步骤)(.*?)(?=4\.|设计进度安排|4\s*设计进度|参考文献)', text, re.S)
        if m33: results["3.3"].append((filename, m33.group(1).strip()[:2000]))

    os.makedirs("skills/history/sections", exist_ok=True)
    for k, v in results.items():
        with open(f"skills/history/sections/section_{k}.md", "w", encoding="utf-8") as out:
            out.write(f"# 章节 {k} 提取内容汇总\n\n")
            for name, txt in v:
                out.write(f"## {name}\n{txt}\n\n---\n")
    print("全章节精细化提取完成！")

if __name__ == "__main__":
    main()
