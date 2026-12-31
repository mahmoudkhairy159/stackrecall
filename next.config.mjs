import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

// Served at the domain root (commitserve.com). GitHub Pages compatibility was
// dropped when the site moved to its own domain — no basePath needed.
const basePath = '';

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  output: 'export',
  // Pages has both `behavioral/` and `behavioral.html` otherwise, and serves neither reliably.
  trailingSlash: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default withMDX(config);
