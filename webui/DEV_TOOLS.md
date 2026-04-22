# Next.js Dev Tools 重新启用指南

如果你不小心隐藏了 Next.js 16 的开发工具面板，可以通过以下方法恢复：

## 方法 1：键盘快捷键（推荐）
按 `Ctrl + Shift + ,`（Windows/Linux）或 `Cmd + Shift + ,`（Mac）

## 方法 2：浏览器控制台
1. 按 `F12` 打开浏览器开发者工具
2. 切换到 **Console** 标签
3. 输入以下命令并回车：
```javascript
localStorage.removeItem('nextjs-dev-tools-hidden')
```
4. 刷新页面

## 方法 3：清除所有本地存储
```javascript
localStorage.clear()
```

## 方法 4：等待 24 小时
Next.js 的 "Hide Dev Tools" 选项默认只隐藏 24 小时，之后会自动恢复。

---

## Next.js Dev Tools 功能

Next.js 16 的开发工具提供以下功能：
- 查看路由信息
- 检查 React 组件树
- 性能分析
- 服务器组件调试
- 设置面板
