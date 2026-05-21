import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(request: NextRequest) {
  console.log('Review API called');

  try {
    const searchParams = request.nextUrl.searchParams;
    const studentName = searchParams.get('studentName') || '李昊南';
    const studentId = searchParams.get('studentId') || '[待补充]';
    const version = searchParams.get('version') || 'v1';

    console.log('Params:', studentName, studentId, version);

    // 构建评审意见文件路径
    const projectRoot = path.resolve(process.cwd(), '..');
    const reviewFilePath = path.join(projectRoot, 'outputs', `${studentName}_${studentId}_评审意见_${version}.md`);

    console.log('Reading review file:', reviewFilePath);

    // 读取文件内容
    const content = fs.readFileSync(reviewFilePath, 'utf-8');

    // 解析学生信息
    let studentInfo = {
      studentName: '李昊南',
      studentId: '[待补充]',
      major: '物联网工程',
      advisor: '[待补充]',
      title: '基于STM32的智能教室灯光实现与设计',
      reviewDate: '2026年5月8日',
    };

    const nameMatch = content.match(/\*\*学生姓名\*\*:\s*(.+?)\s*\r?\n/);
    const idMatch = content.match(/\*\*学\s*号\*\*:\s*(.+?)\s*\r?\n/);
    const majorMatch = content.match(/\*\*专\s*业\*\*:\s*(.+?)\s*\r?\n/);
    const advisorMatch = content.match(/\*\*指导教师\*\*:\s*(.+?)\s*\r?\n/);
    const titleMatch = content.match(/\*\*题目名称\*\*:\s*(.+?)\s*\r?\n/);
    const dateMatch = content.match(/\*\*评审日期\*\*:\s*(.+?)\s*\r?\n/);

    if (nameMatch) studentInfo.studentName = nameMatch[1].trim();
    if (idMatch) studentInfo.studentId = idMatch[1].trim();
    if (majorMatch) studentInfo.major = majorMatch[1].trim();
    if (advisorMatch) studentInfo.advisor = advisorMatch[1].trim();
    if (titleMatch) studentInfo.title = titleMatch[1].trim();
    if (dateMatch) studentInfo.reviewDate = dateMatch[1].trim();

    // 解析总体评价
    const overallEvaluationMatch = content.match(/## 总体评价\s*\r?\n\s*(.+?)(?=\r?\n\r?\n##|\r?\n---)/s);
    const overallEvaluation = overallEvaluationMatch ? overallEvaluationMatch[1].trim() : '';

    // 解析详细评审意见
    const sections: any[] = [];
    const sectionsMatch = content.match(/## 详细评审意见([\s\S]+?)(?=\r?\n## 问题统计|$)/);

    if (sectionsMatch) {
      const sectionsContent = sectionsMatch[1];

      // 找到所有主章节标题的位置（只匹配 ### 不匹配 ####）
      const mainSectionHeaders: Array<{title: string; index: number}> = [];
      const mainSectionRegex = /(^|\r?\n)###\s+(.+?)\r?\n/g;
      let match;
      while ((match = mainSectionRegex.exec(sectionsContent)) !== null) {
        mainSectionHeaders.push({
          title: match[2].trim(),
          index: match.index + match[1].length, // 调整索引到 ### 的开始位置
        });
      }

      // 为每个主章节提取内容
      for (let i = 0; i < mainSectionHeaders.length; i++) {
        const currentHeader = mainSectionHeaders[i];
        const nextHeader = mainSectionHeaders[i + 1];

        const startIndex = currentHeader.index + currentHeader.title.length + 6; // +6 for "### " and "\r\n"
        const endIndex = nextHeader ? nextHeader.index : sectionsContent.length;

        const sectionContent = sectionsContent.substring(startIndex, endIndex);
        const items: any[] = [];

        // 在章节内容中查找所有问题项（不管是否有 subsections）
        const itemPattern = /(?:\r?\n|^)\*\*([🔴🟡🟢✅]?\s*(.+?))\*\*\r?\n\s*-?\s*\*\*原文位置\*\*:\s*(.+?)\r?\n\s*-?\s*\*\*问题描述\*\*:\s*(.+?)\r?\n(?:\s*-?\s*\*\*为什么有问题\*\*:\s*(.+?)\r?\n)?\s*-?\s*\*\*修改思路\*\*:\s*(.+?)(?=\r?\n\*\*|\r?\n---|\r?\n###|$)/gs;

        let itemMatch;
        let itemIndex = 0;
        while ((itemMatch = itemPattern.exec(sectionContent)) !== null) {
          if (itemIndex >= itemPattern.lastIndex) {
            break;
          }
          itemIndex = itemPattern.lastIndex;

          const icon = itemMatch[1];
          const title = itemMatch[2];
          const location = itemMatch[3];
          const description = itemMatch[4];
          const reason = itemMatch[5] || '';
          const suggestion = itemMatch[6];

          let type = 'info';
          if (icon.includes('🔴') || icon.includes('严重') || icon.includes('Critical')) type = 'critical';
          else if (icon.includes('🟡') || icon.includes('建议') || icon.includes('Warning')) type = 'warning';
          else if (icon.includes('🟢') || icon.includes('轻微')) type = 'info';
          else if (icon.includes('✅') || icon.includes('优点')) type = 'success';

          items.push({
            type,
            title: title.trim(),
            location: location.trim(),
            description: description.trim(),
            reason: reason.trim(),
            suggestion: suggestion.trim(),
          });
        }

        if (items.length > 0) {
          sections.push({
            id: String(sections.length + 1),
            title: currentHeader.title,
            items,
          });
        }
      }
    }

    // 解析问题统计
    const statistics: any[] = [];
    const statsMatch = content.match(/## 问题统计\s*\r?\n\s*(.+?)(?=\r?\n---|\r?\n##|$)/s);
    if (statsMatch) {
      const statsContent = statsMatch[1];
      const lines = statsContent.split(/\r?\n/).filter(l => l.includes('|'));
      for (const line of lines) {
        const parts = line.split('|').map(p => p.trim()).filter(p => p);
        if (parts.length >= 2 && !parts[0].includes('类别')) {
          const label = parts[0].replace(/[🔴🟡🟢✅]/g, '').trim();
          const count = parseInt(parts[1], 10);
          let type = 'info';
          if (parts[0].includes('🔴') || parts[0].includes('严重')) type = 'critical';
          else if (parts[0].includes('🟡') || parts[0].includes('建议')) type = 'warning';
          else if (parts[0].includes('🟢') || parts[0].includes('轻微')) type = 'info';
          else if (parts[0].includes('✅') || parts[0].includes('优点')) type = 'success';

          statistics.push({ label, count, type });
        }
      }
    }

    // 解析修改建议优先级
    const priorities: string[] = [];
    const prioritiesMatch = content.match(/## 修改建议优先级\s*\r?\n\s*(.+?)(?=\r?\n---|\r?\n##|$)/s);
    if (prioritiesMatch) {
      const prioritiesContent = prioritiesMatch[1];
      const priorityLines = prioritiesContent.split(/\r?\n/).filter(l => l.match(/^\d+\./));
      for (const line of priorityLines) {
        const cleaned = line.replace(/^\d+\.\s*/, '').trim();
        if (cleaned) {
          priorities.push(cleaned);
        }
      }
    }

    const reviewData = {
      ...studentInfo,
      overallEvaluation,
      sections,
      statistics,
      priorities,
    };

    console.log('Returning review data with', reviewData.sections.length, 'sections and', sections.reduce((sum, s) => sum + s.items.length, 0), 'total items');
    return NextResponse.json(reviewData);
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Failed to get review data', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
