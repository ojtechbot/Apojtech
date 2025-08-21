import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
      {
        protocol: 'https',
        hostname: 'i.pravatar.cc',
      },
      {
        protocol: 'https',
        hostname: 'encrypted-tbn0.gstatic.com',
      },
    ],
  },
  devIndicators: {
    buildActivity: false,
  },
  webpack: (config) => {
    config.externals = [
      ...config.externals, 
      'handlebars',
      '@opentelemetry/exporter-jaeger',
      '@genkit-ai/firebase'
    ];
    return config;
  }
};

export default nextConfig;