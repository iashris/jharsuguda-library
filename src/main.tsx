import React from 'react';
import ReactDOM from 'react-dom/client';
import { ConfigProvider, theme } from 'antd';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: '#c8964a',
          colorBgBase: '#1a1612',
          colorTextBase: '#e8dcc4',
          fontFamily: "'IBM Plex Sans', system-ui, sans-serif",
          borderRadius: 2,
        },
      }}
    >
      <App />
    </ConfigProvider>
  </React.StrictMode>
);
