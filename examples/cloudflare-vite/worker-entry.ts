// Worker entry for @cloudflare/vite-plugin: re-export Nitro's own
// cloudflare-module runtime entry (default fetch handler + named handlers).
// Referenced via relative path because nitro's package exports don't expose
// preset runtime entries (spike-only; a real preset would resolve this internally).
import { DurableObject } from "cloudflare:workers";

export * from "../../dist/presets/cloudflare/runtime/cloudflare-module.mjs";
export { default } from "../../dist/presets/cloudflare/runtime/cloudflare-module.mjs";

// Custom user Durable Object exported from the worker entry —
// the thing nitrojs/nitro#3378 / #3431 cannot do.
export class Counter extends DurableObject {
  async increment(): Promise<number> {
    const count = ((await this.ctx.storage.get<number>("count")) ?? 0) + 1;
    await this.ctx.storage.put("count", count);
    return count;
  }

  override async fetch(req: Request): Promise<Response> {
    // Echo the forwarded body to prove the request streamed through intact
    const body = req.body ? await req.text() : null;
    return Response.json({ forwarded: true, method: req.method, body });
  }
}
