import { dirname } from "path"
import { fileURLToPath } from "url"

import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const frontendRoot = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": frontendRoot,
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
})
