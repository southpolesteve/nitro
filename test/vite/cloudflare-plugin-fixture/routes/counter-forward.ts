import { defineHandler } from "nitro";

export default defineHandler((event) => {
  const env = (event.req as any).runtime?.cloudflare?.env;
  const ns = env.COUNTER;
  const stub = ns.get(ns.idFromName("test"));
  return stub.fetch(event.req as Request);
});
