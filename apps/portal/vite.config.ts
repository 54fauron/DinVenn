import { legalPlugin } from "../../scripts/legal-pages.mjs";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig(({ mode }) => ({
  define: {
    __DINVENN_SMS_ENABLED__: JSON.stringify(
      (process.env.VITE_FIREBASE_PHONE_ENABLED ||
        loadEnv(mode, process.cwd(), "").VITE_FIREBASE_PHONE_ENABLED) ===
        "true",
    ),
  },
  plugins: [react(), legalPlugin({ portal: true })],
}));
