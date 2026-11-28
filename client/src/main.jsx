import React from 'react';
import ReactDOM from 'react-dom/client';
// Sau khi TV1 và TV4 tạo xong Context & Redux Store thì bỏ comment để bọc quanh <App />:
// import { Provider } from 'react-redux';
// import { store } from './store/store';
// import { AuthProvider } from './context/AuthContext';
// import { ThemeProvider } from './context/ThemeContext';
// import './styles/variables.css';
import App from './App';
import './styles/global.css';
import './styles/components.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
