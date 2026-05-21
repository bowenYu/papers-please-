"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ArrowLeft,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Info,
  AlertCircle,
  Clock,
  User,
  GraduationCap,
  Calendar,
  BookOpen,
  Lightbulb,
  TrendingUp,
  Edit,
  Trash2,
  Save,
  Undo2
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";

export default function ResultPage() {
  const [expandedSection, setExpandedSection] = useState<string | null>("1");
  const [originalDocument, setOriginalDocument] = useState<string>("");
  const [reviewData, setReviewData] = useState<any>(null);

  // 编辑和删除状态
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [editingData, setEditingData] = useState<any>(null);
  const [deletedItems, setDeletedItems] = useState<Set<string>>(new Set());

  // 问题严重程度选择
  const [selectedSeverity, setSelectedSeverity] = useState<string>('critical');

  // 自定义 Markdown 渲染组件
  const markdownComponents: Components = {
    // 自定义标题组件，保留 ## 和 ### 符号
    h1: ({ children }) => (
      <h1 className="text-xl font-bold mt-6 mb-3">
        <span className="text-gray-400 font-mono"># </span>{children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="text-lg font-bold mt-6 mb-3">
        <span className="text-gray-400 font-mono">## </span>{children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-base font-bold mt-5 mb-3">
        <span className="text-gray-400 font-mono">### </span>{children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="text-sm font-bold mt-4 mb-2">
        <span className="text-gray-400 font-mono">#### </span>{children}
      </h4>
    ),
    // 自定义有序列表组件
    ol: ({ children, className, start }) => (
      <ol className={`list-decimal list-inside space-y-2 ${className}`} start={start}>{children}</ol>
    ),
    // 自定义列表项组件
    li: ({ children, className }) => (
      <li className={className}>{children}</li>
    ),
    // 自定义段落组件，确保段落之间有空行，并处理参考文献
    p: ({ children }) => {
      const childText = String(children);
      // 检查是否是参考文献项（以数字+点开头）
      const isRefItem = /^\d+\./.test(childText);
      if (isRefItem) {
        return <p className="text-sm leading-relaxed mb-2 pl-4">{children}</p>;
      }
      return <p className="text-sm leading-relaxed mb-4">{children}</p>;
    },
    // 自定义图片组件
    img: ({ src, alt }) => (
      <img
        src={src}
        alt={alt}
        className="max-w-full h-auto rounded-lg border my-4"
      />
    ),
    // 自定义表格组件
    table: ({ children }) => (
      <div className="overflow-x-auto my-4">
        <table className="min-w-full border-collapse text-sm">
          {children}
        </table>
      </div>
    ),
    th: ({ children }) => (
      <th className="border border-gray-300 px-4 py-2 bg-gray-50 font-semibold text-left">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="border border-gray-300 px-4 py-2">
        {children}
      </td>
    ),
  };

  // 动态获取原文内容
  useEffect(() => {
    const fetchData = async () => {
      try {
        const studentId = "李昊南_未知学号";
        const version = "v1";

        // 并行获取原文和评审意见
        try {
          const [originalRes, reviewRes] = await Promise.all([
            fetch(`/api/original?studentId=${encodeURIComponent(studentId)}&version=${version}`),
            fetch(`/api/review?studentName=李昊南&studentId=${encodeURIComponent('[待补充]')}&version=${encodeURIComponent('v1')}`)
          ]);

          console.log('API responses received:', originalRes.status, reviewRes.status);

          const originalData = await originalRes.json();
          const reviewData = await reviewRes.json();

          console.log('Review data received:', reviewData);

          // 处理原文
          console.log('Original data content:', originalData.content ? 'Has content' : 'No content');
          if (originalData.content) {
            let processedContent = originalData.content;

            // 处理图片路径：将 images/image1.png 转换为 /api/images?filename=image1.png
            processedContent = processedContent.replace(
              /!\[([^\]]*)\]\(images\/([^)]+)\)/g,
              '![$1](/api/images?filename=$2)'
            );

            console.log('Processed content length:', processedContent.length);
            setOriginalDocument(processedContent);
          }

          // 处理评审意见
          if (reviewData) {
            setReviewData(reviewData);
          }
        } catch (error) {
          console.error("获取数据失败:", error);

          // 如果API失败，使用测试数据作为后备
          const testReviewData = {
            studentName: "李昊南",
            studentId: "[待补充]",
            major: "物联网工程",
            advisor: "[待补充]",
            title: "基于STM32的智能教室灯光实现与设计",
            reviewDate: "2026年5月7日",
            overallEvaluation: "该开题报告选题具有较强的现实意义，紧扣节能减排与智慧校园建设热点。文档结构完整，图文并茂，展示了初步的系统构思。然而，作为一份学术性的开题报告，该文在学术严谨性、逻辑连贯性以及文献综述的深度方面存在多处严重硬伤。主要表现为：目的论述沦为功能堆砌，国内外现状缺乏批判性分析且文献陈旧，技术方案与技术路线概念混淆。必须进行大幅度修正以符合学术规范。",
            sections: [
              {
                id: "1",
                title: "课题背景",
                items: [
                  {
                    type: "critical",
                    title: "课题来源类型缺失",
                    location: "1.1 节全段",
                    description: "仅论述了'为什么要做'（选题依据），未交代该课题的'户口'来源。",
                    reason: "课题来源必须明确是'导师科研项目'、'企业委托课题'还是'学生自拟'。缺乏来源说明会导致评审专家质疑课题的工程背景支撑和真实可靠性。",
                    suggestion: "明确补充一段说明课题的实际获取路径。若是自拟，请说明是基于何种竞赛或社会实践需求。"
                  }
                ]
              }
            ],
            statistics: [
              { label: "严重问题", count: 9, type: "critical" },
              { label: "建议改进", count: 2, type: "warning" },
              { label: "轻微问题", count: 1, type: "info" },
              { label: "优点肯定", count: 2, type: "success" }
            ],
            priorities: []
          };

          setReviewData(testReviewData);
          setOriginalDocument("原文加载失败，请检查API是否正常工作。");
        }
      } catch (error) {
        console.error("获取数据失败:", error);
        setOriginalDocument("无法加载内容");
      }
    };

    fetchData();
  }, []);

  const getIssueIcon = (type: string) => {
    switch (type) {
      case "critical":
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case "success":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      default:
        return <Info className="h-4 w-4 text-blue-500" />;
    }
  };

  const getIssueBadge = (type: string) => {
    switch (type) {
      case "critical":
        return <Badge variant="destructive">严重问题</Badge>;
      case "warning":
        return <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20">建议改进</Badge>;
      case "success":
        return <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/20">优点肯定</Badge>;
      default:
        return <Badge variant="outline">轻微问题</Badge>;
    }
  };

  const getStatColor = (type: string) => {
    switch (type) {
      case "critical":
        return "text-red-500";
      case "warning":
        return "text-yellow-500";
      case "success":
        return "text-green-500";
      default:
        return "text-blue-500";
    }
  };

  const scrollToSection = (id: string) => {
    setExpandedSection(id);
    setTimeout(() => {
      const element = document.getElementById(`section-${id}`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 100);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* 顶部导航栏 */}
      <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="container flex h-14 items-center px-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="ml-4 flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <h1 className="text-lg font-semibold">批阅结果</h1>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {!reviewData ? (
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">加载中...</p>
          </div>
        ) : (
          <>
            {/* 学生信息卡片 */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <User className="h-3.5 w-3.5" />
                  <span>学生姓名</span>
                </div>
                <p className="font-medium">{reviewData.studentName}</p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>学号</span>
                </div>
                <p className="font-medium">{reviewData.studentId}</p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>专业</span>
                </div>
                <p className="font-medium">{reviewData.major}</p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <User className="h-3.5 w-3.5" />
                  <span>指导教师</span>
                </div>
                <p className="font-medium">{reviewData.advisor}</p>
              </div>
              <div className="space-y-1 col-span-2">
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <FileText className="h-3.5 w-3.5" />
                  <span>题目</span>
                </div>
                <p className="font-medium truncate" title={reviewData.title}>{reviewData.title}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1.5 text-sm text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <span>评审日期: {reviewData.reviewDate}</span>
            </div>
          </CardContent>
        </Card>

        {/* 总体评价 */}
        <Card className="mb-6 border-primary/20 bg-primary/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-primary" />
              总体评价
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed whitespace-pre-line">{reviewData.overallEvaluation}</p>
          </CardContent>
        </Card>

        {/* 问题统计 */}
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">AI发现的问题统计</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {reviewData.statistics.map((stat, idx) => (
                <div key={idx} className="flex flex-col items-center p-4 rounded-lg bg-muted/50">
                  <span className={`text-3xl font-bold ${getStatColor(stat.type)}`}>{stat.count}</span>
                  <span className="text-xs text-muted-foreground text-center mt-1">{stat.label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 详细评审意见 - 左右分栏 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 左侧：原文 */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5 text-muted-foreground" />
                原文
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px] pr-4">
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  {originalDocument ? (
                    <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                      {originalDocument}
                    </ReactMarkdown>
                  ) : (
                    <p className="text-muted-foreground">加载中...</p>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* 右侧：评审意见 */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-orange-500" />
                详细评审意见
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px] pr-4">
                <div className="space-y-4">
              {reviewData.sections.map((section) => (
                <div key={section.id} id={`section-${section.id}`} className="border rounded-lg overflow-hidden">
                  <button
                    onClick={() => setExpandedSection(expandedSection === section.id ? null : section.id)}
                    className="w-full flex items-center justify-between p-4 bg-muted/30 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary/10 text-primary text-sm font-bold">
                        {section.id}
                      </div>
                      <span className="font-medium">{section.title}</span>
                      <Badge variant="secondary">{section.items.length} 项</Badge>
                    </div>
                    <span className="text-muted-foreground">
                      {expandedSection === section.id ? "收起" : "展开"}
                    </span>
                  </button>
                  {expandedSection === section.id && (
                    <div className="p-4 space-y-4 border-t bg-background">
                      {section.items.map((item, itemIdx) => {
                        const itemKey = `${section.id}-${itemIdx}`;
                        const isDeleted = deletedItems.has(itemKey);
                        const isEditing = editingItem === itemKey;

                        return (
                          <div key={itemIdx} className="space-y-3">
                            <div className={`flex items-start gap-3 ${isDeleted ? 'opacity-50' : ''}`}>
                              <div className="mt-0.5">{getIssueIcon(item.type)}</div>
                              <div className="flex-1 space-y-2">
                                <div className="flex items-center gap-2 flex-wrap">
                                  {getIssueBadge(item.type)}
                                  <span className={`font-medium ${isDeleted ? 'line-through text-muted-foreground' : ''}`}>{item.title}</span>
                                  <div className="flex gap-2 ml-auto">
                                    {isEditing ? (
                                      <>
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => setEditingItem(null)}
                                        >
                                          <Undo2 className="h-3 w-3 mr-1" />
                                          取消
                                        </Button>
                                        <Button
                                          size="sm"
                                          onClick={() => {
                                            // 保存修改
                                            if (editingData) {
                                              const updatedSections = reviewData.sections.map((s: any) => {
                                                if (s.id === section.id) {
                                                  return {
                                                    ...s,
                                                    items: s.items.map((i: any, idx: number) => {
                                                      if (idx === itemIdx) {
                                                        return { ...i, ...editingData };
                                                      }
                                                      return i;
                                                    })
                                                  };
                                                }
                                                return s;
                                              });
                                              setReviewData({ ...reviewData, sections: updatedSections });
                                              setEditingItem(null);
                                              setEditingData(null);
                                            }
                                          }}
                                        >
                                          <Save className="h-3 w-3 mr-1" />
                                          保存
                                        </Button>
                                      </>
                                    ) : (
                                      <>
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => {
                                            setEditingItem(itemKey);
                                            setEditingData({
                                              title: item.title,
                                              location: item.location,
                                              description: item.description,
                                              reason: item.reason,
                                              suggestion: item.suggestion
                                            });
                                          }}
                                        >
                                          <Edit className="h-3 w-3 mr-1" />
                                          修改
                                        </Button>
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => {
                                            const newDeletedItems = new Set(deletedItems);
                                            if (newDeletedItems.has(itemKey)) {
                                              newDeletedItems.delete(itemKey);
                                            } else {
                                              newDeletedItems.add(itemKey);
                                            }
                                            setDeletedItems(newDeletedItems);
                                          }}
                                        >
                                          <Trash2 className="h-3 w-3 mr-1" />
                                          {isDeleted ? '恢复' : '删除'}
                                        </Button>
                                      </>
                                    )}
                                  </div>
                                </div>

                                {isEditing ? (
                                  <div className="pl-4 space-y-3 text-sm bg-muted/50 p-4 rounded-lg">
                                    <div>
                                      <span className="font-medium">位置：</span>
                                      <input
                                        type="text"
                                        value={editingData.location}
                                        onChange={(e) => setEditingData({ ...editingData, location: e.target.value })}
                                        className="ml-2 px-2 py-1 rounded border bg-background w-full"
                                      />
                                    </div>
                                    <div>
                                      <span className="font-medium text-muted-foreground">问题描述：</span>
                                      <textarea
                                        value={editingData.description}
                                        onChange={(e) => setEditingData({ ...editingData, description: e.target.value })}
                                        className="mt-1 px-2 py-1 rounded border bg-background w-full min-h-20"
                                      />
                                    </div>
                                    <div>
                                      <span className="font-medium text-muted-foreground">为什么有问题：</span>
                                      <textarea
                                        value={editingData.reason}
                                        onChange={(e) => setEditingData({ ...editingData, reason: e.target.value })}
                                        className="mt-1 px-2 py-1 rounded border bg-background w-full min-h-20"
                                      />
                                    </div>
                                    <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/10">
                                      <span className="font-medium text-blue-600 flex items-center gap-1">
                                        <Lightbulb className="h-3.5 w-3.5" />
                                        修改思路：
                                      </span>
                                      <textarea
                                        value={editingData.suggestion}
                                        onChange={(e) => setEditingData({ ...editingData, suggestion: e.target.value })}
                                        className="mt-1 px-2 py-1 rounded border bg-background w-full min-h-20"
                                      />
                                    </div>
                                  </div>
                                ) : (
                                  <div className="pl-4 space-y-2 text-sm">
                                    <div className="text-muted-foreground">
                                      <span className="font-medium">位置：</span>
                                      <code className="bg-muted px-1.5 py-0.5 rounded text-xs">{item.location}</code>
                                    </div>

                                    <div>
                                      <span className="font-medium text-muted-foreground">问题描述：</span>
                                      <p className={`mt-1 ${isDeleted ? 'line-through text-muted-foreground' : ''}`}>{item.description}</p>
                                    </div>

                                    <div>
                                      <span className="font-medium text-muted-foreground">为什么有问题：</span>
                                      <p className={`mt-1 ${isDeleted ? 'line-through text-muted-foreground' : ''}`}>{item.reason}</p>
                                    </div>

                                    <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/10">
                                      <span className="font-medium text-blue-600 flex items-center gap-1">
                                        <Lightbulb className="h-3.5 w-3.5" />
                                        修改思路：
                                      </span>
                                      <p className={`mt-1 text-blue-900/80 dark:text-blue-100/80 ${isDeleted ? 'line-through text-muted-foreground' : ''}`}>{item.suggestion}</p>
                                    </div>

                                    {item.hasImage && item.imageSrc && (
                                      <div className="mt-3">
                                        <p className="text-xs text-muted-foreground mb-2">相关图片：</p>
                                        <img
                                          src={item.imageSrc}
                                          alt={item.title}
                                          className="rounded-lg border max-w-full h-auto"
                                        />
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                            {itemIdx < section.items.length - 1 && <Separator />}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
              </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* 底部操作 */}
        <div className="mt-6 flex justify-center gap-4">
          <Link href="/">
            <Button variant="outline" size="lg">
              <ArrowLeft className="mr-2 h-4 w-4" />
              返回首页
            </Button>
          </Link>
          <Button size="lg">
            保存
          </Button>
          <Button size="lg">
            分享报告
          </Button>
          <Button size="lg">
            导出报告
          </Button>
        </div>
          </>
        )}
      </div>
    </div>
  );
}
