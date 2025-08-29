import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

console.log('🚀 Vite config loading...')

export default defineConfig({
  plugins: [ 
    react({
      // DESHABILITAR React Refresh completamente
      fastRefresh: false,
      // Configuración mínima
      jsxRuntime: 'automatic'
    })
  ],
  
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@presentation': path.resolve(__dirname, './src/presentation'),
      '@domain': path.resolve(__dirname, './src/domain'),
      '@data': path.resolve(__dirname, './src/data'),
      '@shared': path.resolve(__dirname, './src/shared'),
    }
  },
  
  server: { 
    port: 3000, 
    open: true,
    hmr: false, // DESHABILITAR Hot Module Replacement
    watch: false // Deshabilitar watch completamente
  },
  
  // Configuración para estabilidad
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom'],
    force: true
  },
  
  // Configuración mínima
  esbuild: {
    target: 'es2020'
  }
})

console.log('✅ Vite config loaded')