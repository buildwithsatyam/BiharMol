import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = isGitHubPages
  ? {
      output: "export",
      basePath: "/BiharMol",
      assetPrefix: "/BiharMol/",
      env: {
        NEXT_PUBLIC_BASE_PATH: "/BiharMol",
      },
      images: {
        unoptimized: true,
      },
    }
  : {
      headers: async () => [
        {
          source: "/(.*)",
          headers: [
            { key: "X-Content-Type-Options", value: "nosniff" },
            { key: "X-Frame-Options", value: "DENY" },
            { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          ],
        },
      ],
    };

export default nextConfig;
