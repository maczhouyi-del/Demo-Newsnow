import { createFileRoute } from "@tanstack/react-router"
import { MainLayout } from "~/components/layout"

export const Route = createFileRoute("/")({
  component: IndexComponent,
})

function IndexComponent() {
  return <MainLayout />
}
