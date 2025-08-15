import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export', // Essential for static export to Firebase Hosting
  trailingSlash: true, // Recommended for Firebase Hosting
  skipTrailingSlashRedirect: true,
  skipMiddlewareUrlNormalize: true,
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    unoptimized: true, // Required for static exports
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
