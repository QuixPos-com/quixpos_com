import { defineConfig } from 'vite'
import preact from '@preact/preset-vite'

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [preact()],
  server: {
    proxy: {
      '/api': {
        target: process.env.API_PROXY_TARGET || 'http://localhost:4300',
        changeOrigin: true,
      },
      '/.well-known': {
        target: process.env.API_PROXY_TARGET || 'http://localhost:4300',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    manifest: !isSsrBuild,
    ...(isSsrBuild
      ? {}
      : {
          rolldownOptions: {
            output: {
              manualChunks: (id) => {
                if (id.includes('zxing-wasm')) {
                  return 'zxing'
                }
                if (/[\\/]node_modules[\\/]three[\\/]/.test(id)) {
                  return 'three'
                }
                if (/[\\/]node_modules[\\/]preact[\\/]/.test(id)) {
                  return 'preact'
                }
              },
            },
          },
        }),
  },
}))
