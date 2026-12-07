import type { NextConfig } from "next";

const config: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  async headers() { return ["/api/:path*", "/cart", "/checkout", "/orders/:path*"].map(source => ({ source, headers: [{ key: "Cache-Control", value: "private, no-store" }, { key: "Referrer-Policy", value: "no-referrer" }, { key: "X-Content-Type-Options", value: "nosniff" }] })); },
  turbopack: { root: process.cwd() },
};

export default config;
