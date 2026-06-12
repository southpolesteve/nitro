import { defineHandler } from "nitro";

export default defineHandler(async (event) => {
  const env = (event.req as any).runtime?.cloudflare?.env;
  await env.TEST_KV.put("key", "kv-works");
  return { value: await env.TEST_KV.get("key") };
});
