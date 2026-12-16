import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: "/flavours",
        destination: "/",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
