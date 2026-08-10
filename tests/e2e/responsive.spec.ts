import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const now = Date.now()

function sourceResponse(id: string) {
  return {
    status: "success",
    id,
    updatedTime: now,
    items: [
      {
        id: `${id}-1`,
        title: `${id} 响应式回归测试新闻一`,
        url: "https://example.com/news/1",
        extra: { info: "测试数据" },
      },
      {
        id: `${id}-2`,
        title: `${id} 响应式回归测试新闻二`,
        url: "https://example.com/news/2",
      },
    ],
  }
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.clear())
  await page.route("**/api/**", async (route) => {
    const request = route.request()
    const url = new URL(request.url())

    if (url.pathname === "/api/enable-login") {
      await route.fulfill({ json: { enable: false } })
      return
    }

    if (url.pathname === "/api/s/entire") {
      const body = request.postDataJSON() as { sources?: string[] } | null
      await route.fulfill({
        json: (body?.sources ?? []).map(sourceResponse),
      })
      return
    }

    if (url.pathname === "/api/s") {
      await route.fulfill({
        json: sourceResponse(url.searchParams.get("id") ?? "zhihu"),
      })
      return
    }

    await route.fulfill({ status: 404, json: { message: "Not mocked" } })
  })
})

test("首页在桌面端和手机端都可操作且没有高风险无障碍问题", async ({ page }, testInfo) => {
  await page.goto("/")

  await expect(page.getByRole("heading", { level: 1, name: "知乎" })).toBeVisible()
  await expect(page.getByText("zhihu 响应式回归测试新闻一")).toBeVisible()
  await expect(page.getByRole("link", { name: "返回主站" })).toBeVisible()

  const sourcePicker = page.getByRole("button", { name: "选择新闻平台" })
  if (testInfo.project.name === "mobile-chromium") {
    await expect(sourcePicker).toBeVisible()
    await expect(page.getByRole("complementary", { name: "新闻平台" })).toHaveCount(0)

    await sourcePicker.click()
    const dialog = page.getByRole("dialog", { name: "选择新闻平台" })
    await expect(dialog).toBeVisible()
    await dialog.getByLabel("搜索新闻平台").fill("没有这个平台")
    await expect(dialog.getByRole("status")).toHaveText("没有匹配的平台")
    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()
  } else {
    await expect(page.getByRole("complementary", { name: "新闻平台" })).toBeVisible()
    await expect(sourcePicker).toBeHidden()
  }

  const hasHorizontalOverflow = await page.evaluate(() => (
    document.documentElement.scrollWidth > document.documentElement.clientWidth
  ))
  expect(hasHorizontalOverflow).toBe(false)

  const accessibility = await new AxeBuilder({ page }).analyze()
  const seriousViolations = accessibility.violations.filter(violation => (
    violation.impact === "serious" || violation.impact === "critical"
  ))
  expect(seriousViolations, JSON.stringify(seriousViolations, null, 2)).toEqual([])
})

test("平台侧栏按类别分组且一次只展开一个类别", async ({ page }, testInfo) => {
  await page.goto("/")

  const sidebar = testInfo.project.name === "mobile-chromium"
    ? page.getByRole("dialog", { name: "选择新闻平台" })
    : page.getByRole("complementary", { name: "新闻平台" })

  if (testInfo.project.name === "mobile-chromium") {
    await page.getByRole("button", { name: "选择新闻平台" }).click()
  }

  await expect(sidebar).toBeVisible()
  await expect(sidebar.getByRole("button", { name: /国内资讯/ })).toHaveAttribute("aria-expanded", "true")
  await expect(sidebar.getByRole("button", { name: /财经类/ })).toHaveAttribute("aria-expanded", "false")
  await expect(sidebar.getByRole("button", { name: "知乎" })).toBeVisible()

  await sidebar.getByRole("button", { name: /财经类/ }).click()
  await expect(sidebar.getByRole("button", { name: /财经类/ })).toHaveAttribute("aria-expanded", "true")
  await expect(sidebar.getByRole("button", { name: /国内资讯/ })).toHaveAttribute("aria-expanded", "false")
  await expect(sidebar.getByRole("button", { name: "华尔街见闻 最新" })).toBeVisible()
  await expect(sidebar.getByRole("button", { name: "知乎" })).toBeHidden()

  const expandedCategories = await sidebar.locator("button[aria-expanded='true']").count()
  expect(expandedCategories).toBe(1)
})

test("分类路由在手机端显示单平台新闻列表且桌面端保留栏目视图", async ({ page }, testInfo) => {
  const consoleErrors: string[] = []
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text())
  })

  await page.goto("/c/hottest")

  if (testInfo.project.name === "mobile-chromium") {
    await expect(page.getByRole("heading", { level: 1, name: "知乎" })).toBeVisible()
    await expect(page.getByText("zhihu 响应式回归测试新闻一")).toBeVisible()

    const sourcePicker = page.getByRole("button", { name: "选择新闻平台" })
    await expect(sourcePicker).toBeVisible()
    await sourcePicker.click()
    await expect(page.getByRole("dialog", { name: "选择新闻平台" })).toBeVisible()
  } else {
    await expect(page.getByRole("heading", { level: 1, name: "NewsNow · 最热" })).toBeAttached()
    const manageSources = page.getByRole("button", { name: "搜索并管理新闻平台" })
    await expect(manageSources).toBeVisible()
    await expect(page.getByRole("link", { name: /打开.+官网/ }).first()).toBeVisible()

    await manageSources.click()
    const searchDialog = page.getByRole("dialog", { name: "搜索并管理新闻平台" })
    await expect(searchDialog).toBeVisible()
    await expect(searchDialog.getByRole("combobox", { name: "搜索并管理新闻平台" })).toBeFocused()
  }

  const hasHorizontalOverflow = await page.evaluate(() => (
    document.documentElement.scrollWidth > document.documentElement.clientWidth
  ))
  expect(hasHorizontalOverflow).toBe(false)

  const accessibility = await new AxeBuilder({ page }).analyze()
  const seriousViolations = accessibility.violations.filter(violation => (
    violation.impact === "serious" || violation.impact === "critical"
  ))
  expect(seriousViolations, JSON.stringify(seriousViolations, null, 2)).toEqual([])
  expect(consoleErrors).toEqual([])
})

test("PWA 更新通知不会阻挡桌面端或手机端的主要导航", async ({ page }, testInfo) => {
  await page.addInitScript(() => localStorage.setItem("updated", "1"))
  await page.goto("/c/hottest")

  await expect(page.getByText("更新成功，赶快体验吧")).toBeVisible()
  if (testInfo.project.name === "mobile-chromium") {
    await page.getByRole("button", { name: "选择新闻平台" }).click()
    await expect(page.getByRole("dialog", { name: "选择新闻平台" })).toBeVisible()
  } else {
    await page.getByRole("button", { name: "搜索并管理新闻平台" }).click()
    await expect(page.getByRole("dialog", { name: "搜索并管理新闻平台" })).toBeVisible()
  }
})
