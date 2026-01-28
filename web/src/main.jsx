import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App/App.jsx' // Importa o App
import './index.css' // (Se existir, senão pode apagar)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)