import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  transpilePackages: ["@collabx/ui"],
  allowedDevOrigins: ["127.0.2.2"],
};

export default nextConfig;
