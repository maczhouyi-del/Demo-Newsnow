import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/")({
  component: IndexComponent,
})

function IndexComponent() {
  // 主布局已在根路由中处理
  return null
}
