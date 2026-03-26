import "~/styles/globals.css"
import "virtual:uno.css"
import { Outlet, createRootRouteWithContext } from "@tanstack/react-router"
import { TanStackRouterDevtools } from "@tanstack/router-devtools"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import type { QueryClient } from "@tanstack/react-query"
import { Header } from "~/components/header"
import { MainLayout } from "~/components/layout"
import { Toast } from "~/components/common/toast"
import { SearchBar } from "~/components/common/search-bar"

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient
}>()({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
})

function NotFoundComponent() {
  const nav = Route.useNavigate()
  nav({
    to: "/",
  })
}

function RootComponent() {
  useOnReload()
  useSync()
  usePWA()
  
  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-base">
      {/* 顶部导航栏 */}
      <header
        className={$([
          "flex items-center justify-between px-4 md:px-6 py-3 md:py-4",
          "border-b border-neutral-200 dark:border-neutral-800",
          "bg-base backdrop-blur-sm",
          "sticky top-0 z-20",
        ])}
      >
        <Header />
      </header>

      {/* 主体内容区 */}
      <main className="flex-1 overflow-hidden">
        <MainLayout />
        <Outlet />
      </main>

      {/* 全局组件 */}
      <Toast />
      <SearchBar />
      
      {import.meta.env.DEV && (
        <>
          <ReactQueryDevtools buttonPosition="bottom-left" />
          <TanStackRouterDevtools position="bottom-right" />
        </>
      )}
    </div>
  )
}

