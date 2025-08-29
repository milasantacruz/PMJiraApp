import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

console.log('🚀 Main.tsx loading...')
console.log('📦 React version:', React.version)

// Verificar módulos cargados
console.log('📋 Loaded modules:', {
  react: !!React,
  reactDom: !!ReactDOM,
  app: !!App,
  css: true
})

const root = ReactDOM.createRoot(document.getElementById('root')!)

console.log('🌳 Root element created')

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

console.log('✅ App rendered')