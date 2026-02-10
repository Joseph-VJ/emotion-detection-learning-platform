import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // Log for devtools
    console.error('App crashed:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FDFBF7', color: '#1E293B', padding: '24px' }}>
          <div style={{ maxWidth: '720px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '12px' }}>App error</h1>
            <p style={{ opacity: 0.8, marginBottom: '12px' }}>A runtime error prevented the UI from rendering.</p>
            <pre style={{ whiteSpace: 'pre-wrap', background: '#F1F5F9', border: '1px solid #E2E8F0', padding: '12px', borderRadius: '8px' }}>{this.state.error?.message || 'Unknown error'}</pre>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const rootElement = document.getElementById('root');

if (!rootElement) {
  document.body.innerHTML = '<div style="padding:16px;font-family:system-ui">Root element not found (#root)</div>';
} else {
  createRoot(rootElement).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>
  );
}
