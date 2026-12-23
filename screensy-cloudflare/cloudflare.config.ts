import { bindings, defineConfig, exports } from "cf/config";

export default defineConfig({
  worker: {
    name: "screensy",
    entrypoint: "worker.ts",
    compatibilityDate: "2026-11-04",
    assets: {
      // The page and the WebSocket upgrades go through the Worker; Static Assets serve every other path directly
      runWorkerFirst: ["/", "/index.html"],
      // Serve /translations/ja.html as it is, instead of redirecting it to /translations/ja
      htmlHandling: "none",
    },
    env: {
      ASSETS: bindings.assets(),
      RENDEZVOUS: bindings.durableObject({ worker: "screensy", exportName: "Rendezvous" }),
      // The SCREENSY_* variables of rooms.ts go here, for example:
      // SCREENSY_STUN_URLS: bindings.text("stun:stun.example.com:3478"),
    },
    exports: {
      // The Workers Free plan only has Durable Objects with SQLite storage. The rooms live in memory and store nothing.
      Rendezvous: exports.durableObject({ storage: "sqlite" }),
    },
    observability: { enabled: true },
  },
});
