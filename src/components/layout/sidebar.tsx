import type { SourceID } from "@shared/types"
import { sources } from "@shared/sources"
import { useCallback, useEffect, useMemo, useState } from "react"
import { selectedSourceIDAtom, sidebarOpenAtom } from "~/atoms"

type PlatformCategoryID = "finance" | "tech" | "entertainment" | "china" | "world" | "other"

const platformCategories: { id: PlatformCategoryID, name: string }[] = [
  { id: "finance", name: "财经类" },
  { id: "tech", name: "技术类" },
  { id: "entertainment", name: "娱乐类" },
  { id: "china", name: "国内资讯" },
  { id: "world", name: "国际资讯" },
  { id: "other", name: "其他平台" },
]

const entertainmentSourceIDs = new Set<SourceID>([
  "douyin",
  "hupu",
  "bilibili-hot-search",
  "douban",
  "steam",
  "qqvideo-tv-hotsearch",
  "iqiyi-hot-ranklist",
])

function getPlatformCategory(sourceID: SourceID): PlatformCategoryID {
  if (entertainmentSourceIDs.has(sourceID)) return "entertainment"

  const column = sources[sourceID].column
  if (column === "finance" || column === "tech" || column === "china" || column === "world") {
    return column
  }
  return "other"
}

export function Sidebar() {
  const [, setSidebarOpen] = useAtom(sidebarOpenAtom)
  const [selectedSourceID, setSelectedSourceID] = useAtom(selectedSourceIDAtom)
  const [query, setQuery] = useState("")
  const [expandedCategory, setExpandedCategory] = useState<PlatformCategoryID | null>(
    () => getPlatformCategory(selectedSourceID),
  )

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

  const platformGroups = useMemo(() => platformCategories
    .map(category => ({
      ...category,
      sourceIDs: platformList.filter(sourceID => getPlatformCategory(sourceID) === category.id),
    }))
    .filter(category => category.sourceIDs.length > 0), [platformList])

  useEffect(() => {
    setExpandedCategory(getPlatformCategory(selectedSourceID))
  }, [selectedSourceID])

  useEffect(() => {
    if (!query.trim()) return
    if (!platformGroups.some(category => category.id === expandedCategory)) {
      setExpandedCategory(platformGroups[0]?.id ?? null)
    }
  }, [expandedCategory, platformGroups, query])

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
        "flex-1 overflow-y-auto p-3 space-y-2",
      ])}
      >
        {platformGroups.map((category) => {
          const isExpanded = expandedCategory === category.id
          const panelID = `platform-category-${category.id}`
          return (
            <section key={category.id} className="rounded-xl bg-white/65 ring-1 ring-slate-200/80 overflow-hidden">
              <h2>
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={panelID}
                  onClick={() => setExpandedCategory(current => current === category.id ? null : category.id)}
                  className={$(
                    "w-full flex items-center gap-2 px-3 py-2.5 text-left",
                    "text-sm font-semibold transition-colors duration-200",
                    isExpanded ? "bg-slate-100 text-slate-900" : "text-slate-700 hover:bg-slate-50",
                  )}
                >
                  <span className="flex-1">{category.name}</span>
                  <span className="text-xs font-medium text-slate-600" aria-hidden="true">
                    {category.sourceIDs.length}
                  </span>
                  <span
                    className={$(
                      "i-ph:caret-down text-slate-400 transition-transform duration-200",
                      isExpanded && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>
              </h2>
              <div id={panelID} hidden={!isExpanded} className="p-1.5 space-y-1 border-t border-slate-100">
                {category.sourceIDs.map((sourceId) => {
                  const source = sources[sourceId]
                  const isSelected = selectedSourceID === sourceId
                  return (
                    <button
                      type="button"
                      key={sourceId}
                      onClick={() => handlePlatformSelect(sourceId)}
                      aria-pressed={isSelected}
                      className={$(
                        "w-full flex items-center gap-3 px-2.5 py-2 rounded-lg",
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
                          alt=""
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
              </div>
            </section>
          )
        })}
        {platformList.length === 0 && (
          <p className="px-3 py-8 text-center text-sm text-slate-500" role="status">没有匹配的平台</p>
        )}
      </div>
    </aside>
  )
}
