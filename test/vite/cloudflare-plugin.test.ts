import { promises as fsp } from "node:fs";
import { fileURLToPath } from "node:url";
import type { ViteDevServer } from "vite";
import { describe, test, expect, beforeAll, afterAll } from "vitest";

const { createServer, createBuilder } = (await import(
  process.env.NITRO_VITE_PKG || "vite"
)) as typeof import("vite");

// Delegation mode: @cloudflare/vite-plugin owns the nitro environment's
// dev runtime (workerd via Miniflare), build output wrangler.json, and the
// wrangler deploy handshake. Nitro provides the app, routing, and entry.
describe("vite:cloudflare-plugin", () => {
  const rootDir = fileURLToPath(new URL("./cloudflare-plugin-fixture", import.meta.url));
  const originalCwd = process.cwd();

  describe("dev", () => {
    let server: ViteDevServer;
    let serverURL: string;

    beforeAll(async () => {
      process.chdir(rootDir);
      server = await createServer({ root: rootDir });
      await server.listen("0" as unknown as number);
      const addr = server.httpServer?.address() as { port: number; address: string; family: string };
      serverURL = `http://${addr.family === "IPv6" ? `[${addr.address}]` : addr.address}:${addr.port}`;
    }, 60_000);

    afterAll(async () => {
      await server?.close();
      process.chdir(originalCwd);
    });

    test("nitro api route runs inside workerd with cloudflare runtime context", async () => {
      const res = await fetch(`${serverURL}/api/info`);
      const data = (await res.json()) as Record<string, unknown>;
      expect(data.userAgent).toBe("Cloudflare-Workers");
      expect(data.runtimeName).toBe("cloudflare");
      expect(data.hasEnv).toBe(true);
      expect(data.hasWaitUntil).toBe(true);
    });

    test("kv binding works from a nitro route", async () => {
      const res = await fetch(`${serverURL}/kv`);
      expect(await res.json()).toMatchObject({ value: "kv-works" });
    });

    test("custom durable object RPC works (nitrojs/nitro#3378)", async () => {
      const res1 = (await fetch(`${serverURL}/counter`).then((r) => r.json())) as { count: number };
      const res2 = (await fetch(`${serverURL}/counter`).then((r) => r.json())) as { count: number };
      expect(res2.count).toBe(res1.count + 1);
    });

    test("request body forwards intact to a durable object (nitrojs/nitro#3499)", async () => {
      const res = await fetch(`${serverURL}/counter-forward`, {
        method: "POST",
        body: "forwarded-body",
      });
      expect(await res.json()).toMatchObject({
        forwarded: true,
        method: "POST",
        body: "forwarded-body",
      });
    });
  });

  describe("build", () => {
    beforeAll(async () => {
      process.chdir(rootDir);
      await fsp.rm(new URL("./cloudflare-plugin-fixture/dist", import.meta.url), {
        recursive: true,
        force: true,
      });
      const builder = await createBuilder({ root: rootDir, logLevel: "warn" });
      await builder.buildApp();
    }, 120_000);

    afterAll(() => {
      process.chdir(originalCwd);
    });

    test("entry preserves custom durable object export", async () => {
      const entry = await fsp.readFile(`${rootDir}/dist/nitro/index.mjs`, "utf8");
      expect(entry).toMatch(/export \{.*Counter.*\}/);
    });

    test("plugin emits flattened output wrangler.json", async () => {
      const config = JSON.parse(await fsp.readFile(`${rootDir}/dist/nitro/wrangler.json`, "utf8"));
      expect(config.main).toBe("index.mjs");
      expect(config.no_bundle).toBe(true);
      expect(config.durable_objects.bindings).toMatchObject([
        { name: "COUNTER", class_name: "Counter" },
      ]);
    });

    test("plugin writes wrangler deploy handshake", async () => {
      const deployConfig = JSON.parse(
        await fsp.readFile(`${rootDir}/.wrangler/deploy/config.json`, "utf8")
      );
      expect(deployConfig.configPath).toMatch(/dist\/nitro\/wrangler\.json$/);
    });
  });
});
