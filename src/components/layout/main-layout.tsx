import { useCallback, useMemo } from "react"
import { useWindowSize } from "react-use"
import { Sidebar } from "./sidebar"
import { MobileDrawer } from "./drawer"
import { NewsListView } from "./news-list-view"
import { selectedSourceIDAtom, sidebarOpenAtom } from "~/atoms"

export function MainLayout() {
  const selectedSourceID = useAtomValue(selectedSourceIDAtom)
  const [, setSidebarOpen] = useAtom(sidebarOpenAtom)
  const { width } = useWindowSize()

  // 基于窗口宽度判断是否为移动视图（md 断点 = 768px）
  const isMobileView = useMemo(() => width < 768, [width])

  const openSidebar = useCallback(() => {
    setSidebarOpen(true)
  }, [setSidebarOpen])

  return (
    <div className="flex h-full">
      {/* 桌面端侧边栏 - 始终显示 */}
      {!isMobileView && (
        <div className="w-56 flex-col border-r border-neutral-200 dark:border-neutral-800 flex">
          <Sidebar />
        </div>
      )}

      {/* 移动端侧边栏 - 抽屉模式 */}
      {isMobileView && <MobileDrawer />}

      {/* 主内容区 */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* 新闻列表内容 */}
        <div className="flex-1 overflow-hidden">
          <NewsListView sourceId={selectedSourceID} key={selectedSourceID} onOpenSourcePicker={openSidebar} />
        </div>
      </div>
    </div>
  )
}
