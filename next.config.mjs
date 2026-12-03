/** @type {import('next').NextConfig} */
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const remotePatterns = supabaseUrl
  ? (() => {
      const { protocol, hostname, port } = new URL(supabaseUrl);
      return [
        {
          protocol: protocol.replace(':', ''),
          hostname,
          port,
          pathname: '/storage/v1/object/public/portfolio/**',
        },
      ];
    })()
  : [];

const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
    remotePatterns,
  },
};

export default nextConfig;
