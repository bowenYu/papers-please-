import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const studentId = decodeURIComponent(searchParams.get('studentId') || '李昊南_未知学号');
    const version = searchParams.get('version') || 'v1';

    // 构建原始内容文件路径
    const projectRoot = path.resolve(process.cwd(), '..');
    const originalFilePath = path.join(projectRoot, 'skills', 'history', studentId, `${version}_原始内容.md`);

    // 读取文件内容
    const content = fs.readFileSync(originalFilePath, 'utf-8');

    return NextResponse.json({ content });
  } catch (error) {
    console.error('Error reading original content:', error);
    return NextResponse.json(
      { error: 'Failed to get original content', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}