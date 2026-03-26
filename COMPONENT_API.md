# NewsNow 移动友好 UI 组件 API 参考

## 快速开始

### 从 MainLayout 开始
```tsx
import { MainLayout } from '~/components/layout'

// 在根路由中使用
function RootComponent() {
  return (
    <>
      <Header />
      <MainLayout />
      <Toast />
      <SearchBar />
    </>
  )
}
```

---

## 组件深入指南

### 1. MainLayout（主容器）

**路径:** `src/components/layout/main-layout.tsx`

**用途:** 整合所有布局组件的顶级容器

**Props:** 无

**使用状态：**
- `selectedSourceIDAtom` - 当前选中的平台
- `sidebarOpenAtom` - 侧边栏开关状态

**示例：**
```tsx
import { MainLayout } from '~/components/layout'

export function App() {
  return <MainLayout />
}
```

**响应式行为：**
- **移动 (< 768px):**
  - Sidebar 隐藏，显示抽屉
  - 显示菜单按钮
  - 紧凑布局

- **桌面 (≥ 768px):**
  - Sidebar 始终显示
  - 隐藏菜单按钮
  - 宽敞布局

---

### 2. Sidebar（左侧导航栏）

**路径:** `src/components/layout/sidebar.tsx`

**用途:** 显示平台列表，允许选择平台

**Props:** 无

**使用状态：**
```tsx
const [selectedSourceID, setSelectedSourceID] = useAtom(selectedSourceIDAtom)
const [sidebarOpen, setSidebarOpen] = useAtom(sidebarOpenAtom)
```

**外观：**
```
┌─────────────────┐
│ 新浪微博        │  <- 图标 + 名称 + 副标题
│ (热门/实时)     │
├─────────────────┤
│ 知乎            │
│ (精选)          │
├─────────────────┤
│ 头条            │
│ (推荐)          │
└─────────────────┘

选中项高亮，其他项为纯文本
```

**样式定制：**
```tsx
// 选中项的颜色来自 sources 配置中的 color 字段
// 例如 weibo 的 color="red"，则选中时为红色背景/文本

const source = sources[sourceId]
// bg-红色-500/20  <- 浅色背景
// text-红色-600   <- 深色文本
```

**事件处理：**
```tsx
const handlePlatformSelect = (id: SourceID) => {
  setSelectedSourceID(id)
  
  if (window.innerWidth < 768) {
    setSidebarOpen(false)  // 移动端自动关闭抽屉
  }
}
```

**性能注意：**
- 使用 `useCallback` 避免重新渲染
- 平台列表过滤掉 `disabled` 和 `redirect` 的源

---

### 3. MobileDrawer（移动抽屉）

**路径:** `src/components/layout/drawer.tsx`

**用途:** 移动设备上的侧边栏抽屉

**Props:** 无（完全由 `sidebarOpenAtom` 控制）

**特性：**
- Framer Motion 动画（300ms）
- 半透明背景（黑色 50% 透明）
- 内嵌 Sidebar 组件
- 点击背景或关闭按钮关闭

**动画配置：**
```tsx
// 进入动画
initial={{ x: "-100%" }}
animate={{ x: 0 }}

// 退出动画
exit={{ x: "-100%" }}

// 过渡
transition={{ type: "tween", duration: 0.3 }}
```

**控制抽屉：**
```tsx
// 打开
setSidebarOpen(true)

// 关闭
setSidebarOpen(false)

// 点击背景自动关闭
onClick={() => setSidebarOpen(false)}
```

---

### 4. NewsListView（新闻列表视图）

**路径:** `src/components/layout/news-list-view.tsx`

**Props:**
```tsx
interface NewsListViewProps {
  sourceId: SourceID  // 平台ID，如 "zhihu", "weibo"
}
```

**用途:** 显示单个平台的新闻列表

**结构：**
```
┌──────────────────────────────┐
│ [图标] 知乎 | 精选            │ <- 头部（平台信息）
│ (2 小时前更新)                │
├──────────────────────────────┤
│ ✓ 🔄 ⭐                      │ <- 操作按钮
├──────────────────────────────┤
│ 1. 标题文字 [🔥热度100]     │ <- 热榜列表项
│ 2. 另一个标题文字 [评论50]   │
│ ...                          │
└──────────────────────────────┘
```

**使用示例：**
```tsx
import { NewsListView } from '~/components/layout'

function MyComponent() {
  const sourceId = 'zhihu' as SourceID
  
  return <NewsListView sourceId={sourceId} />
}
```

**列表类型自动识别：**
```tsx
if (sources[sourceId].type === "hottest") {
  return <NewsListHot items={data.items} ... />  // 排名列表
} else {
  return <NewsListTimeline items={data.items} ... />  // 时间线列表
}
```

