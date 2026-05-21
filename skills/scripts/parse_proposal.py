import docx
import os
import re

def parse_docx(file_path, structure_file):
    doc = docx.Document(file_path)
    
    # 1. 读取目标结构
    with open(structure_file, 'r', encoding='utf-8') as f:
        target_structure = [line.strip() for line in f if line.strip()]

    # 2. 提取元数据
    meta = {"学校": "计算机与信息工程学院", "姓名": "", "学号": "", "指导教师": "", "题目": "基于STM32的智能教室灯光实现与设计"}
    # ... (元数据提取保持不变)

    # 3. 提取全文
    big_text = ""
    for t in doc.tables:
        for r in t.rows:
            for c in r.cells:
                if "1.课题背景" in c.text or "1)课题来源" in c.text:
                    big_text = c.text
                    break
    
    # 4. 定义【严格顺序导航规则】
    # 使用正则表达式匹配文档中实际出现的标题格式
    # 格式通常为: 1)课题来源, 3）研究现状, 1）基本内容, 2）预期效果, 1）设计方案, 2）技术路线
    nav_rules = [
        {"id": "1.1 所选课题的来源", "regex": r"1[)）]\s*课题来源|课题来源"}, 
        {"id": "1.2 开发目的和意义", "regex": r"开发目的和意义|目的和意义"}, 
        {"id": "1.3 国内外现状", "regex": r"3[)）]\s*研究现状|国内外现状"}, 
        {"id": "2.1 基本内容", "regex": r"1[)）]\s*基本内容|基本内容"}, 
        {"id": "2.2 预期设计效果", "regex": r"2[)）]\s*预期效果|预期设计效果|预期达成"}, 
        {"id": "3.2 设计方案", "regex": r"1[)）]\s*设计方案|设计方案"}, 
        {"id": "3.3 技术路线或实现方法步骤", "regex": r"2[)）]\s*技术路线|实现方法步骤"}, 
        {"id": "4. 设计进度安排", "regex": r"4\.设计进度安排|设计进度安排"},
        {"id": "5. 参考文献", "regex": r"5\.参考文献|参考文献"}
    ]

    # 5. 在全文中定位这些导航点的【绝对位置】
    found_anchors = []
    last_pos = 0
    for rule in nav_rules:
        # 在上一个找到的位置之后搜索，确保顺序
        match = re.search(rule["regex"], big_text[last_pos:])
        if match:
            actual_pos = last_pos + match.start()
            found_anchors.append({
                "id": rule["id"],
                "start": actual_pos,
                "end_header": last_pos + match.end()
            })
            last_pos = last_pos + match.end()

    # 6. 根据导航点物理切分内容
    content_map = {s: "" for s in target_structure}
    for i in range(len(found_anchors)):
        start = found_anchors[i]["end_header"]
        end = found_anchors[i+1]["start"] if i+1 < len(found_anchors) else len(big_text)
        
        content = big_text[start:end].strip()
        # 清洗：去掉末尾可能残余的下一节标题前缀（如 "2.开发设计"）
        content = re.sub(r'[\d\.锛堼锛塢\s]+$', '', content)
        content_map[found_anchors[i]["id"]] = content

    # 7. 生成 Markdown
    md = ["---"]
    for k, v in meta.items():
        md.append(f"{k}: {v or '空'}")
    md.append("---\n")
    
    for section in target_structure:
        # 跳过无内容的父章节
        if re.match(r'^\d\.\s', section) and not content_map.get(section):
            continue
            
        md.append(f"## {section}")
        text = content_map.get(section, "").strip()
        if text:
            # 图片占位
            text = re.sub(r'(鍥炩\s*\d+\.\d+|鍥炩\s*\d+\.\d+)', r'\n\n![\1](images/placeholder.png)\n\n\1', text)
            md.append(text)
        else:
            md.append("*[未找到内容]*")
        md.append("\n")

    return "\n".join(md), meta

# 执行
docx_path = r'skills/demo/开题报告demo.docx'
struct_path = r'skills/开题报告的结构.txt'
output_dir = r'skills/history'

md_content, meta_data = parse_docx(docx_path, struct_path)
filename = "Proposal_Structured_v3.md"
with open(os.path.join(output_dir, filename), 'w', encoding='utf-8') as f:
    f.write(md_content)

print(f"解析成功！已通过顺序导航解决错位问题：{filename}")
