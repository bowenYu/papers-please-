"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Bot,
  Settings,
  Moon,
  Sun,
  X,
  Send,
  Plus,
  FileText,
  Loader2,
  CheckCircle2
} from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";

const MAX_ROWS = 6;
const ITEMS_PER_PAGE = 4;

const recentPapers = [
  { title: "基于深度学习的图像识别研究", author: "张三", pages: 12, time: "昨天", thumbnail: "/paper-thumb-1.svg" },
  { title: "物联网技术在智慧农业中的应用", author: "李四", pages: 8, time: "昨天", thumbnail: "/paper-thumb-2.svg" },
  { title: "区块链与供应链金融创新", author: "王五", pages: 15, time: "2天前", thumbnail: "/paper-thumb-3.svg" },
  { title: "新能源汽车电池管理系统设计", author: "赵六", pages: 10, time: "3天前", thumbnail: "/paper-thumb-4.svg" },
  { title: "自然语言处理在智能客服中的应用", author: "孙七", pages: 14, time: "4天前", thumbnail: "/paper-thumb-1.svg" },
  { title: "5G通信网络优化与部署策略", author: "周八", pages: 9, time: "5天前", thumbnail: "/paper-thumb-2.svg" },
  { title: "云计算架构下的微服务设计", author: "吴九", pages: 11, time: "1周前", thumbnail: "/paper-thumb-3.svg" },
  { title: "量子计算在密码学中的应用前景", author: "郑十", pages: 16, time: "1周前", thumbnail: "/paper-thumb-4.svg" },
];

