import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: false,
  allowedDevOrigins: [
    "topup.kangwifi.eu.org",
    "http://topup.kangwifi.eu.org",
    "https://topup.kangwifi.eu.org",
    "http://localhost:3003",
    "http://127.0.0.1:3003",
  ],
};

export default nextConfig;
