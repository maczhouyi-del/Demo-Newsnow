import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

const feed = defineRSSSource("https://www.freebuf.com/feed")

export default defineSource(async () => {
  try {
    const items = await feed()
    if (items.length) return items
  } catch {
    // FreeBuf rejects requests from some data-center IP ranges.
  }

  const html = await myFetch<string, "text">("https://feeder.co/discover/558d987b28/freebuf-com", {
    responseType: "text",
  })
  const $ = cheerio.load(html)
  const news: NewsItem[] = []
  const seen = new Set<string>()

  $("a.discover-feed-item-link[href*='freebuf.com/articles/']").each((_, el) => {
    const url = $(el).attr("href")
    const title = $(el).text().trim()
    if (!url || !title || seen.has(url)) return
    seen.add(url)
    news.push({ id: url, title, url })
  })

  return news
})
