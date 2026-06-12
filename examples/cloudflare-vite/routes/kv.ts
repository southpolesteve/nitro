import { defineHandler } from "nitro";

export default defineHandler(async (event) => {
  const env = (event.req as any).runtime?.cloudflare?.env;
  await env.SPIKE_KV.put("hit", new Date().toISOString());
  return { kv: await env.SPIKE_KV.get("hit") };
});
