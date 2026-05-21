import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const filename = searchParams.get('filename');

    if (!filename) {
      return NextResponse.json(
        { error: 'Missing filename parameter' },
        { status: 400 }
      );
    }

    // 构建图片文件路径：项目根目录/skills/history/李昊南_未知学号/images/
    const projectRoot = path.resolve(process.cwd(), '..');
    const imagePath = path.join(projectRoot, 'skills', 'history', '李昊南_未知学号', 'images', filename);

    console.log('Looking for image:', imagePath);

    // 检查文件是否存在
    if (!fs.existsSync(imagePath)) {
      console.error('Image not found:', imagePath);
      return NextResponse.json(
        { error: 'Image not found', filename, fullPath: imagePath },
        { status: 404 }
      );
    }

    // 读取图片文件
    const imageBuffer = fs.readFileSync(imagePath);
    const ext = path.extname(filename).toLowerCase();

    // 根据文件扩展名设置 Content-Type
    const contentTypeMap: Record<string, string> = {
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
      '.svg': 'image/svg+xml',
    };
    const contentType = contentTypeMap[ext] || 'application/octet-stream';

    return new NextResponse(imageBuffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('Error serving image:', error);
    return NextResponse.json(
      { error: 'Failed to serve image', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
