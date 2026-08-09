import type { NewsItem } from "@shared/types"
import { load } from "cheerio"
import dayjs from "dayjs/esm"

interface HotRankRes {
  data?: {
    hotRankList?: Array<{
      itemId: number
      publishTime?: number
      templateMaterial?: {
        widgetTitle?: string
        statRead?: number
      }
    }>
  }
}

async function fetchHotRank(): Promise<NewsItem[]> {
  const res = await myFetch<HotRankRes>("https://gateway.36kr.com/api/mis/nav/home/nav/rank/hot", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: {
      partner_id: "wap",
      param: { siteId: 1, platformId: 2 },
    },
  })

  return (res.data?.hotRankList ?? []).map((item) => {
    const title = item.templateMaterial?.widgetTitle ?? ""
    const reads = item.templateMaterial?.statRead
    return {
      id: item.itemId,
      title,
      url: `https://www.36kr.com/p/${item.itemId}`,
      pubDate: item.publishTime,
      extra: reads ? { info: `${reads.toLocaleString("zh-CN")} 阅读` } : undefined,
    }
  }).filter(item => item.title)
}

const quick = defineSource(async () => {
  const baseURL = "https://www.36kr.com"
  const headers = {
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    "Referer": "https://www.36kr.com/",
  }

  for (const host of [baseURL, "https://m.36kr.com"]) {
    const response = await myFetch<string, "text">(`${host}/newsflashes`, {
      headers,
      responseType: "text",
    })
    const $ = load(response)
    const news: NewsItem[] = []
    $(".newsflash-item").each((_, el) => {
      const $el = $(el)
      const $a = $el.find("a.item-title").first()
      const path = $a.attr("href")
      const title = $a.text().trim()
      const relativeDate = $el.find(".time").first().text().trim()
      if (!path || !title) return

      news.push({
        url: new URL(path, baseURL).toString(),
        title,
        id: path,
        extra: relativeDate
          ? { date: parseRelativeDate(relativeDate, "Asia/Shanghai").valueOf() }
          : undefined,
      })
    })

    if (news.length) return news
  }

  return fetchHotRank()
})

const renqi = defineSource(async () => {
  const baseURL = "https://www.36kr.com"
  const formatted = dayjs().format("YYYY-MM-DD")
  const url = `${baseURL}/hot-list/renqi/${formatted}/1`

  const response = await myFetch<any>(url, {
    headers: {
      "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
      "Referer": "https://www.freebuf.com/",
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
    },
  })

  const $ = load(response)
  const articles: NewsItem[] = []

  // 单条新闻选择器
  const $items = $(".article-item-info")

  $items.each((_, el) => {
    const $el = $(el)

    // 标题和链接
    const $a = $el.find("a.article-item-title.weight-bold")
    const href = $a.attr("href") || ""
    const title = $a.text().trim()

    const description = $el.find("a.article-item-description.ellipsis-2").text().trim()

    // 作者
    const author = $el.find(".kr-flow-bar-author").text().trim()

    // 热度
    const hot = $el.find(".kr-flow-bar-hot span").text().trim()

    if (href && title) {
      articles.push({
        url: href.startsWith("http") ? href : `${baseURL}${href}`,
        title,
        id: href.slice(3), // 简化处理
        // url.slice(url.lastIndexOf("/") + 1)
        extra: {
          info: `${author}  |  ${hot}`,
          hover: description,
        },
      })
    }
  })
  return articles.length ? articles : quick()
})

export default defineSource({
  "36kr": quick,
  "36kr-quick": quick,
  "36kr-renqi": renqi,
})
