import { beforeEach, describe, expect, it, vi } from "vitest"
import { rss2json } from "./rss2json"

const { myFetchMock } = vi.hoisted(() => ({
  myFetchMock: vi.fn(),
}))

vi.mock("./fetch", () => ({
  myFetch: myFetchMock,
}))

describe("rss2json", () => {
  beforeEach(() => {
    myFetchMock.mockReset()
  })

  it("requests Atom feeds as text and parses their entries", async () => {
    myFetchMock.mockResolvedValue(`<?xml version="1.0" encoding="UTF-8"?>
      <feed xmlns="http://www.w3.org/2005/Atom">
        <title>Product feed</title>
        <updated>2026-08-10T00:00:00Z</updated>
        <entry>
          <id>post-1</id>
          <title>First product</title>
          <link href="https://example.com/products/first" />
          <updated>2026-08-10T00:00:00Z</updated>
        </entry>
      </feed>`)

    const result = await rss2json("https://example.com/feed")

    expect(myFetchMock).toHaveBeenCalledWith("https://example.com/feed", {
      responseType: "text",
    })
    expect(result?.items).toEqual([
      expect.objectContaining({
        id: "post-1",
        title: "First product",
        link: "https://example.com/products/first",
      }),
    ])
  })
})
