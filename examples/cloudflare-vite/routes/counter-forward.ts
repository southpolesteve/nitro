import { defineHandler } from "nitro";

// Forward the original request (body included) to a Durable Object —
// the case that breaks in Nitro today (nitrojs/nitro#3499).
export default defineHandler((event) => {
  const env = (event.req as any).runtime?.cloudflare?.env;
  const ns = env.COUNTER;
  const stub = ns.get(ns.idFromName("spike"));
  return stub.fetch(event.req as Request);
});
