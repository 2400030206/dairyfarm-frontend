import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const api = env.VITE_API_BASE_URL
  if (
    mode === 'production' &&
    api &&
    new URL(api).protocol !== 'https:' &&
    !['localhost', '127.0.0.1'].includes(new URL(api).hostname)
  )
    throw new Error('Use HTTPS for the deployed API')
  const proxy = {
    '/api': {
      target: api || 'http://127.0.0.1:8080',
      changeOrigin: true,
      configure(server) {
        // Both local servers proxy the request under their own origin.
        server.on('proxyReq', (request) => {
          request.removeHeader('origin')
        })
      },
    },
  }
  // Keep graphics and reporting dependencies out of the initial storefront download.
  const codeSplitting = {
    groups: [
      { name: 'react', test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 30 },
      { name: 'three-core', test: /[\\/]three[\\/]build[\\/]three\.core\.js$/, priority: 20 },
      { name: 'three-webgl', test: /[\\/]three[\\/]build[\\/]three\.module\.js$/, priority: 10 },
      { name: 'chart-math', test: /[\\/]node_modules[\\/](d3-[^\\/]+|victory-vendor)[\\/]/ },
    ],
  }
  return {
    plugins: [react(), tailwindcss()],
    server: { port: 5173, strictPort: true, proxy },
    preview: { port: 4173, strictPort: true, proxy },
    build: { target: 'es2022', rolldownOptions: { output: { codeSplitting } } },
  }
})
