# NewsNow UI 重构文档 - 移动优先响应式设计

## 概述
将 NewsNow 的 UI 从桌面导向的网格布局重构为移动优先的响应式设计。新布局采用两部分结构：左侧边栏（平台选择器）+ 主内容区（垂直新闻列表）。

---

## 核心变化概览

### 1. 布局架构变化

**旧架构：**
- 多卡片网格布局（利用 CSS Grid）
- 动态拖拽排序功能
- 每个平台一个独立的卡片
- 横向滚动（移动设备）/ 多列网格（桌面）

**新架构：**
- 两部分响应式布局：Sidebar + ContentArea
- 单一平台显示模式
- 垂直新闻列表（更好的移动体验）
- 独立的滚动区域，避免滚动冲突

---

## 新增组件

### 1. **Sidebar**（[src/components/layout/sidebar.tsx](src/components/layout/sidebar.tsx)）
显示平台列表的左侧导航栏

**特性：**
- 显示所有可用平台的垂直列表
- 每个平台项包含：图标、名称、副标题
- 当前选中平台高亮显示
- 点击平台切换内容
- 桌面端始终可见，移动端作为抽屉

**Props:**
- 无（使用全局 atom 管理状态）

**关键代码：**
```tsx
const [selectedSourceID, setSelectedSourceID] = useAtom(selectedSourceIDAtom)
const [sidebarOpen, setSidebarOpen] = useAtom(sidebarOpenAtom)

const handlePlatformSelect = useCallback((id: SourceID) => {
  setSelectedSourceID(id)
  if (window.innerWidth < 768) {
    setSidebarOpen(false)
  }
}, [setSelectedSourceID, setSidebarOpen])
```

### 2. **MobileDrawer**（[src/components/layout/drawer.tsx](src/components/layout/drawer.tsx)）
移动设备的侧边栏抽屉组件

**特性：**
- Framer Motion 动画（从左边滑入）
- 半透明背景点击关闭
- 美观的关闭按钮
- 默认隐藏，仅在移动设备注点击菜单按钮时显示

**使用技术：**
- `AnimatePresence` + `motion.div` 处理进出动画
- `md:hidden` 确保在平板设备及以上隐藏

### 3. **NewsListView**（[src/components/layout/news-list-view.tsx](src/components/layout/news-list-view.tsx)）
单平台新闻列表视图

**特性：**
- 显示选中平台的新闻列表
- 两种列表样式：
  - **热榜模式**：带排名索引（1/2/3 有特殊样式）
  - **时间线模式**：带时间戳和竖线分隔
- 动态头部（平台信息、刷新/关注按钮）
- 虚拟滚动优化（使用 `useInView` 延迟加载）
- 平滑的动画过渡

**关键组件：**

#### NewsListHot（热榜模式）
```tsx
<motion.ol className="flex flex-col gap-2 md:gap-3">
  <>排名索引（1/2/3 带特殊颜色）
  <>标题 + 额外信息（热度、评论数等）
  <>排名变化提示（向上/向下）
</>
```

#### NewsListTimeline（时间线模式）
```tsx
<motion.ol className="space-y-2 border-l-2 pl-4">
  <>时间线时间点
  <>更新时间 + 额外信息
  <>新闻标题
</>
```

### 4. **MainLayout**（[src/components/layout/main-layout.tsx](src/components/layout/main-layout.tsx)）
整合 Sidebar 和 NewsListView 的容器

**结构：**
```
MainLayout
├── 桌面 Sidebar（hidden md:flex）
├── MobileDrawer（抽屉，仅移动设备）
└── Main Content Area
    ├── 移动头部（仅移动设备）
    │  └── 菜单按钮 + 平台标题
    └── NewsListView
```

**响应式断点：**
- **移动设备 (< 768px):**
  - Sidebar 隐藏
  - 显示抽屉式菜单
  - 紧凑的头部
  
- **平板/桌面 (≥ 768px):**
  - Sidebar 始终显示
  - 完整的内容区宽度

---

## 状态管理（Atoms）

### 新增 Atoms

1. **selectedSourceIDAtom**
   ```tsx
   export const selectedSourceIDAtom = atom<SourceID>("zhihu")
   ```
   - 默认选中平台：Zhihu
   - 存储当前选中的平台 ID

