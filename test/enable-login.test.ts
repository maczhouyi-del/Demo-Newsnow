import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest"

type LoginConfig = { enable: false } | { enable: true, url: string }
type LoginHandler = (event: unknown) => Promise<LoginConfig>

let handler: LoginHandler

describe("enable-login", () => {
  beforeAll(async () => {
    vi.stubGlobal("defineEventHandler", (eventHandler: LoginHandler) => eventHandler)
    handler = (await import("../server/api/enable-login")).default as unknown as LoginHandler
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  afterAll(() => {
    vi.unstubAllGlobals()
  })

  it("disables login when the server credentials are incomplete", async () => {
    vi.stubEnv("G_CLIENT_ID", "")
    vi.stubEnv("G_CLIENT_SECRET", "")
    vi.stubEnv("JWT_SECRET", "")

    await expect(handler({})).resolves.toEqual({ enable: false })
  })

  it("returns the GitHub authorization URL when login is configured", async () => {
    vi.stubEnv("G_CLIENT_ID", "client-id")
    vi.stubEnv("G_CLIENT_SECRET", "client-secret")
    vi.stubEnv("JWT_SECRET", "jwt-secret")

    await expect(handler({})).resolves.toEqual({
      enable: true,
      url: "https://github.com/login/oauth/authorize?client_id=client-id",
    })
  })
})
