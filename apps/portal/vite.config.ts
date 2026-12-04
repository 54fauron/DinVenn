import { legalPlugin } from "../../scripts/legal-pages.mjs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react(), legalPlugin({ portal: true })],
});
