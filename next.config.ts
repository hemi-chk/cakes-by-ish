import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents (and partialPrefetching, which needs it) is off: on Workers it hangs every request
  // because the runtime's setTimeout doesn't behave the way Cache Components expects.
  // Workers can't run Next's built-in image optimiser without a Cloudflare Images binding. Images in
  // public/images are already resized and compressed by `pnpm images`, so serve them as-is for now.
  // TODO before launch: switch to Cloudflare Images for AVIF/WebP and per-device sizes.
  images: { unoptimized: true },
  // Temporary (307) so browsers don't remember them. Pages that aren't built yet can point at
  // /coming-soon here the same way.
  async redirects() {
    return [
      // Old admin sign-in address.
      { source: "/sign-in", destination: "/admin/sign-in", permanent: false },
      // Short, shareable link to the custom request form with Cupcakes picked.
      { source: "/custom-cupcakes", destination: "/custom-cakes?type=cupcakes", permanent: false },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

// Gives `next dev` the same Cloudflare bindings (local D1) and .dev.vars secrets as the deployed Worker.
initOpenNextCloudflareForDev();
