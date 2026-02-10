import React from 'react';

export default function TestApp() {
  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: '#10141d',
      color: '#e2e8f0',
      fontFamily: 'system-ui'
    }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: '48px', marginBottom: '24px' }}>✅ React is Working!</h1>
        <p style={{ fontSize: '18px', opacity: 0.8 }}>
          This confirms React can render successfully.
        </p>
        <p style={{ marginTop: '24px', fontSize: '14px', opacity: 0.6 }}>
          If you see this, the issue is in App.jsx or its dependencies.
        </p>
      </div>
    </div>
  );
}
