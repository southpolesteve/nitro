// Nitro server entry for self-host builds. Wraps the unmodified Cloudflare
// worker with Node-side binding shims. The original src/worker.ts is untouched.
import worker from "./src/worker.ts";
import { makeEnv, makeCtx } from "./shim/cf-env.ts";

const env = makeEnv() as any;

export default {
  fetch: (req: Request) => worker.fetch(req, env, makeCtx() as any),
};
