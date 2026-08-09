import type { NewsItem, SourceID, SourceResponse } from "@shared/types"
import { sources } from "@shared/sources"
import { useQuery } from "@tanstack/react-query"
import { useWindowSize } from "react-use"
import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useInView } from "framer-motion"
import { delay } from "@shared/utils"
import { OverlayScrollbar } from "~/components/common/overlay-scrollbar"
import { myFetch, safeParseString } from "~/utils"

interface NewsListViewProps {
  sourceId: SourceID
  onOpenSourcePicker?: () => void
}

const cacheSources = new Map<SourceID, SourceResponse>()
const refetchSources = new Set<SourceID>()

export function NewsListView({ sourceId, onOpenSourcePicker }: NewsListViewProps) {
  const { refresh } = useRefetch()
  const { width } = useWindowSize()
  const { isFocused, toggleFocus } = useFocusWith(sourceId)

  // 初始化单个源的数据
  useEntireQuery([sourceId])

  const { data, isFetching, isError } = useQuery({
    queryKey: ["source", sourceId],
    queryFn: async ({ queryKey }) => {
      const id = queryKey[1] as SourceID
      let url = `/s?id=${id}`
      const headers: Record<string, any> = {}

      if (refetchSources.has(id)) {
        url = `/s?id=${id}&latest`
        const jwt = safeParseString(localStorage.getItem("jwt"))
        if (jwt) {
          headers.Authorization = `Bearer ${jwt}`
        }
        refetchSources.delete(id)
      } else if (cacheSources.has(id)) {
        await delay(200)
        return cacheSources.get(id)!
      }

      const response: SourceResponse = await myFetch(url, { headers })

      // 计算排名变化
      function diff() {
        try {
          if (response.items && sources[id].type === "hottest" && cacheSources.has(id)) {
            response.items.forEach((item, i) => {
              const o = cacheSources.get(id)!.items.findIndex(k => k.id === item.id)
              item.extra = {
                ...item?.extra,
                diff: o === -1 ? undefined : o - i,
              }
            })
          }
        } catch (e) {
          console.error(e)
        }
      }

      diff()
      cacheSources.set(id, response)
      return response
    },
    placeholderData: prev => prev,
    staleTime: Infinity,
    refetchOnMount: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: false,
  })

  return (
    <div className="flex flex-col h-full">
      {/* 平台头部 */}
      <div className={$([
        "flex items-center justify-between p-4 md:p-6",
        "border-b border-slate-200",
        "sticky top-0 z-10 backdrop-blur-sm bg-white/80",
      ])}
      >
        <div className="flex items-center gap-3 min-w-0">
          {onOpenSourcePicker && (
            <button
              type="button"
              onClick={onOpenSourcePicker}
              className="md:hidden h-10 w-10 flex flex-shrink-0 items-center justify-center rounded-lg bg-primary-600 text-white shadow-sm hover:bg-primary-700"
              title="选择新闻平台"
              aria-label="选择新闻平台"
            >
              <span className="i-ph:list text-xl" aria-hidden="true" />
            </button>
          )}
          <img
            src={`/icons/${sourceId.split("-")[0]}.png`}
            alt={sources[sourceId].name}
            className="w-8 h-8 rounded-full flex-shrink-0"
          />
          <div className="min-w-0">
            <h1 className="text-lg md:text-xl font-bold truncate">
              {sources[sourceId].name}
            </h1>
            {sources[sourceId].title && (
              <p className="text-xs md:text-sm text-slate-500">
                {sources[sourceId].title}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 text-lg">
          <button
            type="button"
            onClick={() => refresh(sourceId)}
            className={$(
              "h-10 w-10 flex items-center justify-center hover:bg-slate-100 rounded-lg",
              "transition-all cursor-pointer",
              isFetching && "animate-spin",
            )}
            title="刷新"
            aria-label={`刷新${sources[sourceId].name}新闻`}
          >
            <span className={isFetching ? "i-ph:circle-dashed-duotone" : "i-ph:arrow-counter-clockwise-duotone"} />
          </button>
          <button
            type="button"
            onClick={toggleFocus}
            className={$(
              "h-10 w-10 flex items-center justify-center hover:bg-slate-100 rounded-lg",
              "transition-all cursor-pointer",
              isFocused && "text-amber-500",
            )}
            title={isFocused ? "取消关注" : "关注"}
            aria-label={`${isFocused ? "取消关注" : "关注"}${sources[sourceId].name}`}
            aria-pressed={isFocused}
          >
            <span className={isFocused ? "i-ph:star-fill" : "i-ph:star-duotone"} />
          </button>
        </div>
      </div>

      {/* 更新时间 */}
      <div className="px-4 md:px-6 py-2 text-xs text-slate-500">
        <UpdatedTime isError={isError} updatedTime={data?.updatedTime} />
      </div>

      {/* 新闻列表 */}
      <OverlayScrollbar
        className={$(
          "flex-1 overflow-y-auto px-4 md:px-6 py-4",
          isFetching && "opacity-50 transition-opacity",
        )}
        options={{
          overflow: { x: "hidden", y: "scroll" },
        }}
        defer
      >
        <div className="transition-opacity duration-300">
          {isError && !isFetching
            ? (
                <div className="mx-auto max-w-md rounded-xl border border-red-200 bg-red-50 px-5 py-8 text-center" role="alert">
                  <span className="i-ph:warning-circle-duotone mb-3 inline-block text-3xl text-red-500" aria-hidden="true" />
                  <p className="font-medium text-slate-800">暂时无法获取新闻</p>
                  <p className="mt-1 text-sm text-slate-500">请检查网络连接，或稍后重试。</p>
                  <button
                    type="button"
                    onClick={() => refresh(sourceId)}
                    className="mt-4 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
                  >
                    重新加载
                  </button>
                </div>
              )
            : data?.items && data.items.length > 0
              ? (
                  sources[sourceId].type === "hottest"
                    ? <NewsListHot items={data.items} sourceId={sourceId} width={width} />
                    : <NewsListTimeline items={data.items} sourceId={sourceId} width={width} />
                )
              : !isFetching && (
                  <div className="text-center py-12">
                    <p className="text-slate-500">暂无数据</p>
                  </div>
                )}
        </div>
      </OverlayScrollbar>
    </div>
  )
}

function UpdatedTime({ isError, updatedTime }: { updatedTime: SourceResponse["updatedTime"] | undefined, isError: boolean }) {
  const relativeTime = useRelativeTime(updatedTime ?? "")
  if (relativeTime) {
    return (
      <span>
        {relativeTime}
        更新
      </span>
    )
  }
  if (isError) {
    return <span className="text-red-500">获取失败</span>
  }
  return <span>加载中...</span>
}

function DiffNumber({ diff }: { diff: number }) {
  const [shown, setShown] = useState(true)
  useEffect(() => {
    setShown(true)
    const timer = setTimeout(() => {
      setShown(false)
    }, 5000)
    return () => clearTimeout(timer)
  }, [diff])

  return (
    <AnimatePresence>
      {shown && (
        <motion.span
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 0.5, y: -7 }}
          exit={{ opacity: 0, y: -15 }}
          className={$(
            "absolute top-1 right-2 text-xs font-semibold",
            diff < 0 ? "text-green-500" : "text-red-500",
          )}
        >
          {diff > 0 ? `↓ ${diff}` : `↑ ${Math.abs(diff)}`}
        </motion.span>
      )}
    </AnimatePresence>
  )
}

