import { useRegisterSW } from "virtual:pwa-register/react"
import { useCallback, useEffect, useRef } from "react"
import { useMount } from "react-use"
import { useToast } from "./useToast"

export function usePWA() {
  const toaster = useToast()
  const { updateServiceWorker, needRefresh: [needRefresh] } = useRegisterSW()
  const updateNoticeShown = useRef(false)

  const applyUpdate = useCallback(() => {
    localStorage.setItem("updated", "1")
    void updateServiceWorker(true)
  }, [updateServiceWorker])

  useMount(() => {
    if (localStorage.getItem("updated")) {
      localStorage.removeItem("updated")
      toaster("更新成功，赶快体验吧", {
        action: {
          label: "查看项目",
          onClick: () => {
            window.open(Homepage, "_blank", "noopener,noreferrer")
          },
        },
      })
    }
  })

  useEffect(() => {
    if (!needRefresh || updateNoticeShown.current || !navigator.onLine) return

    updateNoticeShown.current = true
    toaster("有更新，5 秒后自动更新", {
      action: {
        label: "立刻更新",
        onClick: applyUpdate,
      },
      onDismiss: applyUpdate,
    })
  }, [applyUpdate, needRefresh, toaster])
}
