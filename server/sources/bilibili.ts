interface WapRes {
  code: number
  exp_str: string
  list: {
    hot_id: number
    keyword: string
    show_name: string
    score: number
    word_type: number
    goto_type: number
    goto_value: string
    icon: string
    live_id: any[]
    call_reason: number
    heat_layer: string
    pos: number
    id: number
    status: string
    name_type: string
    resource_id: number
    set_gray: number
    card_values: any[]
    heat_score: number
    stat_datas: {
      etime: string
      stime: string
      is_commercial: string
    }
  }[]
  top_list: any[]
  hotword_egg_info: string
  seid: string
  timestamp: number
  total_count: number
}

interface SquareRes {
  code: number
  message: string
  data?: {
    trending?: {
      list?: Array<{
        keyword: string
        show_name: string
        icon?: string
      }>
    }
  }
}

interface AppHotRes {
  code: number
  message: string
  data?: {
    list?: Array<{
      keyword: string
      show_name: string
      icon?: string
    }>
  }
}

interface AggregatedHotRes {
  success: boolean
  data?: Array<{
    title: string
  }>
}

// Interface for Bilibili Hot Video response
interface HotVideoRes {
  code: number
  message: string
  ttl: number
  data: {
    list: {
      aid: number
      videos: number
      tid: number
      tname: string
      copyright: number
      pic: string
      title: string
      pubdate: number
      ctime: number
      desc: string
      state: number
      duration: number
      owner: {
        mid: number
        name: string
        face: string
      }
      stat: {
        view: number
        danmaku: number
        reply: number
        favorite: number
        coin: number
        share: number
        now_rank: number
        his_rank: number
        like: number
        dislike: number
      }
      dynamic: string
      cid: number
      dimension: {
        width: number
        height: number
        rotate: number
      }
      short_link: string
      short_link_v2: string
      bvid: string
      rcmd_reason: {
        content: string
        corner_mark: number
      }
    }[]
  }
}

const hotSearch = defineSource(async () => {
  let list: Array<{ keyword: string, show_name: string, icon?: string }> = []

  try {
    const res: WapRes = await myFetch("https://s.search.bilibili.com/main/hotword?limit=30", {
      headers: { Referer: "https://www.bilibili.com/" },
    })
    list = res.list ?? []
  } catch {
    // Bilibili blocks some data-center IPs on the legacy endpoint.
  }

  if (!list.length) {
    try {
      const res: SquareRes = await myFetch("https://api.bilibili.com/x/web-interface/wbi/search/square?limit=30", {
        headers: { Referer: "https://www.bilibili.com/" },
      })
      list = res.data?.trending?.list ?? []
    } catch {
      // Fall back to a read-only fetch relay when Bilibili blocks Cloudflare IPs.
    }
  }

  if (!list.length) {
    try {
      const res: AppHotRes = await myFetch("https://app.bilibili.com/x/v2/search/hot?limit=30&build=9999999", {
        headers: { Referer: "https://www.bilibili.com/" },
      })
      list = res.data?.list ?? []
    } catch {
      // The App API can be blocked by the same IP policy.
    }
  }

  if (!list.length) {
    const res: AggregatedHotRes = await myFetch("https://api.guiguiya.com/api/hotlist?type=bilihot")
    list = (res.data ?? []).map(item => ({
      keyword: item.title,
      show_name: item.title,
    }))
  }

  return list.map(k => ({
    id: k.keyword,
    title: k.show_name,
    url: `https://search.bilibili.com/all?keyword=${encodeURIComponent(k.keyword)}`,
    extra: {
      icon: k.icon,
    },
  }))
})

const hotVideo = defineSource(async () => {
  const url = "https://api.bilibili.com/x/web-interface/popular"
  const res: HotVideoRes = await myFetch(url)

  return res.data.list.map(video => ({
    id: video.bvid,
    title: video.title,
    url: `https://www.bilibili.com/video/${video.bvid}`,
    pubDate: video.pubdate * 1000,
    extra: {
      info: `${video.owner.name} · ${formatNumber(video.stat.view)}观看 · ${formatNumber(video.stat.like)}点赞`,
      hover: video.desc,
      icon: video.pic,
    },
  }))
})

const ranking = defineSource(async () => {
  const url = "https://api.bilibili.com/x/web-interface/ranking/v2"
  const res: HotVideoRes = await myFetch(url)

  return res.data.list.map(video => ({
    id: video.bvid,
    title: video.title,
    url: `https://www.bilibili.com/video/${video.bvid}`,
    pubDate: video.pubdate * 1000,
    extra: {
      info: `${video.owner.name} · ${formatNumber(video.stat.view)}观看 · ${formatNumber(video.stat.like)}点赞`,
      hover: video.desc,
      icon: video.pic,
    },
  }))
})

function formatNumber(num: number): string {
  if (num >= 10000) {
    return `${Math.floor(num / 10000)}w+`
  }
  return num.toString()
}

export default defineSource({
  "bilibili": hotSearch,
  "bilibili-hot-search": hotSearch,
  "bilibili-hot-video": hotVideo,
  "bilibili-ranking": ranking,
})