2. **sidebarOpenAtom**
   ```tsx
   export const sidebarOpenAtom = atom<boolean>(false)
   ```
   - 控制移动端侧边栏的显示/隐藏状态
   - 移动端点击平台后自动关闭

### 保留的 Atoms
- `currentColumnIDAtom` - 用于支持旧的栏目视图（兼容现有代码）
- `focusSourcesAtom` - 用户关注的平台
- `currentSourcesAtom` - 当前栏目下的平台列表

---

## 样式设计

### 设计原则
1. **移动优先** - 先为小屏设计，然后扩展到大屏
2. **深色模式支持** - 所有颜色使用 `dark:` 前缀
3. **UnoCSS** - 使用 UnoCSS（兼容 TailwindCSS 语法）

### 关键样式类

#### Sidebar 样式
```scss
// 选中状态
bg-${source.color}-500/20 text-${source.color}-600 dark:text-${source.color}-400

// 未选中状态
text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800
```

#### 新闻卡片样式
```scss
// 背景
bg-neutral-50 dark:bg-neutral-900/50

// 悬停效果
hover:bg-neutral-100 dark:hover:bg-neutral-800

// 排名徽章颜色
第1名: from-yellow-400 to-yellow-500    // 金
第2名: from-gray-300 to-gray-400       // 银
第3名: from-orange-400 to-orange-500   // 铜
其他:  动态颜色（来自来源配置）
```

### 响应式设计

```tsx
// 头部
px-4 md:px-6         // 移动端 16px，桌面端 24px
py-3 md:py-4         // 移动端 12px，桌面端 16px
text-lg md:text-xl   // 移动端更小的字体

// 内容区
gap-2 md:gap-3       // 较小的间距 -> 正常间距
line-clamp-2 md:line-clamp-3  // 限制行数
w-6 h-6 md:w-10 md:h-10       // 更小的图标
```

---

## 数据流向

### 平台切换流程
```
用户点击 Sidebar 中的平台
    ↓
setSelectedSourceID(sourceId)
    ↓
selectedSourceIDAtom 更新
    ↓
MainLayout 的 useAtomValue 重新获取
    ↓
key={selectedSourceID} 强制重新渲染 NewsListView
    ↓
NewsListView 调用 useQuery 获取该平台的数据
    ↓
显示新闻列表
```

### 数据缓存
- 使用 Map 缓存已加载的平台数据
- 避免重复 API 调用
- 保留原有的 refetchSources 和 cacheSources 逻辑

---

## 动画和过渡

### 使用的动画库
- **Framer Motion** - 作为主要动画库
- **UnoCSS Transition** - 作为补充的 CSS 过渡

### 关键动画

1. **抽屉进出** - Sidebar Drawer
```tsx
initial={{ x: "-100%" }}
animate={{ x: 0 }}
exit={{ x: "-100%" }}
transition={{ type: "tween", duration: 0.3 }}
```

2. **列表项进入** - NewsListView
```tsx
initial={{ opacity: 0, y: 10 }}
animate={{ opacity: 1, y: 0 }}
transition={{ staggerChildren: 0.05 }}
```

3. **排名变化提示** - DiffNumber
```tsx
initial={{ opacity: 0, y: -15 }}
animate={{ opacity: 0.5, y: -7 }}
exit={{ opacity: 0, y: -15 }}
duration: 5000ms 后消失
```

---

## 性能优化

### 1. 虚拟滚动优化
使用 `useInView` 从 Framer Motion：
```tsx
const inView = useInView(ref, { once: true, margin: "50px" })
```
- 延迟加载列表项，仅在进入视口时渲染
- 减少 DOM 节点数量

### 2. 独立滚动区域
- NewsListView 使用 OverlayScrollbar（自定义滚动条）
- 避免主页面滚动冲突
- 更好的移动体验

### 3. Key 强制重新渲染
```tsx
<NewsListView sourceId={selectedSourceID} key={selectedSourceID} />
```
- 切换平台时正确清理前一个平台的数据
- 避免状态混乱

---

## 路由结构

### 保留旧路由（向后兼容）
- `/__root.tsx` - 根层布局
- `/index.tsx` - 空组件（由 MainLayout 接管）
- `/c/$column.tsx` - 栏目视图（保留但不使用）

