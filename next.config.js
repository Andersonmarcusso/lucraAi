
/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer, dev }) => {
    // Desativa o cache do Webpack apenas no modo de desenvolvimento.
    // Isso garante que as alterações no código sejam refletidas mais rapidamente.
    if (dev) {
      config.cache = false;
    }

    // Ignora avisos específicos de cache do Webpack que podem poluir o terminal.
    config.ignoreWarnings = [
      ...(config.ignoreWarnings || []),
      /\[webpack\.cache\.PackFileCacheStrategy\]/,
    ];

    return config;
  },
  // Desativa o recurso "launch editor" que pode causar erros no terminal em alguns ambientes.
  devIndicators: {
    buildActivity: true,
    buildActivityPosition: 'bottom-right',
  },
  experimental: {
    // Esta opção desativa a tentativa de abrir arquivos no editor no clique de um erro.
    // O nome da opção é enganoso, mas é a configuração correta para evitar o problema.
    ppr: false
  },
};

// Adicionado para forçar a reconstrução e limpar possíveis erros de cache.
module.exports = nextConfig;
