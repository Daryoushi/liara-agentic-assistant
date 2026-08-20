/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'media.liara.ir',
      },
      {
        protocol: 'https',
        hostname: 'docs.liara.ir',
      },
    ],
  },
};

export default nextConfig;
