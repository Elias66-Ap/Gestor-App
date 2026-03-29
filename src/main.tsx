import React from 'react'
import ReactDOM from 'react-dom/client'
import { createRoot } from 'react-dom/client'
import { AuthProvider } from './Context/AuthContext';
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider> {/* <--- EL PADRE DE TODOS */}
        <App />
    </AuthProvider>
  </React.StrictMode>,
)
