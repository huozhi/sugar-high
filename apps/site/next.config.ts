import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  agentRules: false,
  async redirects() {
    return [
      { source: '/theme', destination: '/#themes', permanent: true },
      { source: '/themes', destination: '/#themes', permanent: true },
    ]
  },
  experimental: { agentUpgrade: false },
}

export default nextConfig