function ExtraInfo({ item }: { item: NewsItem }) {
  if (item?.extra?.info) {
    return <span className="text-xs text-slate-600">{item.extra.info}</span>
  }
  if (item?.extra?.icon) {
    const { url, scale } = typeof item.extra.icon === "string"
      ? { url: item.extra.icon, scale: undefined }
      : item.extra.icon
    return (
      <img
        src={url}
        alt=""
        style={{ transform: `scale(${scale ?? 1})` }}
        className="h-4 inline"
        referrerPolicy="no-referrer"
        onError={(e) => {
          e.currentTarget.style.display = "none"
        }}
      />
    )
  }
  return null
}

function NewsUpdatedTime({ date }: { date: string | number }) {
  const relativeTime = useRelativeTime(date)
  return <span className="text-xs text-slate-500">{relativeTime}</span>
}

interface NewsListHotProps {
  items: NewsItem[]
  sourceId: SourceID
  width: number
}

function NewsListHot({ items, sourceId, width }: NewsListHotProps) {
  return (
    <motion.ol
      className={$([
        "flex flex-col gap-2 md:gap-3",
      ])}
      initial={{
        opacity: 0,
      }}
      animate={{
        opacity: 1,
        transition: {
          staggerChildren: 0.05,
          delayChildren: 0.1,
        },
      }}
    >
      {items.map((item, i) => (
        <NewsItemHotCard
          key={item.id}
          item={item}
          index={i + 1}
          sourceId={sourceId}
          width={width}
        />
      ))}
    </motion.ol>
  )
}

