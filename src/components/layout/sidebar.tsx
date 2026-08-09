import type { SourceID } from "@shared/types"
import { sources } from "@shared/sources"
import { useCallback, useMemo, useState } from "react"
import { selectedSourceIDAtom, sidebarOpenAtom } from "~/atoms"

export function Sidebar() {
  const [, setSidebarOpen] = useAtom(sidebarOpenAtom)
  const [selectedSourceID, setSelectedSourceID] = useAtom(selectedSourceIDAtom)
  const [query, setQuery] = useState("")

  const platformList = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()
    return (Object.keys(sources) as SourceID[]).filter((id) => {
      const source = sources[id]
      if (source.disable || source.redirect) return false
      if (!normalizedQuery) return true
      return [source.name, source.title, source.desc, id]
        .filter(Boolean)
        .some(value => value!.toLocaleLowerCase().includes(normalizedQuery))
    })
  }, [query])

  const handlePlatformSelect = useCallback((id: SourceID) => {
    setSelectedSourceID(id)
    // 在移动设备上选择后自动关闭侧边栏
    if (window.innerWidth < 768) {
      setSidebarOpen(false)
    }
  }, [setSelectedSourceID, setSidebarOpen])

  return (
    <aside
      className={$(
        "flex flex-col h-full bg-base border-r border-slate-200",
        "transition-all duration-300",
        // Keep full width in drawer on mobile, fixed width on desktop.
        "w-full md:(min-w-56 w-56)",
      )}
      aria-label="新闻平台"
    >
      <div className="p-3 border-b border-slate-200 bg-white/75">
        <label htmlFor="source-search" className="sr-only">搜索新闻平台</label>
        <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 ring-1 ring-slate-200 focus-within:ring-primary-300">
          <span className="i-ph:magnifying-glass text-slate-400" aria-hidden="true" />
          <input
            id="source-search"
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="搜索平台"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </div>
      </div>
      <div className={$([
        "flex-1 overflow-y-auto p-4 space-y-1",
      ])}
      >
        {platformList.map((sourceId) => {
          const source = sources[sourceId]
          const isSelected = selectedSourceID === sourceId
          return (
            <button
              type="button"
              key={sourceId}
              onClick={() => handlePlatformSelect(sourceId)}
              aria-pressed={isSelected}
              className={$(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg",
                "transition-all duration-200",
                "text-left text-sm font-medium",
                isSelected
                  ? `bg-${source.color}-500/15 text-${source.color}-700`
                  : "text-slate-600 hover:bg-slate-100",
              )}
              title={source.desc}
            >
              <span className="w-7 h-7 flex items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-slate-200 flex-shrink-0 overflow-hidden">
                <img
                  src={`/icons/${sourceId.split("-")[0]}.png`}
                  alt={source.name}
                  className="w-6 h-6 rounded-full"
                  onError={(e) => {
                    e.currentTarget.src = "/icons/default.png"
                  }}
                />
              </span>
              <div className="flex-1 min-w-0">
                <div className="truncate">{source.name}</div>
                {source.title && (
                  <div className="text-xs text-slate-600 truncate">
                    {source.title}
                  </div>
                )}
              </div>
            </button>
          )
        })}
        {platformList.length === 0 && (
          <p className="px-3 py-8 text-center text-sm text-slate-500" role="status">没有匹配的平台</p>
        )}
      </div>
    </aside>
  )
}
