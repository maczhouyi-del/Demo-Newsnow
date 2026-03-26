# NewsNow 移动友好 UI - 快速开始指南

> 新的响应式布局已完成！这份指南将帮助你快速上手。

---

## 📋 目录

1. [什么改变了](#什么改变了)
2. [快速开始](#快速开始)
3. [核心特性](#核心特性)
4. [文件结构](#文件结构)
5. [下一步](#下一步)

---

## 什么改变了

### 架构演进

**之前：** 多卡片网格布局（桌面优先）
```
┌─────────────────────────────────────────┐
│  Header                                 │
├─────────────────────────────────────────┤
│  [知乎卡片]  [微博卡片]  [头条卡片]     │
│  [小红书卡片] [B站卡片]  [抖音卡片]     │
│  ... (网格布局，多行多列)               │
└─────────────────────────────────────────┘
```

**现在：** 两部分响应式布局（移动优先）
```
移动设备 (< 768px):
┌──────────────────┐
│ 🍔 | 平台          │ <- 菜单+标题
├──────────────────┤
│                  │
│  知乎 热榜列表   │ <- 垂直新闻列表
│  1. 标题...      │
│  2. 标题...      │
│  3. 标题...      │
│  ...             │
├──────────────────┤

[点击菜单 🍔 打开侧边栏]
┌─────────────────┐
│ × 平台           │
├─────────────────┤
│ 知乎              │
│ 微博              │
│ 头条              │
│ ...              │
└─────────────────┘

桌面设备 (≥ 768px):
┌──────────────────────────────────────┐
│ Header                               │
├──────────────────────────────────────┤
│ 平台        │  选中平台的新闻列表      │
│ ─────      │  1. 标题...             │
│ 知乎        │  2. 标题...             │
│ 微博        │  3. 标题...             │
│ 头条        │  ...                   │
│ ...        │                        │
└──────────────────────────────────────┘
```

---

## 快速开始

### 1. 检查文件是否已创建

新创建的文件：
```
✅ src/components/layout/
   ├── index.ts                 # 导出所有组件
   ├── sidebar.tsx              # 左侧导航栏
   ├── drawer.tsx               # 移动抽屉
   ├── main-layout.tsx          # 主布局容器
   └── news-list-view.tsx       # 新闻列表视图
```

修改的文件：
```
✅ src/atoms/index.ts           # 添加新 atoms
✅ src/routes/__root.tsx        # 使用新布局
✅ src/routes/index.tsx         # 简化
```

文档：
```
✅ REFACTOR_GUIDE.md            # 重构概述和设计
✅ COMPONENT_API.md             # 组件 API 参考
✅ IMPLEMENTATION_GUIDE.md      # 实现细节和最佳实践
✅ QUICK_START.md               # 本文件
```

### 2. 运行开发服务器

```bash
npm run dev
```

打开浏览器前往 `http://localhost:5173`

### 3. 测试响应式布局

**在浏览器中：**
- 按 `F12` 打开开发者工具
- 按 `Ctrl+Shift+M` (Windows/Linux) 或 `Cmd+Shift+M` (macOS) 启用移动视图
- 在设备模拟器中切换不同的屏幕尺寸

**手动测试：**
- 缩小浏览器窗口到 < 768px 宽度，测试移动布局
- 选择菜单 (🍔) 打开侧边栏
- 点击平台名称切换内容
- 展开浏览器到 ≥ 768px，测试桌面布局

---

## 核心特性

### ✨ 移动优先设计
- 从手机屏幕优化，扩展到平板和桌面
- 优化的触摸交互
- 快速加载和响应

### 📱 响应式侧边栏
```
移动端: 抽屉式菜单（点击菜单 🍔 打开）
桌面端: 始终可见的侧边栏
```

### 📰 垂直新闻列表
- 两种格式：热榜（带排名）和时间线（带时间）
- 虚拟滚动优化性能
- 独立滚动区域

### ⚡ 性能优化
- 数据缓存（避免重复请求）
- 虚拟滚动（只渲染可见项）
- 占位符数据（避免 UI 闪烁）

### 🎨 深色模式支持
```
自动应用系统主题
或通过菜单手动切换
```

### 💫 平滑动画
```
抽屉滑动、列表淡入、排名变化提示
全部使用 Framer Motion
```

---

## 文件结构

### 新增组件

```
src/components/layout/
├── index.ts
│   导出: Sidebar, MobileDrawer, NewsListView, MainLayout
│
├── sidebar.tsx
│   - 平台列表显示
│   - 当前平台高亮
│   - 点击切换平台
│
├── drawer.tsx
│   - 移动设备侧边栏（滑出效果）
│   - 包含 Sidebar 组件
│   - 点击背景或按钮关闭
│
├── main-layout.tsx
│   - 整合 Sidebar + ContentArea
│   - 响应式布局逻辑
│   - 移动菜单按钮
│
└── news-list-view.tsx
    - 单平台新闻列表
    - NewsListHot (热榜模式，带排名)
    - NewsListTimeline (时间线模式，带时间)
    - 虚拟滚动优化
    - 刷新/关注功能
```

### 修改的文件

```
src/atoms/index.ts
└── 新增两个 atoms:
    - selectedSourceIDAtom: 当前选中的平台
    - sidebarOpenAtom: 侧边栏开关状态

src/routes/__root.tsx
└── 使用新的 MainLayout 组件替代原有结构

src/routes/index.tsx
└── 简化为空组件（由 MainLayout 接管）
```

---

## 核心概念

### 1. 状态管理

**选中的平台：**
```tsx
const [selectedSourceID, setSelectedSourceID] = 
  useAtom(selectedSourceIDAtom)

// 切换平台
setSelectedSourceID('weibo')
```

**侧边栏状态：**
```tsx
const [sidebarOpen, setSidebarOpen] = 
  useAtom(sidebarOpenAtom)

// 打开/关闭
setSidebarOpen(prev => !prev)
```

### 2. 响应式工作流

```
用户改变窗口大小
    ↓
UNO CSS 媒体查询生效
    ↓
hidden md:flex 等类名应用不同样式
    ↓
同一个组件树，不同的 UI 呈现
```

### 3. 数据流

```
选择平台 (Sidebar)
    ↓
setSelectedSourceID(id)
    ↓
selectedSourceIDAtom 更新
    ↓
MainLayout 收到更新
    ↓ (强制重新渲染，使用 key)
NewsListView 重新挂载
    ↓
useQuery 触发 queryFn
    ↓
调用 API: /s?id=<sourceId>
    ↓
显示新闻列表
```

---

## 常用操作

### 修改默认选中的平台

编辑 `src/atoms/index.ts`:
```tsx
// 改为：
export const selectedSourceIDAtom = atom<SourceID>("weibo")
```

### 禁用某个平台

编辑 `shared/pre-sources.ts`:
```tsx
weibo: {
  disable: true,  // 添加此行
  name: '新浪微博',
  // ...
}
```

### 改变侧边栏宽度

编辑 `src/components/layout/main-layout.tsx`:
```tsx
// 在 md 断点处的宽度：
md:w-48  // 改为你想要的宽度，如 md:w-56 (224px)
```

### 改变动画速度

编辑 `src/components/layout/drawer.tsx`:
```tsx
transition={{ type: "tween", duration: 0.3 }}
// 改为：
transition={{ type: "tween", duration: 0.5 }}  // 更慢
```

---

## 浏览器开发者工具技巧

### 检查响应式布局

1. 打开 DevTools: `F12`
2. 点击 Device Toggle: `Ctrl+Shift+M`
3. 选择设备预设或自定义宽度

### 调试动画

1. DevTools > Performance 标签
2. 记录一次交互
3. 观察帧率和哪些元素重新绘制

### 检查 React 状态

1. 安装 React DevTools 扩展
2. DevTools > Components/Profiler 标签
3. 选择组件，观察 props 和 state

### 验证 TypeScript

在项目根目录运行：
```bash
npm run typecheck
```

确保没有类型错误。

---

## 测试清单

### 移动设备测试 (< 320px)

- [ ] Sidebar 隐藏，显示菜单按钮
- [ ] 点击菜单 🍔 打开侧边栏
- [ ] Sidebar 作为抽屉从左边滑入
- [ ] 点击背景关闭抽屉
- [ ] 选择平台，列表内容改变
- [ ] 新闻列表可以垂直滚动
- [ ] 头部不随着新闻列表滚动（粘性）

### 平板设备测试 (768px - 1024px)

- [ ] Sidebar 出现在左边
- [ ] 菜单按钮消失
- [ ] 列表占据右侧区域
- [ ] 两边都可以独立操作

### 桌面设备测试 (> 1024px)

- [ ] Sidebar 保持 192px 宽度
- [ ] 内容区域充分利用剩余空间
- [ ] 悬停效果正常工作
- [ ] 深色模式切换正确显示

### 功能测试

- [ ] 刷新按钮能重新加载数据
- [ ] 关注按钮能切换收藏状态
- [ ] 列表项点击打开原链接
- [ ] 网络错误显示错误提示
- [ ] 加载中显示加载提示

### 性能测试

- [ ] 首次加载时间 < 3 秒
- [ ] 平台切换时间 < 1 秒（使用缓存）
- [ ] 列表滚动帧率 > 50fps
- [ ] 没有内存泄漏（DevTools Memory 标签检查）

---

## 常见问题

### Q: 为什么切换平台时列表闪烁？
**A:** 这可能是占位符数据配置不对。检查 `NewsListView` 中的 `placeholderData` 选项。

### Q: 移动菜单按钮为什么不显示？
**A:** 检查窗口宽度是否 < 768px。在 DevTools 中启用移动视图。

### Q: 深色模式显示不正确？
**A:** 确保在使用颜色时包含 `dark:` 前缀，如 `text-neutral-600 dark:text-neutral-400`。

### Q: 如何持久化用户选择？
**A:** 修改 `atoms/index.ts`，使用 `atomWithStorage` 替代 `atom`。

### Q: 列表性能太慢？
**A:** 虚拟滚动已经启用。如果仍然慢，可以增加 `useInView` 的 margin 值。

---

## 下一步

### 立即可做的改进

1. **URL 支持** - 使用 TanStack Router 添加 `/source/:sourceId` 路由
2. **持久化** - 使用 localStorage 保存用户偏好
3. **搜索** - 在 Sidebar 中添加平台搜索框
4. **快捷键** - 添加 `Alt+1/2/3` 快速切换平台
5. **国际化** - 提取硬编码的中文字符串到 i18n 文件

### 可选的高级功能

1. **平台自定义** - 允许用户调整平台顺序
2. **主题定制** - 允许用户改变颜色主题
3. **分析** - 追踪用户交互和阅读时间
4. **推荐** - 基于阅读历史推荐新闻
5. **离线支持** - 缓存新闻供离线阅读

---

## 获取帮助

### 文档快速链接

| 文档 | 用途 |
|------|------|
| [REFACTOR_GUIDE.md](REFACTOR_GUIDE.md) | 了解重构概观和设计决策 |
| [COMPONENT_API.md](COMPONENT_API.md) | API 参考和组件用法 |
| [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md) | 实现细节和最佳实践 |

### 代码位置速查

| 需要修改什么 | 编辑哪个文件 |
|-----------|-----------|
| 默认平台 | `src/atoms/index.ts` |
| Sidebar 样式 | `src/components/layout/sidebar.tsx` |
| 新闻列表样式 | `src/components/layout/news-list-view.tsx` |
| 响应式断点 | `vite.config.ts` (UNO 配置) |
| 整体布局 | `src/components/layout/main-layout.tsx` |

---

## 总结

✅ **重构完成！** NewsNow 现在有了：
- 📱 移动优先的响应式设计
- 🎯 清晰的平台选择导航
- 📰 优化的垂直新闻列表
- ⚡ 完整的性能优化
- 💫 流畅的动画效果

🚀 **准备好了吗？** 
1. 运行 `npm run dev`
2. 打开 http://localhost:5173
3. 在移动视图中测试
4. 享受新的用户体验！

如有问题或建议，查看文档或检查代码注释！
