import "~/styles/globals.css"
import "virtual:uno.css"
import { Suspense, lazy } from "react"
import { Outlet, createRootRouteWithContext } from "@tanstack/react-router"
import { TanStackRouterDevtools } from "@tanstack/router-devtools"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import type { QueryClient } from "@tanstack/react-query"
import { Header } from "~/components/header"
import { Toast } from "~/components/common/toast"

const SearchBar = lazy(async () => {
  const module = await import("~/components/common/search-bar")
  return { default: module.SearchBar }
})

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
  const { opened: searchBarOpened, toggle: toggleSearchBar } = useSearchBar()
  const [searchBarLoaded, setSearchBarLoaded] = useState(false)

  useOnReload()
  useSync()
  usePWA()

  useEffect(() => {
    if (searchBarOpened) setSearchBarLoaded(true)
  }, [searchBarOpened])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        toggleSearchBar()
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [toggleSearchBar])

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-base">
      {/* 顶部导航栏 */}
      <header
        className={$([
          "px-4 md:px-6 py-3 md:py-4",
          "border-b border-slate-200",
          "bg-white/85 backdrop-blur-sm shadow-sm",
          "sticky top-0 z-20",
        ])}
      >
        <Header />
      </header>

      {/* 主体内容区 */}
      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>

      {/* 全局组件 */}
      <Toast />
      {searchBarLoaded && (
        <Suspense fallback={null}>
          <SearchBar />
        </Suspense>
      )}

      {import.meta.env.DEV && (
        <>
          <ReactQueryDevtools buttonPosition="bottom-left" />
          <TanStackRouterDevtools position="bottom-right" />
        </>
      )}
    </div>
  )
}
