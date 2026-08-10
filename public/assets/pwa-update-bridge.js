if ("serviceWorker" in navigator) {
  const registration = await navigator.serviceWorker.getRegistration()
  await registration?.unregister()
}

const url = new URL(window.location.href)
url.searchParams.set("pwa-reload", Date.now().toString())
window.location.replace(url)

await new Promise(() => {})
