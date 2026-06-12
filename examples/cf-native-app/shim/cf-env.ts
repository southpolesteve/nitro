// Node-side shims for Cloudflare bindings, used only in self-host builds.
// Maps each wrangler binding to a portable equivalent.
import { createStorage, type Storage } from "unstorage";
import fsDriver from "unstorage/drivers/fs";

function kvFromStorage(storage: Storage): any {
  return {
    async get(key: string) {
      const value = await storage.getItem(key);
      return value == null ? null : String(value);
    },
    async put(key: string, value: string) {
      await storage.setItem(key, value);
    },
    async delete(key: string) {
      await storage.removeItem(key);
    },
    async list(options?: { prefix?: string }) {
      const keys = await storage.getKeys(options?.prefix);
      return { keys: keys.map((name) => ({ name })), list_complete: true };
    },
  };
}

export function makeEnv() {
  return {
    // vars/secrets -> process.env (see .env.self-host)
    APP_NAME: process.env.APP_NAME ?? "vibe-app",
    // KV namespace "DATA" -> filesystem-backed storage
    DATA: kvFromStorage(createStorage({ driver: fsDriver({ base: "./.data/kv/DATA" }) })),
  };
}

export function makeCtx() {
  return {
    waitUntil(promise: Promise<unknown>) {
      promise.catch((error) => console.error("waitUntil:", error));
    },
    passThroughOnException() {},
  };
}
