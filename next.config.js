/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.TRACE_BUILD_DIR || '.next',
  reactStrictMode: true,
  swcMinify: true,
}

module.exports = nextConfig
