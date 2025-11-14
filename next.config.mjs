/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    // Adicionado para resolver 'Module not found: Can't resolve '@opentelemetry/exporter-jaeger''
    // que é uma dependência opcional do Genkit/OpenTelemetry.
    if (!isServer) {
        config.resolve.fallback = {
            ...config.resolve.fallback,
            '@opentelemetry/exporter-jaeger': false,
        };
    }

    return config;
  },
  experimental: {
    // This is required for Next.js to work with Genkit
    instrumentationHook: true,
  },
};

export default nextConfig;
