import { defineWranglerConfig } from "wrangler/experimental-config";

// cf bundles the Worker with Wrangler. The rest of the configuration is in cloudflare.config.ts.
export default defineWranglerConfig({
  // Written by build.mjs from screensy-website
  assetsDirectory: "./public",
});
