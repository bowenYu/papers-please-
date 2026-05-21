from docx2python import docx2python
import os
import shutil
import sys

def run_parser(docx_path, output_base):
    # 1. 准备目录
    if not os.path.exists(output_base):
        os.makedirs(output_base)
    
    image_dir = os.path.join(output_base, "images")
    if os.path.exists(image_dir):
        shutil.rmtree(image_dir)
    os.makedirs(image_dir)

    # 2. 提取图文
    try:
        with docx2python(docx_path, image_folder=image_dir) as doc:
            raw_text = doc.text
        
        # 3. 过滤签名图片 (Signatures typically appear after these sections)
        signature_sections = ["指导教师意见", "系审查意见", "院审查意见"]
        import re
        
        # Find the earliest occurrence of any signature section
        first_sig_pos = len(raw_text)
        for section in signature_sections:
            pos = raw_text.find(section)
            if pos != -1 and pos < first_sig_pos:
                first_sig_pos = pos
        
        # Identify images to remove
        body_text = raw_text[:first_sig_pos]
        footer_text = raw_text[first_sig_pos:]
        
        # Image patterns in docx2python: ----media/imageN.png----
        img_pattern = r"----media/(image\d+\.\w+)----"
        footer_images = re.findall(img_pattern, footer_text)
        body_images = re.findall(img_pattern, body_text)
        
        # Remove images that ONLY appear in the footer (not in the body)
        # and are likely signatures
        for img_name in footer_images:
            if img_name not in body_images:
                img_path = os.path.join(image_dir, img_name)
                if os.path.exists(img_path):
                    os.remove(img_path)
                
                # Regex to match either plain tag or tag with alt text
                # Pattern 1: ----media/imageN.png----
                # Pattern 2: ----Image alt text---->...<----media/imageN.png----
                combined_pattern = rf"(----Image alt text---->.*?<)?----media/{re.escape(img_name)}----"
                raw_text = re.sub(combined_pattern, "[已忽略签名图片]", raw_text)

        # 4. 保存原始文本供 AI 结构化
        raw_file = os.path.join(output_base, "raw_content.txt")
        with open(raw_file, 'w', encoding='utf-8') as f:
            f.write(raw_text)
            
        print(f"SUCCESS|{raw_file}|{image_dir}")
    except Exception as e:
        print(f"ERROR|{str(e)}")

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python parse_engine.py [docx_path] [output_dir]")
    else:
        run_parser(sys.argv[1], sys.argv[2])
