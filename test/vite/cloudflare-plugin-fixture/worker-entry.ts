// Re-export Nitro's cloudflare-module runtime entry (default fetch handler +
// named handlers) and add a user Durable Object class.
import { DurableObject } from "cloudflare:workers";

export * from "../../../dist/presets/cloudflare/runtime/cloudflare-module.mjs";
export { default } from "../../../dist/presets/cloudflare/runtime/cloudflare-module.mjs";

export class Counter extends DurableObject {
  async increment(): Promise<number> {
    const count = ((await this.ctx.storage.get<number>("count")) ?? 0) + 1;
    await this.ctx.storage.put("count", count);
    return count;
  }

  override async fetch(req: Request): Promise<Response> {
    const body = req.body ? await req.text() : null;
    return Response.json({ forwarded: true, method: req.method, body });
  }
}