#### 4.1 热榜列表（NewsListHot）

用于排名热榜类型的平台（如知乎、微博热搜）

**外观：**
```
1️⃣ 第一名新闻标题文字
   ↓ -2  排名变化

2️⃣ 第二名新闻标题文字
   💬 评论数

3️⃣ 第三名新闻标题文字
   🔥 热度指数

4️⃣ 其他排名...
```

**排名徽章样式：**
- 第 1 名：金色 (yellow-400 → yellow-500)
- 第 2 名：银色 (gray-300 → gray-400)
- 第 3 名：铜色 (orange-400 → orange-500)
- 其他：根据来源颜色动态生成

**排名变化提示：**
```tsx
// 📍 green 表示名次提升
// 📍 red 表示名次下降

<DiffNumber diff={3} />  // ↑ 3
<DiffNumber diff={-2} /> // ↓ 2
```

#### 4.2 时间线列表（NewsListTimeline）

用于实时/时间线类型的平台

**外观：**
```
─ 2小时前 [评论]
  新闻标题文字...

─ 1小时前
  另一个新闻标题文字...

─ 30分钟前 [热度100]
  更多新闻...
```

**时间线点样式：**
- 圆形点（3x3 像素）
- 颜色来自平台配置
- 竖线分隔各项（border-l）

**辅助信息：**
```tsx
// 时间戳
<NewsUpdatedTime date={item.pubDate} />

// 额外信息（来自 item.extra）
<ExtraInfo item={item} />  // "评论50" 或图标
```

---

### 5. 数据加载和缓存

**查询配置：**
```tsx
const { data, isFetching, isError } = useQuery({
  queryKey: ["source", sourceId],
  queryFn: async ({ queryKey }) => {
    const id = queryKey[1] as SourceID
    const response = await myFetch(`/s?id=${id}`)
    return response
  },
  placeholderData: prev => prev,    // 使用前一个数据作为占位符
  staleTime: Infinity,              // 不自动重新验证
  refetchOnMount: false,            // 挂载时不重新获取
})
```

**缓存管理：**
```tsx
const cacheSources = new Map<SourceID, SourceResponse>()
const refetchSources = new Set<SourceID>()

// 调用 refresh 函数刷新平台数据
refresh(sourceId)

// 数据会被缓存，避免重复请求
if (cacheSources.has(id)) {
  return cacheSources.get(id)
}
```

---

## 状态管理详细指南

### 使用 Jotai Atoms

#### selectedSourceIDAtom
```tsx
// 读取
const sourceId = useAtomValue(selectedSourceIDAtom)

// 写入
const [sourceId, setSourceId] = useAtom(selectedSourceIDAtom)
setSourceId('weibo')

// 默认值
初始值: 'zhihu'
```

#### sidebarOpenAtom
```tsx
// 读取
const isOpen = useAtomValue(sidebarOpenAtom)

// 写入
const [isOpen, setIsOpen] = useAtom(sidebarOpenAtom)

// 切换
setIsOpen(prev => !prev)

// 默认值
初始值: false（关闭）
```

---

## 样式定制指南

### 自定义 Sidebar 颜色

**配置来源：** `shared/sources.ts`

```tsx
const sources = {
  zhihu: {
    color: 'blue',           // ← 这个值用于样式
    name: '知乎',
    // ...
  },
  weibo: {
    color: 'red',
    name: '新浪微博',
    // ...
  },
}

// 在 Sidebar 中使用
className={$(
  isSelected
    ? `bg-${source.color}-500/20 text-${source.color}-600`
    : 'text-gray-600'
)}
```

**支持的颜色：** UNO/Tailwind 调色板中的所有颜色
- blue, red, green, yellow, orange, purple, pink, cyan, ...
- 强度：-50, -100, -200, ..., -900

---

## 响应式设计细节

### 断点定义
```
md: 768px (≥ 768px 时应用 md 前缀样式)
lg: 1024px
xl: 1280px
```

### 常见响应式模式
```tsx
// 尺寸随屏幕调整
w-6 h-6 md:w-10 md:h-10

// 间距调整
gap-2 md:gap-3

// 隐藏/显示
hidden md:flex        // 移动隐藏，桌面显示
md:hidden             // 桌面隐藏，移动显示

// 字体大小
text-sm md:text-base

// 填充
px-4 md:px-6
py-3 md:py-4

// 行数限制
line-clamp-2 md:line-clamp-3
```

---

## 性能优化技巧

### 1. 虚拟滚动优化
```tsx
const ref = useRef<HTMLAnchorElement>(null)
const inView = useInView(ref, { 
  once: true,           // 仅触发一次
  margin: "50px"        // 提前 50px 开始加载
})

if (!inView) {
  return <div ref={ref} className="h-16" />  // 占位符
}

// inView 时才渲染实际内容
<a ref={ref} ... >
  {item.title}
</a>
```

