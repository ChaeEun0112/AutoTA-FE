import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { ADMIN_STATUS_PATH, JUDGE_FAILURES_PATH } from "./src/api/admin";
import type { ApiFailure, FieldError } from "./src/api/types";
import { DEMO_ADMIN_STATUS, DEMO_JUDGE_FAILURES } from "./src/mocks/admin";

export default defineConfig({
  server: { port: 5173, strictPort: true },
  plugins: [react(), tailwindcss()],
});
