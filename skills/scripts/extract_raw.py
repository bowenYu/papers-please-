import docx
import os

def extract_raw_text(file_path):
    doc = docx.Document(file_path)
    lines = []
    
    # 按顺序遍历文档元素
    for block in doc.element.body:
        if block.tag.endswith('p'): # 段落
            p = docx.text.paragraph.Paragraph(block, doc)
            if p.text.strip():
                lines.append(f"[P] {p.text.strip()}")
        elif block.tag.endswith('tbl'): # 表格
            t = docx.table.Table(block, doc)
            for row in t.rows:
                row_data = [cell.text.strip().replace("\n", " ") for cell in row.cells]
                lines.append(f"[T] {' | '.join(row_data)}")
                
    return "\n".join(lines)

# 执行
docx_path = r'skills/demo/开题报告demo.docx'
raw_text = extract_raw_text(docx_path)

with open('skills/history/raw_content.txt', 'w', encoding='utf-8') as f:
    f.write(raw_text)

print("原始文字提取完成，已保存至 skills/history/raw_content.txt")