### 2. 避免不必要的重新渲染
```tsx
// 使用 useCallback 稳定函数引用
const handleSelect = useCallback((id) => {
  setSelectedSourceID(id)
}, [setSelectedSourceID])

// 使用 key 强制重新渲染（切换平台）
<NewsListView 
  sourceId={selectedSourceID} 
  key={selectedSourceID}  // ← 关键！
/>
```

### 3. 独立滚动区域
```tsx
// 使用 flex-1 和 overflow-hidden 创建独立滚动容器
<div className="flex-1 overflow-hidden">
  <OverlayScrollbar className="overflow-y-auto">
    {/* 内容 */}
  </OverlayScrollbar>
</div>
```

---

## 常见问题（FAQ）

### Q1: 如何改变初始选中的平台？
**A:** 修改 `atoms/index.ts` 中的默认值：
```tsx
export const selectedSourceIDAtom = atom<SourceID>("weibo")  // 改为微博
```

### Q2: 如何禁用某个平台？
**A:** 在 `shared/pre-sources.ts` 中设置 `disable: true`：
```tsx
weibo: {
  disable: true,  // 被禁用
  name: '新浪微博',
}
```

### Q3: 如何持久化用户的平台选择？
**A:** 使用 `atomWithStorage`：
```tsx
import { atomWithStorage } from 'jotai/utils'

export const selectedSourceIDAtom = atomWithStorage<SourceID>(
  'selectedSourceID',
  'zhihu'
)
```

### Q4: 如何为特定平台自定义列表样式？
**A:** 在 `NewsListView` 中添加条件逻辑：
```tsx
if (sourceId === 'zhihu') {
  return <CustomZhihuList items={items} />
}

return <NewsListHot items={items} ... />
```

### Q5: 如何改变抽屉的动画速度？
**A:** 修改 `drawer.tsx` 中的 transition：
```tsx
transition={{ type: "tween", duration: 0.5 }}  // 500ms
```

---

## 扩展和定制

### 添加自定义平台列表视图
```tsx
// 在 NewsListView 中
if (sourceId === 'custom-platform') {
  return <CustomPlatformView data={data} />
}

const CustomPlatformView = ({ data }: { data: SourceResponse }) => {
  return (
    <div>
      {/* 自定义 HTML */}
    </div>
  )
}
```

### 添加平台搜索功能
```tsx
// 在 Sidebar 中添加搜索框
const [searchTerm, setSearchTerm] = useState('')

const filteredPlatforms = platformList.filter(id =>
  sources[id].name.includes(searchTerm)
)

// 渲染过滤后的列表
{filteredPlatforms.map(id => (...))}
```

### 添加快捷键支持
```tsx
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'm' && e.ctrlKey) {  // Ctrl+M 打开菜单
      setSidebarOpen(prev => !prev)
    }
  }
  
  window.addEventListener('keydown', handleKeyDown)
  return () => window.removeEventListener('keydown', handleKeyDown)
}, [])
```

---

## 调试技巧

### 检查当前选中的平台
打开浏览器控制台：
```js
// 如果使用了 jotai devtools，可以看到实时状态
// 或者在代码中添加
const sourceId = useAtomValue(selectedSourceIDAtom)
console.log('Current source:', sourceId)
```

### 查查看数据流
```tsx
useEffect(() => {
  console.log('Selected source changed to:', selectedSourceID)
}, [selectedSourceID])

// 在 NewsListView 中
console.log('Fetching data for:', sourceId)
```

### 测试响应式
在 Chrome DevTools 中：
1. 按 F12 打开开发者工具
2. 按 Ctrl+Shift+M 展开移动设备工具栏
3. 选择不同的设备预设（iPhone, iPad, 等）
4. 观察 Sidebar/Drawer 的显示/隐藏

---

## 总结

主要 API 表格：

| 组件 | 位置 | Props | 状态 |
|------|------|-------|------|
| MainLayout | layout/main-layout.tsx | 无 | selectedSourceID, sidebarOpen |
| Sidebar | layout/sidebar.tsx | 无 | selectedSourceID, sidebarOpen |
| MobileDrawer | layout/drawer.tsx | 无 | sidebarOpen |
| NewsListView | layout/news-list-view.tsx | sourceId | 无（内部 React Query） |
| NewsListHot | layout/news-list-view.tsx | items, sourceId, width | 无 |
| NewsListTimeline | layout/news-list-view.tsx | items, sourceId, width | 无 |

现在你已拥有完整的 API 文档！开始构建优秀的移动友好新闻应用吧 🚀
