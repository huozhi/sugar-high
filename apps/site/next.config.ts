import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
}

export default nextConfig