### URL Handle
- 当前设计中，URL 不反映选中的平台
- 如需要 SEO / 书签支持，可扩展为：`/source/:sourceId`

---

## 代码质量

### TypeScript 支持
- 所有组件完整的类型定义
- `SourceID` 类型检查
- Props 接口明确定义

### React 最佳实践
- 使用函数组件 + Hooks（无类组件）
- `useCallback` 避免不必要的重新渲染
- `useAtomValue` 精确订阅状态

### 可维护性
- 清晰的组件划分
- 单一职责原则
- 充分的注释和文档

---

## 文件结构

```
src/components/layout/
├── index.ts                 # 导出所有布局组件
├── sidebar.tsx              # 左侧导航栏
├── drawer.tsx               # 移动端抽屉
├── main-layout.tsx          # 主布局容器
└── news-list-view.tsx       # 新闻列表视图
    ├── NewsListView
    ├── NewsListHot（排名模式）
    ├── NewsListTimeline（时间线模式）
    └── 辅助组件

src/atoms/index.ts
├── selectedSourceIDAtom     # 新增：选中的平台
├── sidebarOpenAtom          # 新增：侧边栏状态
└── ... (保留旧的 atoms)

src/routes/
├── __root.tsx               # 更新：使用新布局
└── index.tsx                # 简化：由 MainLayout 接管
```

---

## 使用示例

### 切换平台
```tsx
const [selectedSourceID, setSelectedSourceID] = useAtom(selectedSourceIDAtom)

// 切换到新浪微博
setSelectedSourceID("weibo")
```

### 切换侧边栏
```tsx
const [sidebarOpen, setSidebarOpen] = useAtom(sidebarOpenAtom)

// 打开侧边栏
setSidebarOpen(true)

// 关闭侧边栏
setSidebarOpen(false)

// 切换
setSidebarOpen(prev => !prev)
```

---

## 浏览器兼容性

- ✅ Chrome/Edge (Chromium) 最新两个版本
- ✅ Firefox 最新两个版本
- ✅ Safari 14+
- ✅ 移动浏览器（iOS Safari, Chrome Mobile）

---

## 后续改进建议

### 1. URL 路由支持
```
/source/zhihu
/source/weibo
/source/toutiao?sort=hot
```
启用书签和分享功能

### 2. 持久化用户偏好
```tsx
const selectedSourceIDAtom = atomWithStorage<SourceID>(
  'selectedSourceID', 
  'zhihu'
)
```

### 3. 快速切换快捷键
```tsx
// Alt + 1/2/3... 快速切换平台
useEffect(() => {
  const handleKeyPress = (e: KeyboardEvent) => {
    if (e.altKey && e.key >= '1' && e.key <= '9') {
      // 切换对应的平台
    }
  }
  window.addEventListener('keydown', handleKeyPress)
}, [])
```

### 4. 平台搜索过滤
在 Sidebar 中添加搜索框，快速查找平台

### 5. 国际化 (i18n)
将硬编码的中文字符串提取到 i18n 配置

---

## 测试清单

- [ ] 在移动设备上（< 320px）测试
- [ ] 在平板设备上（768px - 1024px）测试
- [ ] 在桌面设备上（> 1024px）测试
- [ ] 测试深色模式切换
- [ ] 测试侧边栏打开/关闭
- [ ] 测试平台切换（数据加载）
- [ ] 测试刷新功能
- [ ] 测试列表滚动（不影响页面）
- [ ] 测试移动端触摸交互
- [ ] 测试网络错误处理

---

## 总结

这次重构将 NewsNow 从一个桌面优先的多卡片网格布局转变为移动优先的两部分响应式布局。新设计提供了：

✅ **更好的移动体验** - 垂直列表，易于滚动和阅读
✅ **清晰的导航** - 专用侧边栏/抽屉用于平台选择
✅ **响应式设计** - 完美适配从手机到桌面的各种屏幕尺寸
✅ **性能优化** - 虚拟滚动和智能数据缓存
✅ **保持兼容** - 保留原有的 API 和数据获取逻辑
✅ **优雅动画** - Framer Motion 提供的平滑过渡
✅ **代码质量** - TypeScript + React 最佳实践
