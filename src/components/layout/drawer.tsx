import { sidebarOpenAtom } from "~/atoms"
import { Sidebar } from "./sidebar"
import { AnimatePresence, motion } from "framer-motion"

export function MobileDrawer() {
  const [sidebarOpen, setSidebarOpen] = useAtom(sidebarOpenAtom)

  return (
    <AnimatePresence>
      {sidebarOpen && (
        <>
          {/* 半透明背景 */}
          <motion.div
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
            className="fixed left-0 top-0 bottom-0 z-50 md:hidden bg-base w-64 border-r border-neutral-200 dark:border-neutral-800"
          >
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-800">
                <span className="font-bold">平台</span>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg"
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
