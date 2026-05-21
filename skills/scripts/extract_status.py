import os
import glob
import re
import docx

def extract_status(docx_path):
    try:
        doc = docx.Document(docx_path)
    except Exception as e:
        return f"Error reading file: {e}"

    full_text = []
    for p in doc.paragraphs:
        if p.text.strip():
            full_text.append(p.text.strip())
            
    for t in doc.tables:
        for r in t.rows:
            for c in r.cells:
                if c.text.strip() and c.text.strip() not in full_text:
                    full_text.append(c.text.strip())

    combined_text = "\n".join(full_text)
    
    # 匹配 "1.3 国内外现状", "3）研究现状" 等，直到遇到 "2. 开发设计" 或 "2）基本内容"
    pattern = r'(?:1\.\d|3\)|[一二三四五]、)?\s*(?:国内外现状|研究现状|国内外研究现状)(.*?)(?=(?:1\.\d|2\.\d|1\)|2\)|[一二三四五]、|\n2\.|\n3\.))'
    
    matches = re.findall(pattern, combined_text, re.DOTALL | re.IGNORECASE)
    
    if matches:
        longest_match = max(matches, key=len).strip()
        return re.sub(r'\n+', '\n', longest_match)

    return "未找到相关内容"

def main():
    target_dir = r"E:\git_download\papers-please--main\papers-please--main\开题报告"
    output_file = r"skills/history/extracted_status.md"
    
    docx_files = glob.glob(os.path.join(target_dir, "**", "*.docx"), recursive=True)
    
    with open(output_file, 'w', encoding='utf-8') as out_f:
        out_f.write("# 开题报告“国内外现状”大汇总\n\n")
        for idx, file_path in enumerate(docx_files, 1):
            filename = os.path.basename(file_path)
            content = extract_status(file_path)
            out_f.write(f"## 文档 {idx}: {filename}\n")
            out_f.write(f"> {content}\n\n")
            out_f.write("---\n\n")
    print(f"提取完成！结果已保存在 {output_file}")

if __name__ == "__main__":
    main()
