import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import {site,themeStyles} from './config/public'
for(const [key,value] of Object.entries(themeStyles(site.theme))) document.documentElement.style.setProperty(key,String(value))

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
