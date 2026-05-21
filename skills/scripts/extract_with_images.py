from docx2python import docx2python
import os
import shutil

def extract_content_with_images(docx_path, output_dir):
    # 创建图片存放目录
    image_dir = os.path.join(output_dir, "images")
    if os.path.exists(image_dir):
        shutil.rmtree(image_dir)
    os.makedirs(image_dir)

    # 提取内容和图片
    # docx2python 会将图片提取到 html_img 目录下，我们指定到 image_dir
    with docx2python(docx_path, image_folder=image_dir) as doc:
        # 获取包含图片占位符的文本
        # docx2python 的 text 属性会包含像 ----image1.png---- 这样的标记
        full_text = doc.text
        
    return full_text

# 执行
docx_path = r'skills/demo/开题报告demo.docx'
history_dir = r'skills/history'
raw_text_with_imgs = extract_content_with_images(docx_path, history_dir)

with open(os.path.join(history_dir, 'raw_content_with_imgs.txt'), 'w', encoding='utf-8') as f:
    f.write(raw_text_with_imgs)

print(f"提取完成！图片已存至 {history_dir}/images/，原始文本（含占位符）已存至 raw_content_with_imgs.txt")
