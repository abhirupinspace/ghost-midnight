import React from 'react';
import ReactDOM from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="bottom-right"
      toastOptions={{
        style: {
          background: '#1a1726',
          color: '#fff',
          border: '1px solid #2d2840',
          borderRadius: '12px',
        },
        success: { iconTheme: { primary: '#00ff88', secondary: '#0d0a1a' } },
        error: { iconTheme: { primary: '#ff4466', secondary: '#0d0a1a' } },
      }}
    />
  </React.StrictMode>,
);
