import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A self-contained server (.next/standalone) for the Docker image.
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  turbopack: {
    resolveAlias: {
      // Circle's wallet library (loaded only on /wallet and /approve)
      // imports jsonwebtoken but only calls decode(); the real package needs
      // Node. Browser builds get a small stand-in.
      jsonwebtoken: { browser: "./src/lib/jsonwebtoken-browser.cjs" },
    },
  },
};

export default nextConfig;
