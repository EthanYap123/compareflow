import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // During `npm run dev`, send API calls to the Compose stack's Caddy
    proxy: { "/api": "http://localhost:8000" },
  },
});
