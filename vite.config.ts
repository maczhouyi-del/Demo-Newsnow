import { join } from "node:path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react-swc"
import { TanStackRouterVite } from "@tanstack/router-plugin/vite"
import unocss from "unocss/vite"
import unimport from "unimport/unplugin"
import dotenv from "dotenv"
import nitro from "./nitro.config"
import { projectDir } from "./shared/dir"
import pwa from "./pwa.config"

dotenv.config({
  path: join(projectDir, ".env.server"),
})

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "data-vendor": ["@tanstack/react-query", "jotai", "ofetch"],
          "dnd-vendor": [
            "@atlaskit/pragmatic-drag-and-drop",
            "@atlaskit/pragmatic-drag-and-drop-auto-scroll",
            "@atlaskit/pragmatic-drag-and-drop-hitbox",
            "@formkit/auto-animate",
          ],
          "motion-vendor": ["framer-motion"],
          "router-vendor": ["@tanstack/react-router"],
          "ui-vendor": ["cmdk", "overlayscrollbars", "react-use"],
        },
      },
    },
  },
  resolve: {
    alias: {
      "~": join(projectDir, "src"),
      "@shared": join(projectDir, "shared"),
    },
  },
  plugins: [
    TanStackRouterVite({
      autoCodeSplitting: true,
    }),
    unimport.vite({
      dirs: ["src/hooks", "shared", "src/utils", "src/atoms"],
      presets: ["react", {
        from: "jotai",
        imports: ["atom", "useAtom", "useAtomValue", "useSetAtom"],
      }],
      imports: [
        { from: "clsx", name: "clsx", as: "$" },
        { from: "jotai/utils", name: "atomWithStorage" },
      ],
      dts: "imports.app.d.ts",
    }),
    unocss(),
    react(),
    pwa(),
    nitro(),
  ],
})
