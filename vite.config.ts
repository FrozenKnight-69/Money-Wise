import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// base "./" keeps the build working on any static host or sub-path (Vercel, Netlify, GitHub Pages)
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  test: { environment: "node" },
});