export default function Home() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [inputText, setInputText] = useState("");
  const [rows, setRows] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [isReviewing, setIsReviewing] = useState(false);
  const [reviewProgress, setReviewProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const totalPages = Math.ceil(recentPapers.length / ITEMS_PER_PAGE);
  const paginatedPapers = recentPapers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isReviewing && reviewProgress < 100) {
      const timer = setTimeout(() => {
        setReviewProgress((prev) => {
          if (prev < 25) {
            return prev + Math.random() * 2 + 0.5;
          } else if (prev < 50) {
            return prev + Math.random() * 2 + 0.5;
          } else if (prev < 75) {
            return prev + Math.random() * 2 + 0.5;
          } else {
            return prev + Math.random() * 2 + 0.5;
          }
        });
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isReviewing, reviewProgress]);

  const handleSend = () => {
    if (inputText || selectedFile) {
      setIsReviewing(true);
      setReviewProgress(0);
    }
  };

  const handleBackToHome = () => {
    setIsReviewing(false);
    setReviewProgress(0);
    setInputText("");
    setSelectedFile(null);
    setRows(1);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file.name);
      setRows(2);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    if (!inputText) {
      setRows(1);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setInputText(value);

    const textarea = e.target;
    const lineHeight = 24;
    const padding = 16;
    const maxHeight = MAX_ROWS * lineHeight + padding;

    textarea.style.height = "auto";
    const scrollHeight = textarea.scrollHeight;
    const newHeight = Math.min(scrollHeight, maxHeight);
    textarea.style.height = `${newHeight}px`;

    const newRows = Math.min(MAX_ROWS, Math.max(1, Math.ceil((newHeight - padding) / lineHeight)));
    setRows(newRows);
  };

  if (!mounted) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* 顶部导航栏 */}
      <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-end px-4">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </Button>
            {!isReviewing && (
              <Button variant="ghost" size="icon" onClick={() => setSettingsOpen(!settingsOpen)}>
                <Settings className="h-5 w-5" />
              </Button>
            )}
          </div>
        </div>
      </header>

      {isReviewing ? (
        /* AI 批阅动画页面 */
        <div className="flex min-h-[calc(100vh-3.5rem)] flex-col items-center justify-center px-4 py-8">
          <div className="text-center">
            {/* 动画图标 */}
            <div className="mb-6 relative inline-flex items-center justify-center">
              {/* 进度环 */}
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  className="text-muted/20"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeDasharray={`${2 * Math.PI * 44}`}
                  strokeDashoffset={`${2 * Math.PI * 44 * (1 - reviewProgress / 100)}`}
                  strokeLinecap="round"
                  className="text-primary transition-all duration-500"
                />
              </svg>
              {/* 中心图标 */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                  {reviewProgress >= 100 ? (
                    <CheckCircle2 className="h-8 w-8 text-green-500" />
                  ) : (
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  )}
                </div>
              </div>
            </div>

            {/* 文字 */}
            <h2 className="mb-2 text-2xl font-bold">
              {reviewProgress >= 100 ? "批阅完成！" : "AI 正在批阅中..."}
            </h2>
            <p className="mb-6 text-sm text-muted-foreground">
              {reviewProgress >= 100
                ? "批阅已完成，您可以查看结果"
                : `正在分析论文内容，请稍候... ${Math.round(reviewProgress)}%`}
            </p>

            {/* 进度条 */}
            <div className="mx-auto mb-8 h-2 w-64 rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${reviewProgress}%` }}
              />
            </div>

            {/* 批阅步骤 */}
            <div className="mx-auto max-w-md space-y-3 text-left">
              <div className={`flex items-center gap-3 ${reviewProgress >= 20 ? "text-foreground" : "text-muted-foreground"}`}>
                <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs ${reviewProgress >= 20 ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                  {reviewProgress >= 20 ? "✓" : "1"}
                </div>
                <span className="text-sm">解析论文结构</span>
              </div>
              <div className={`flex items-center gap-3 ${reviewProgress >= 50 ? "text-foreground" : "text-muted-foreground"}`}>
                <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs ${reviewProgress >= 50 ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                  {reviewProgress >= 50 ? "✓" : "2"}
                </div>
                <span className="text-sm">分析内容逻辑</span>
              </div>
              <div className={`flex items-center gap-3 ${reviewProgress >= 80 ? "text-foreground" : "text-muted-foreground"}`}>
                <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs ${reviewProgress >= 80 ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                  {reviewProgress >= 80 ? "✓" : "3"}
                </div>
                <span className="text-sm">生成批阅反馈</span>
              </div>
              <div className={`flex items-center gap-3 ${reviewProgress >= 100 ? "text-foreground" : "text-muted-foreground"}`}>
                <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs ${reviewProgress >= 100 ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                  {reviewProgress >= 100 ? "✓" : "4"}
                </div>
                <span className="text-sm">输出批阅报告</span>
              </div>
            </div>

            {/* 底部按钮 */}
            <div className="mt-8 flex gap-3 justify-center">
              <Button variant="outline" onClick={handleBackToHome}>
                返回首页
              </Button>
              <Button
                disabled={reviewProgress < 100}
                className={reviewProgress < 100 ? "bg-muted text-muted-foreground hover:bg-muted" : ""}
                onClick={() => window.location.href = "/result"}
              >
                  查看批阅结果
                </Button>
              </div>
          </div>
        </div>
      ) : (
        /* 主页面 */
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept=".docx"
            className="hidden"
            onChange={handleFileSelect}
          />

          {/* 屏幕中间输入框 */}
          <div className="flex flex-col items-center justify-center px-4 py-8 pb-[300px]" style={{ minHeight: "calc(100vh - 3.5rem)" }}>
            <div className="w-full max-w-2xl">
              {/* Logo 和标题 */}
              <div className="mb-8 text-center">
                <div className="mb-3 flex items-center justify-center gap-3">
                  <Bot className="h-10 w-10 text-primary" />
                  <h1 className="text-3xl font-bold">Papers, please!</h1>
                </div>
                <p className="text-sm text-muted-foreground">
                  AI 辅助论文批阅 · 智能反馈 · 高效教学
                </p>
              </div>

              {/* 输入框 */}
              <div className={`w-full rounded-2xl border bg-card p-3 shadow-sm transition-all ${selectedFile || rows > 1 ? "" : "rounded-full"}`}>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0 rounded-full self-end mt-1.5" onClick={() => fileInputRef.current?.click()}>
                    {selectedFile ? <FileText className="h-5 w-5 text-primary" /> : <Plus className="h-5 w-5" />}
                  </Button>
                  <div className="flex-1 min-w-0">
                    {selectedFile && (
                      <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-0.5 text-xs font-medium text-primary">
                        {selectedFile}
                        <button onClick={handleRemoveFile} className="ml-1 hover:text-primary/70">
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    )}
                    <div className="flex items-end gap-2">
                      <textarea
                        ref={textareaRef}
                        className="flex-1 resize-none bg-transparent text-sm outline-none placeholder:text-muted-foreground min-w-0"
                        placeholder="上传开题报告或论文，获取详细反馈..."
                        rows={rows}
                        value={inputText}
                        onChange={handleInputChange}
                        style={{
                          minHeight: "24px",
                          lineHeight: "24px",
                          padding: rows === 1 ? "6px 0" : "4px 0",
                          height: "auto",
                          maxHeight: "120px",
                          overflowY: "auto"
                        }}
                      />
                      <Button size="icon" className="h-9 w-9 shrink-0 rounded-full self-end" onClick={handleSend}>
                        <Send className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 最近批阅 - 固定在底部 */}
          <div className="fixed bottom-0 left-0 right-0 z-40 bg-background px-4 pb-6 pt-10">
            <div className="mx-auto w-full max-w-5xl">
              <h2 className="mb-3 text-center text-xs font-medium text-muted-foreground">最近批阅</h2>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {paginatedPapers.map((paper, index) => (
                  <div
                    key={index}
                    className="group cursor-pointer rounded-lg border bg-card p-3 shadow-sm transition-all hover:shadow-md"
                  >
                    <div className="mb-2 aspect-video rounded-md bg-muted/50 overflow-hidden">
                      <img
                        src={paper.thumbnail}
                        alt={paper.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="mb-1 line-clamp-1 text-xs font-medium">{paper.title}</p>
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                      <span>{paper.author}</span>
                      <span>{paper.pages} 页 · {paper.time}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* 分页控制 */}
              {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-center gap-1.5">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="h-7 w-7 rounded-md border bg-background text-xs font-medium transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    ‹
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`h-7 w-7 rounded-md text-xs font-medium transition-colors ${
                        currentPage === page
                          ? "bg-primary text-primary-foreground"
                          : "border bg-background hover:bg-accent"
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="h-7 w-7 rounded-md border bg-background text-xs font-medium transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    ›
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 设置面板 */}
          {settingsOpen && (
            <div className="fixed top-16 right-6 z-50 w-80 rounded-lg border bg-background p-4 shadow-lg">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold">设置</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setSettingsOpen(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">主题</label>
                  <div className="flex gap-2">
                    <Button
                      variant={theme === "light" ? "default" : "outline"}
                      size="sm"
                      className="flex-1"
                      onClick={() => setTheme("light")}
                    >
                      浅色
                    </Button>
                    <Button
                      variant={theme === "dark" ? "default" : "outline"}
                      size="sm"
                      className="flex-1"
                      onClick={() => setTheme("dark")}
                    >
                      深色
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">代理设置</label>
                  <input
                    type="text"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    placeholder="输入代理地址..."
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">API Key</label>
                  <input
                    type="password"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    placeholder="输入 API Key..."
                  />
                </div>
                <Button className="w-full">保存设置</Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
