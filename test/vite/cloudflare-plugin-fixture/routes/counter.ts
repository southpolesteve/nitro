import { defineHandler } from "nitro";

export default defineHandler(async (event) => {
  const env = (event.req as any).runtime?.cloudflare?.env;
  const ns = env.COUNTER;
  const stub = ns.get(ns.idFromName("test"));
  return { count: await stub.increment() };
});
