import type { NextConfig } from "next";
import catalog from "./catalog.json";

/** Path the site is served under, e.g. "/skills" on a GitHub project page. */
const basePath = new URL(catalog.marketplace.siteUrl).pathname.replace(/\/$/, "");

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
