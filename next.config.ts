import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['@supabase/supabase-js']
  },
  // Увеличиваем лимиты для загрузки файлов
  api: {
    bodyParser: {
      sizeLimit: '2gb', // 2GB лимит для API запросов
    },
  },
  // Увеличиваем лимиты для форм
  serverRuntimeConfig: {
    maxFileSize: 2 * 1024 * 1024 * 1024, // 2GB
  },
  // Увеличиваем лимиты для клиентских запросов
  publicRuntimeConfig: {
    maxFileSize: 2 * 1024 * 1024 * 1024, // 2GB
  }
};

export default nextConfig;
