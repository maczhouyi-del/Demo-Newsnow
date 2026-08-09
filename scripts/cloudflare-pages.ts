import { copyFile } from "node:fs/promises"
import { resolve } from "node:path"
import process from "node:process"

const outputRoot = resolve("dist/output")
const publicRoot = resolve(outputRoot, "public")
const controlFiles = ["_redirects", "_routes.json"]

if (process.env.CF_PAGES) {
  await Promise.all(
    controlFiles.map(file => copyFile(resolve(outputRoot, file), resolve(publicRoot, file))),
  )

  console.info("Cloudflare Pages control files copied into the deployment directory")
} else {
  console.info("Skipped Cloudflare Pages control files for the Node.js build")
}
