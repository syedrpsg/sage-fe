import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const basePath = env.VITE_BASE_PATH || '/sageai'

  return {
    plugins: [react()],
    base: `${basePath}/`,
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 5173,
      proxy: {
        [`${basePath}/api`]: {
          target: 'http://localhost:5001',
          changeOrigin: true,
          rewrite: (path) => path.replace(new RegExp(`^${basePath}`), ''),
        },
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: true,
    },
  }
})
