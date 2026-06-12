import { defineConfig } from "vite";
import { nitro } from "nitro/vite";
import { cloudflare } from "@cloudflare/vite-plugin";

// One codebase, two targets:
// - default:        Cloudflare Workers via @cloudflare/vite-plugin (dev + build + deploy)
// - SELF_HOST=1:    standalone Node server via Nitro's node-server preset (export/self-host)
const selfHost = process.env.SELF_HOST === "1";

export default defineConfig({
  plugins: [
    nitro(),
    // Merge the Cloudflare worker into Nitro's server environment so the
    // Cloudflare plugin owns dev runtime (workerd), build output, and deploy.
    ...(selfHost ? [] : [cloudflare({ viteEnvironment: { name: "nitro" } })]),
  ],
});
