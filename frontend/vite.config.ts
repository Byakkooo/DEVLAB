import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Le frontend appelle "/api/..." : en développement, Vite relaie ces requêtes
// vers le backend Flask (port 5050). Pas besoin de CORS : même origine pour le navigateur.
const BACKEND = process.env.DEVLAB_BACKEND_URL ?? "http://127.0.0.1:5050";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Par défaut : uniquement cette machine. scripts/start-phone.ps1 passe l'IP Tailscale
    // (--host 100.x.y.z) pour que seuls VOS appareils Tailscale y accèdent, pas le Wi-Fi local.
    host: process.env.DEVLAB_HOST ?? "localhost",
    strictPort: true,
    allowedHosts: [".ts.net"], // noms MagicDNS Tailscale (ex. mon-pc.tailnet.ts.net)
    proxy: {
      "/api": BACKEND,
      "/health": BACKEND,
    },
  },
  build: {
    chunkSizeWarningLimit: 4000,
  },
});
