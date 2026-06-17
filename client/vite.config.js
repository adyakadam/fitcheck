import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],

  // Proxy: any request from React to /api/... gets forwarded to our Express server.
  // This means we can write fetch('/api/wardrobe') instead of fetch('http://localhost:3001/api/wardrobe')
  // — and it avoids CORS issues in development.
  server: {
    proxy: {
      "/api": "http://localhost:3001",
      "/uploads": "http://localhost:3001",
    },
  },
});
