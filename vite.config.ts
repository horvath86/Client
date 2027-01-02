import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import mkcert from "vite-plugin-mkcert";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  build: {
    outDir: "../../Reactivities/API/wwwroot",
    chunkSizeWarningLimit: 1500,
    emptyOutDir: true,
  },
  server: { port: 3000 },
  plugins: [react(), mkcert(), babel({ presets: [reactCompilerPreset()] })],
});