interface NewsItemCardProps {
  item: NewsItem
  index?: number
  sourceId: SourceID
  width: number
}

function NewsItemHotCard({ item, index, sourceId, width }: NewsItemCardProps) {
  const ref = useRef<HTMLLIElement>(null)
  const inView = useInView(ref, { once: true, margin: "50px" })

  if (!inView) {
    return <li ref={ref} className="h-16" />
  }

  return (
    <motion.li
      ref={ref}
      variants={{
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0 },
      }}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
    >
      <a
        href={width < 768 ? item.mobileUrl || item.url : item.url}
        target="_blank"
        rel="noopener noreferrer"
        title={item.extra?.hover}
        className={$(
          "group flex gap-3 p-3 md:p-4 rounded-lg",
          "bg-white ring-1 ring-slate-200/60 shadow-sm",
          "hover:bg-slate-50 hover:shadow-md",
          "transition-all duration-200 cursor-pointer",
          "relative",
        )}
      >
        {/* 排名索引 */}
        <div className={$(
          "flex-shrink-0 w-8 h-8 md:w-10 md:h-10",
          "flex items-center justify-center rounded-lg",
          "font-bold text-sm md:text-base",
          "bg-gradient-to-br",
          index === 1
            ? "from-yellow-400 to-yellow-500 text-white"
            : index === 2
              ? "from-gray-300 to-gray-400 text-white"
              : index === 3
                ? "from-orange-400 to-orange-500 text-white"
                : `from-${sources[sourceId].color}-400 to-${sources[sourceId].color}-500 text-white`,
        )}
        >
          {index}
        </div>

        {/* 内容 */}
        <div className="flex-1 min-w-0">
          <h3 className={$(
            "text-sm md:text-base font-medium leading-snug text-slate-800",
            "line-clamp-2 md:line-clamp-3",
            "group-hover:text-slate-900",
            "transition-colors",
          )}
          >
            {item.title}
          </h3>
          <div className="mt-2 flex items-center gap-2 flex-wrap">
            <ExtraInfo item={item} />
            {item.extra?.diff !== undefined && (
              <div className="text-xs">
                <DiffNumber diff={item.extra.diff} />
              </div>
            )}
          </div>
        </div>
      </a>
    </motion.li>
  )
}

interface NewsListTimelineProps {
  items: NewsItem[]
  sourceId: SourceID
  width: number
}

function NewsListTimeline({ items, sourceId, width }: NewsListTimelineProps) {
  return (
    <motion.ol
      className="space-y-2 border-l-2 border-slate-200 pl-4"
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
        transition: {
          staggerChildren: 0.03,
          delayChildren: 0.1,
        },
      }}
    >
      {items.map(item => (
        <NewsItemTimelineCard
          key={`${item.id}-${item.pubDate || item?.extra?.date || ""}`}
          item={item}
          sourceId={sourceId}
          width={width}
        />
      ))}
    </motion.ol>
  )
}

function NewsItemTimelineCard({ item, sourceId, width }: NewsItemCardProps) {
  const ref = useRef<HTMLLIElement>(null)
  const inView = useInView(ref, { once: true, margin: "50px" })

  if (!inView) {
    return <li ref={ref} className="h-12" />
  }

  return (
    <motion.li
      ref={ref}
      className="relative"
      variants={{
        hidden: { opacity: 0, x: -10 },
        visible: { opacity: 1, x: 0 },
      }}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
    >
      {/* 时间线点 */}
      <div className={$(
        "absolute left--28px top-1 w-3 h-3 rounded-full",
        `bg-${sources[sourceId].color}-500`,
        "border-2 border-base",
      )}
      />

      {/* 时间信息 */}
      <div className="text-xs text-slate-500 mb-1 flex gap-2 flex-wrap">
        {(item.pubDate || item?.extra?.date) && (
          <NewsUpdatedTime date={(item.pubDate || item?.extra?.date)!} />
        )}
        <ExtraInfo item={item} />
      </div>

      {/* 新闻标题 */}
      <a
        href={width < 768 ? item.mobileUrl || item.url : item.url}
        target="_blank"
        rel="noopener noreferrer"
        title={item.extra?.hover}
        className={$(
          "block text-sm md:text-base font-medium",
          "hover:text-slate-900",
          "line-clamp-2 md:line-clamp-3",
          "transition-colors",
        )}
      >
        {item.title}
      </a>
    </motion.li>
  )
}
