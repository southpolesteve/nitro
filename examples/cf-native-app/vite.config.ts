import { defineConfig } from "vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import { nitro } from "nitro/vite";

// Default: Cloudflare Workers via @cloudflare/vite-plugin.
// SELF_HOST=1: standalone Node server via Nitro (export/self-host path).
const selfHost = process.env.SELF_HOST === "1";

export default defineConfig({
  plugins: selfHost ? [nitro()] : [cloudflare()],
});
