import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  // Mientras se programa (npm run dev), Vite reenvía las llamadas a /api hacia API_DESTINO
  // (.env.development). El navegador le habla siempre a su mismo origen, como en AWS, y por eso
  // no hay CORS. En el build (Docker) esto no se usa: ahí /api lo reenvía nginx.
  const { API_DESTINO } = loadEnv(mode, import.meta.dirname, "");
  return {
    plugins: [react(), tailwindcss()],
    server: API_DESTINO ? { proxy: { "/api": { target: API_DESTINO, changeOrigin: true } } } : {},
  };
});
