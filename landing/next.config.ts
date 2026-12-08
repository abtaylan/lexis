import type { NextConfig } from "next";

// lexiswords.com = landing; web uygulaması app.lexiswords.com'da.
// QR kod (lexiswords.com/indir) ve makale paylaşım linkleri (lexiswords.com/a/<slug>) web uygulamasına yönlenir.
const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      { source: "/indir", destination: "https://app.lexiswords.com/indir", permanent: false },
      { source: "/a/:slug", destination: "https://app.lexiswords.com/a/:slug", permanent: false },
    ];
  },
};

export default nextConfig;
