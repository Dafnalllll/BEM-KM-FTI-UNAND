/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    disableStaticImages: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
    ],
  },
  webpack(config, { isServer }) {
    config.module.rules.push({
      test: /\.(png|jpe?g|gif|webp|avif|svg)$/i,
      type: "asset/resource",
      generator: {
        filename: "[name].[hash][ext]",
        outputPath: isServer ? "../static/media/" : "static/media/",
        publicPath: "/_next/static/media/",
      },
    });
    return config;
  },
};

export default nextConfig;
