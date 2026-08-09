import { AnimatePresence, motion } from "framer-motion"
import { useEffect } from "react"
import { Sidebar } from "./sidebar"
import { sidebarOpenAtom } from "~/atoms"

export function MobileDrawer() {
  const [sidebarOpen, setSidebarOpen] = useAtom(sidebarOpenAtom)

  useEffect(() => {
    if (!sidebarOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSidebarOpen(false)
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [setSidebarOpen, sidebarOpen])

  return (
    <AnimatePresence>
      {sidebarOpen && (
        <>
          {/* 半透明背景 */}
          <motion.button
            type="button"
            aria-label="关闭平台选择"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
          />
          {/* 侧边栏 */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            className="fixed left-0 top-0 bottom-0 z-50 md:hidden bg-base w-64 border-r border-slate-200"
            role="dialog"
            aria-modal="true"
            aria-label="选择新闻平台"
          >
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between p-4 border-b border-slate-200">
                <span className="font-bold">平台</span>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="h-10 w-10 flex items-center justify-center hover:bg-slate-100 rounded-lg"
                  aria-label="关闭平台选择"
                >
                  <span className="i-ph:x text-xl" />
                </button>
              </div>
              <Sidebar />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
