import type { SourceID } from "@shared/types"
import { metadata } from "@shared/metadata"
import { sources } from "@shared/sources"
import { selectedSourceIDAtom, sidebarOpenAtom } from "~/atoms"
import { useCallback } from "react"

export function Sidebar() {
  const [sidebarOpen, setSidebarOpen] = useAtom(sidebarOpenAtom)
  const [selectedSourceID, setSelectedSourceID] = useAtom(selectedSourceIDAtom)

  const platformList = Object.keys(sources).filter(
    id => !sources[id as SourceID].disable && !sources[id as SourceID].redirect
  ) as SourceID[]

  const handlePlatformSelect = useCallback((id: SourceID) => {
    setSelectedSourceID(id)
    // 在移动设备上选择后自动关闭侧边栏
    if (window.innerWidth < 768) {
      setSidebarOpen(false)
    }
  }, [setSelectedSourceID, setSidebarOpen])

  return (
    <aside className={$(
      "flex flex-col h-full bg-base border-r border-neutral-200 dark:border-neutral-800",
      "transition-all duration-300",
      // 移动设备上的样式
      "md:(min-w-48 w-48)",
      "w-0 md:w-48",
      sidebarOpen && "md:hidden"
    )}
    >
      <div className={$([
        "flex-1 overflow-y-auto p-4 space-y-1",
      ])}
      >
        {platformList.map((sourceId) => {
          const source = sources[sourceId]
          const isSelected = selectedSourceID === sourceId
          return (
            <button
              key={sourceId}
              onClick={() => handlePlatformSelect(sourceId)}
              className={$(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg",
                "transition-all duration-200",
                "text-left text-sm font-medium",
                isSelected
                  ? `bg-${source.color}-500/20 text-${source.color}-600 dark:text-${source.color}-400`
                  : "text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              )}
              title={source.desc}
            >
              <img
                src={`/icons/${sourceId.split("-")[0]}.png`}
                alt={source.name}
                className="w-6 h-6 rounded-full"
              />
              <div className="flex-1 min-w-0">
                <div className="truncate">{source.name}</div>
                {source.title && (
                  <div className="text-xs opacity-60 truncate">
                    {source.title}
                  </div>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </aside>
  )
}
