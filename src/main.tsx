import ReactDOM from "react-dom/client"
import { RouterProvider, createRouter } from "@tanstack/react-router"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { routeTree } from "./routeTree.gen"

const queryClient = new QueryClient()

window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault()

  const recover = async () => {
    if ("serviceWorker" in navigator) {
      const registration = await navigator.serviceWorker.getRegistration()
      await registration?.unregister()
    }

    const url = new URL(window.location.href)
    url.searchParams.set("pwa-reload", Date.now().toString())
    window.location.replace(url)
  }

  void recover()
})

const loginQuery = new URLSearchParams(window.location.search)
if (loginQuery.has("login") && loginQuery.has("user") && loginQuery.has("jwt")) {
  localStorage.setItem("user", loginQuery.get("user") ?? "")
  localStorage.setItem("jwt", JSON.stringify(loginQuery.get("jwt") ?? ""))
  window.history.replaceState({}, document.title, window.location.pathname)
}

const router = createRouter({
  routeTree,
  context: {
    queryClient,
  },
})

const rootElement = document.getElementById("app")!

if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}
