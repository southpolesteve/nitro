import { defineConfig } from "nitro";

export default defineConfig({
  preset: "cloudflare-module",
  serverDir: "./",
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
