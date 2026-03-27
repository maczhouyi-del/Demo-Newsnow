import { Sidebar } from "./sidebar"
import { MobileDrawer } from "./drawer"
import { NewsListView } from "./news-list-view"
import { selectedSourceIDAtom, sidebarOpenAtom } from "~/atoms"
import { useCallback, useMemo } from "react"
import { useWindowSize } from "react-use"

export function MainLayout() {
  const selectedSourceID = useAtomValue(selectedSourceIDAtom)
  const [, setSidebarOpen] = useAtom(sidebarOpenAtom)
  const { width } = useWindowSize()

  // 基于窗口宽度判断是否为移动视图（md 断点 = 768px）
  const isMobileView = useMemo(() => width < 768, [width])

  const toggleSidebar = useCallback(() => {
    setSidebarOpen(prev => !prev)
  }, [setSidebarOpen])

  return (
    <div className="flex h-full">
      {/* 桌面端侧边栏 - 始终显示 */}
      {!isMobileView && (
        <div className="w-48 flex-col border-r border-neutral-200 dark:border-neutral-800 flex">
          <Sidebar />
        </div>
      )}

      {/* 移动端侧边栏 - 抽屉模式 */}
      {isMobileView && <MobileDrawer />}

      {/* 移动端悬浮菜单按钮 - 强可见性 */}
      <button
        onClick={toggleSidebar}
        className="md:hidden fixed left-4 bottom-8 z-60 w-16 h-16 flex items-center justify-center rounded-full bg-blue-600 text-white shadow-xl ring-3 ring-blue-200 hover:bg-blue-700 transition-all"
        title="切换平台"
        aria-label="切换平台"
      >
        <span className="i-ph:list text-3xl" />
      </button>

      {/* 主内容区 */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* 移动端头部 - 显示菜单按钮 */}
        {isMobileView && (
          <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-white/90 backdrop-blur-sm">
            <button
              onClick={toggleSidebar}
              className="p-2.5 rounded-lg bg-blue-600 text-white shadow-md ring-2 ring-blue-200 hover:bg-blue-700 transition-all"
              title="菜单"
            >
              <span className="i-ph:list text-xl" />
            </button>
            <h1 className="text-lg font-bold flex-1 text-center">公众号:AI通识馆</h1>
            <div className="w-10" />
          </div>
        )}

        {/* 新闻列表内容 */}
        <div className="flex-1 overflow-hidden">
          <NewsListView sourceId={selectedSourceID} key={selectedSourceID} />
        </div>
      </div>
    </div>
  )
}
