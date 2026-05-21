import os
import glob
import re
try:
    import docx
except ImportError:
    import sys
    import subprocess
    subprocess.check_call([sys.executable, "-m", "pip", "install", "python-docx"])
    import docx

def extract_purpose_and_significance(docx_path):
    try:
        doc = docx.Document(docx_path)
    except Exception as e:
        return f"Error reading file: {e}"

    full_text = []
    # 尝试从段落中提取
    for p in doc.paragraphs:
        if p.text.strip():
            full_text.append(p.text.strip())
            
    # 尝试从表格中提取 (像之前的demo一样)
    for t in doc.tables:
        for r in t.rows:
            for c in r.cells:
                if c.text.strip() and c.text.strip() not in full_text:
                    full_text.append(c.text.strip())

    combined_text = "\n".join(full_text)
    
    # 使用正则定位“目的和意义”相关段落
    # 匹配 "1.2 开发目的和意义", "1.3 研究意义" 等，直到遇到下一个 "1.X" 或 "2." 或 "二、"
    pattern = r'(?:1\.\d|2\)|[一二三四五]、)?\s*(?:开发|研究)?(?:目的和意义|目的与意义|研究意义|开发目的)(.*?)(?=(?:1\.\d|2\.\d|2\)|3\)|[一二三四五]、|\n2\.|\n3\.))'
    
    # 因为有时候标题里有数字，我们做宽泛搜索
    matches = re.findall(pattern, combined_text, re.DOTALL | re.IGNORECASE)
    
    if matches:
        # 找到最长的一个匹配，通常是正文
        longest_match = max(matches, key=len).strip()
        # 清洗一下残留的换行和过长的不可见字符
        return re.sub(r'\n+', '\n', longest_match)
    
    # 备用方案：如果没匹配到标准的结构，尝试直接找关键字
    if "意义" in combined_text:
        lines = combined_text.split('\n')
        extracting = False
        result = []
        for line in lines:
            if re.search(r'(目的和意义|研究意义|目的与意义)', line):
                extracting = True
                continue
            if extracting:
                if re.match(r'^(\d\.\d|\d\)|[一二三]、|2\.)', line.strip()):
                    break
                result.append(line.strip())
        if result:
            return "\n".join(result).strip()

    return "未找到相关内容"

def main():
    target_dir = r"E:\git_download\papers-please--main\papers-please--main\开题报告"
    output_file = r"skills/history/extracted_purposes.md"
    
    docx_files = glob.glob(os.path.join(target_dir, "**", "*.docx"), recursive=True)
    
    if not docx_files:
        print(f"在 {target_dir} 及其子目录下未找到 .docx 文件。")
        return

    with open(output_file, 'w', encoding='utf-8') as out_f:
        out_f.write("# 开题报告“开发目的和意义”大汇总\n\n")
        
        for idx, file_path in enumerate(docx_files, 1):
            filename = os.path.basename(file_path)
            print(f"Processing {idx}/{len(docx_files)}: {filename}")
            
            content = extract_purpose_and_significance(file_path)
            
            out_f.write(f"## 文档 {idx}: {filename}\n")
            out_f.write(f"**文件路径**: `{file_path}`\n\n")
            out_f.write(f"> {content}\n\n")
            out_f.write("---\n\n")

    print(f"提取完成！结果已保存在 {output_file}")

if __name__ == "__main__":
    main()
