# OpenMAIC WebUI 复刻项目

仿照 OpenMAIC 项目构建的 WebUI，使用 Next.js + shadcn/ui + Tailwind CSS 技术栈。

## 🛠️ 技术栈

### 核心框架
- **Next.js**: 16.1.2
- **React**: 19.2.3
- **TypeScript**: 5.9.3
- **Node.js**: >= 20.9.0

### UI 组件
- **shadcn/ui**: 主要 UI 组件系统
- **Radix UI**: 无头组件基础
- **Lucide React**: 图标库
- **Tailwind CSS**: v4 版本

### 特色功能
- **ECharts**: 数据可视化
- **XYFlow**: 流程图/节点编辑器
- **Shiki**: 代码高亮
- **next-themes**: 主题切换（深色/浅色模式）
- **Sonner**: Toast 通知
- **Cmdk**: 命令面板

### 状态管理
- **Zustand**: 轻量状态管理
- **Immer**: 不可变数据更新
- **Dexie**: IndexedDB 封装

## 📦 环境要求

- Node.js >= 20.9.0
- pnpm >= 10.28.0

## 🚀 快速开始

### 安装依赖
```bash
cd webui
pnpm install
```

### 启动开发服务器
```bash
pnpm dev
```

访问 http://localhost:3000 查看效果。

### 构建生产版本
```bash
pnpm build
pnpm start
```

## 📁 项目结构

```
webui/
├── src/
│   ├── app/                    # Next.js App Router 页面
│   │   ├── layout.tsx          # 根布局
│   │   ├── page.tsx            # 首页
│   │   └── globals.css         # 全局样式
│   ├── components/
│   │   └── ui/                 # shadcn/ui 组件
│   └── lib/
│       └── utils.ts            # 工具函数
├── components.json             # shadcn/ui 配置
├── tailwind.config.ts          # Tailwind 配置
└── tsconfig.json               # TypeScript 配置
```

## 🎨 已安装的 UI 组件

- alert, alert-dialog
- avatar, badge
- button, card
- checkbox, collapsible
- combobox, command
- context-menu, dialog
- dropdown-menu
- input, label
- popover, progress
- scroll-area, select
- separator, slider, sonner
- switch, tabs
- textarea, tooltip

## 🔧 添加更多组件

使用 shadcn CLI 添加更多组件：

```bash
# 添加单个组件
pnpm dlx shadcn@latest add dialog

# 添加多个组件
pnpm dlx shadcn@latest add dialog select popover
```

## 📝 下一步

1. **复刻特定功能**: 根据需求选择需要复刻的 OpenMAIC 功能
2. **自定义主题**: 修改 `globals.css` 中的 CSS 变量来自定义主题
3. **添加页面**: 在 `src/app/` 目录下创建新的页面
4. **集成后端**: 根据需要集成 CopilotKit 或其他 AI 服务

## 📄 License

MIT
