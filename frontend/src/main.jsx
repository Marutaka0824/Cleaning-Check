import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// import './index.css'  // ← この行をコメントアウトまたは削除
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)