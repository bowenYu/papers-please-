import os
import glob
import re
import docx

def extract_tech_route(docx_path):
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
    
    # 匹配 "3.3 技术路线", "2）技术路线或实现方法步骤", "技术路线" 等，直到遇到 "3.4", "4.", "4. 设计进度"
    pattern = r'(?:3\.\d|2\)|[一二三四五]、)?\s*(?:技术路线或实现方法步骤|技术路线|实现方法步骤)(.*?)(?=(?:3\.\d|4\.\d|3\)|4\)|[一二三四五]、|\n3\.|\n4\.))'
    
    matches = re.findall(pattern, combined_text, re.DOTALL | re.IGNORECASE)
    
    if matches:
        longest_match = max(matches, key=len).strip()
        return re.sub(r'\n+', '\n', longest_match)

    return "未找到相关内容"

def main():
    target_dir = r"E:\git_download\papers-please--main\papers-please--main\开题报告"
    output_file = r"skills/history/extracted_tech_route.md"
    
    docx_files = glob.glob(os.path.join(target_dir, "**", "*.docx"), recursive=True)
    
    with open(output_file, 'w', encoding='utf-8') as out_f:
        out_f.write("# 开题报告“技术路线”大汇总\n\n")
        for idx, file_path in enumerate(docx_files, 1):
            filename = os.path.basename(file_path)
            content = extract_tech_route(file_path)
            out_f.write(f"## 文档 {idx}: {filename}\n")
            out_f.write(f"> {content}\n\n")
            out_f.write("---\n\n")
    print(f"提取完成！结果已保存在 {output_file}")

if __name__ == "__main__":
    main()
