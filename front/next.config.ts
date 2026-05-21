import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /** Orígenes permitidos en `next dev` al exponer el front con ngrok u otra herramienta. */
  allowedDevOrigins: [
    "*.ngrok-free.app",
    "*.ngrok-free.dev",
    "*.ngrok.io",
    "*.ngrok.app",
    "*.loca.lt",
  ],
};

export default nextConfig;
