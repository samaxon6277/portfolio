import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: '/work', destination: '/projects', permanent: false },
      { source: '/start-project', destination: '/contact', permanent: false },
      { source: '/refund', destination: '/refund-policy', permanent: false },
    ];
  },
};

export default nextConfig;
