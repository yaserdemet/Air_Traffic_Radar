import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      "/api-proxy": {
        target: "https://opensky-network.org/api",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-proxy/, ""),
      },
      "/auth-proxy": {
        target: "https://auth.opensky-network.org",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/auth-proxy/, ""),
      },
      "/airport-proxy": {
        target: "https://aerodatabox.p.rapidapi.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/airport-proxy/, ""),
      },
      "/weather-proxy": {
        target: "https://api.openweathermap.org/data/2.5",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/weather-proxy/, ""),
      },
      "/checkwx-proxy": {
        target: "https://api.checkwx.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/checkwx-proxy/, ""),
      },
    },
  },
});
