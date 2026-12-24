import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  basePath: process.env.NODE_ENV === 'production' ? '/portal' : '',
};

export default nextConfig;
