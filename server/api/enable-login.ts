import process from "node:process"

export default defineEventHandler(async () => {
  const clientId = process.env.G_CLIENT_ID
  if (!clientId || !process.env.G_CLIENT_SECRET || !process.env.JWT_SECRET) {
    return { enable: false }
  }

  return {
    enable: true,
    url: `https://github.com/login/oauth/authorize?client_id=${clientId}`,
  }
})
