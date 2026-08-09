import type { NewsItem } from "@shared/types"

interface Story {
  id: string
  title: string
  description: string
  updatedAt: string
  url: string
  reference?: string[]
}

interface Res {
  stories: Story[]
}

export default defineSource(async () => {
  const res = await myFetch<Res>("https://raw.githubusercontent.com/calindros/kaopu-news-archive/refs/heads/main/latest.json", {
    responseType: "json",
  })
  return res.stories.map<NewsItem>(story => ({
    id: story.id,
    title: story.title,
    pubDate: story.updatedAt,
    extra: {
      hover: story.description,
      info: story.reference?.join(" · "),
    },
    url: story.url,
  }))
},
)
