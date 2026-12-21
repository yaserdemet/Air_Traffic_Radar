import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv, type Plugin } from "vite"
import { proxyRequest, type Env } from "./server/proxy.js"

// Geliştirmede ve `vite preview`de Vercel fonksiyonunun yerini tutar.
function apiProxy(env: Env): Plugin {
  const handler: import("vite").Connect.NextHandleFunction = async (req, res, next) => {
    const url = new URL(req.url ?? "", "http://localhost")
    const match = url.pathname.match(/^\/proxy\/([a-z]+)\/(.+)$/)
    if (!match || req.method !== "GET") return next()

    const result = await proxyRequest(match[1], match[2], url.searchParams, env)
    res.statusCode = result.status
    res.setHeader("Content-Type", result.contentType)
    res.end(result.body)
  }

  return {
    name: "api-proxy",
    configureServer: (server) => void server.middlewares.use(handler),
    configurePreviewServer: (server) => void server.middlewares.use(handler),
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), apiProxy(loadEnv(mode, process.cwd(), ""))],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}))
