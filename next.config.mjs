/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',

  images: {
    minimumCacheTTL: 2678400 * 6,
    formats: ['image/webp', 'image/avif'],
    dangerouslyAllowSVG: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '4elementscontadora.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'orbirental-images.s3.amazonaws.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'iac-prod-orbirental-images-bucket.s3.amazonaws.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '*.hostfully.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'hostfully.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'img.hfcdn.net',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '*.hfcdn.net',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
        pathname: '/**',
      },
    ],
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
        ],
      },
    ]
  },
}

export default nextConfig
