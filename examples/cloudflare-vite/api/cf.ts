import { defineHandler } from "nitro";

export default defineHandler((event) => {
  const runtime = (event.req as any).runtime;
  return {
    route: "/api/cf",
    runtimeName: runtime?.name,
    hasEnv: !!runtime?.cloudflare?.env,
    envKeys: Object.keys(runtime?.cloudflare?.env ?? {}),
    hasWaitUntil: typeof runtime?.cloudflare?.context?.waitUntil === "function",
  };
});
