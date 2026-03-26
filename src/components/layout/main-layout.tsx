import { Sidebar } from "./sidebar"
import { MobileDrawer } from "./drawer"
import { NewsListView } from "./news-list-view"
import { selectedSourceIDAtom, sidebarOpenAtom } from "~/atoms"
import { useCallback } from "react"
import { isMobile } from "react-device-detect"

export function MainLayout() {
  const selectedSourceID = useAtomValue(selectedSourceIDAtom)
  const [sidebarOpen, setSidebarOpen] = useAtom(sidebarOpenAtom)

  const toggleSidebar = useCallback(() => {
    setSidebarOpen(prev => !prev)
  }, [setSidebarOpen])

  return (
    <div className="flex h-full">
      {/* 桌面端侧边栏 - 始终显示 */}
      <div className="hidden md:flex md:w-48 md:flex-col md:border-r md:border-neutral-200 md:dark:border-neutral-800">
        <Sidebar />
      </div>

      {/* 移动端侧边栏 - 抽屉模式 */}
      {isMobile && <MobileDrawer />}

      {/* 主内容区 */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* 移动端头部 - 显示菜单按钮 */}
        {isMobile && (
          <div className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-800 bg-base">
            <button
              onClick={toggleSidebar}
              className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-all"
              title="菜单"
            >
              <span className="i-ph:list text-xl" />
            </button>
            <h1 className="text-lg font-bold flex-1 text-center">平台</h1>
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
