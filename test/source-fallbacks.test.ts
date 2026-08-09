import { beforeEach, describe, expect, it, vi } from "vitest"
import kr36Sources from "../server/sources/_36kr"
import bilibiliSources from "../server/sources/bilibili"

const { myFetchMock } = vi.hoisted(() => ({
  myFetchMock: vi.fn(),
}))

vi.mock("#/utils/fetch", () => ({
  myFetch: myFetchMock,
}))

type GetterMap = Record<string, () => Promise<Array<{ id: string | number, title: string, url: string }>>>

describe("blocked source fallbacks", () => {
  beforeEach(() => {
    myFetchMock.mockReset()
  })

  it("uses the official 36Kr hot API when both newsflash pages are empty", async () => {
    myFetchMock.mockImplementation(async (url: string) => {
      if (url.includes("/newsflashes")) return "<html><body></body></html>"
      return {
        data: {
          hotRankList: [{
            itemId: 123,
            publishTime: 1_786_300_000_000,
            templateMaterial: {
              widgetTitle: "36Kr fallback item",
              statRead: 1200,
            },
          }],
        },
      }
    })

    const items = await (kr36Sources as GetterMap)["36kr-quick"]()

    expect(items).toEqual([
      expect.objectContaining({
        id: 123,
        title: "36Kr fallback item",
        url: "https://www.36kr.com/p/123",
      }),
    ])
    expect(myFetchMock).toHaveBeenLastCalledWith(
      "https://gateway.36kr.com/api/mis/nav/home/nav/rank/hot",
      expect.objectContaining({ method: "POST" }),
    )
  })

  it("uses the validated Bilibili aggregation fallback after IP blocks", async () => {
    myFetchMock
      .mockRejectedValueOnce(new Error("412"))
      .mockRejectedValueOnce(new Error("412"))
      .mockRejectedValueOnce(new Error("412"))
      .mockResolvedValueOnce({
        success: true,
        data: [{ title: "Bilibili fallback item" }],
      })

    const items = await (bilibiliSources as GetterMap)["bilibili-hot-search"]()

    expect(items).toEqual([
      expect.objectContaining({
        id: "Bilibili fallback item",
        title: "Bilibili fallback item",
        url: "https://search.bilibili.com/all?keyword=Bilibili%20fallback%20item",
      }),
    ])
  })
})
