import { defineHandler } from "nitro";

export default defineHandler(() => ({
  userAgent: navigator.userAgent,
  hasCaches: typeof caches !== "undefined",
  hmr: "works",
}));
