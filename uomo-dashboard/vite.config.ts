import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The API only accepts requests from this port in development
export default defineConfig({
  plugins: [react()],
  server: { port: 5174, strictPort: true },
});
