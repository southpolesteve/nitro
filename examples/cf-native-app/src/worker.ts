// A typical platform-generated app: plain Workers fetch handler, KV, env vars.
// No framework, no Nitro — pure Cloudflare-native.

interface Env {
  APP_NAME: string;
  DATA: KVNamespace;
}

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(req.url);

    if (url.pathname === "/api/visits") {
      const visits = Number((await env.DATA.get("visits")) ?? 0) + 1;
      ctx.waitUntil(env.DATA.put("visits", String(visits)));
      return Response.json({ app: env.APP_NAME, visits });
    }

    return new Response(`Hello from ${env.APP_NAME}`);
  },
} satisfies ExportedHandler<Env>;
