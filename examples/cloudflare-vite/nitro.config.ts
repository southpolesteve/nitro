import { defineConfig } from "nitro";

export default defineConfig({
  preset: "cloudflare-module",
  serverDir: "./",
  // Align Nitro's output layout with @cloudflare/vite-plugin's expectations
  // (worker env -> dist/<envName>, client assets -> dist/client)
  output: {
    dir: "dist",
    serverDir: "{{ output.dir }}/nitro",
    publicDir: "{{ output.dir }}/client",
  },
  cloudflare: {
    // @cloudflare/vite-plugin owns the output wrangler.json + deploy handshake
    deployConfig: false,
  },
});
