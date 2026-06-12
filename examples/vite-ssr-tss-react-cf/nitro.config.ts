import { defineConfig } from "nitro";

export default defineConfig({
  preset: "cloudflare-module",
  output: {
    dir: "dist",
    serverDir: "{{ output.dir }}/nitro",
    publicDir: "{{ output.dir }}/client",
  },
  cloudflare: {
    deployConfig: false,
  },
  // @cloudflare/vite-plugin owns the workerd runtime for the nitro env;
  // nitro's own runner only hosts service environments (SSR) — run those in Node.
  devServer: {
    runner: "node-worker",
  },
});
