import { defineHandler } from "nitro";

export default defineHandler((event) => {
  const runtime = (event.req as any).runtime;
  return {
    userAgent: navigator.userAgent,
    runtimeName: runtime?.name,
    hasEnv: !!runtime?.cloudflare?.env,
    hasWaitUntil: typeof runtime?.cloudflare?.context?.waitUntil === "function",
  };
});
