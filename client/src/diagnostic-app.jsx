import React, { useState, useEffect } from 'react';

// Test imports one by one
console.log('✅ Step 1: React imports work');

try {
  // Test GameContext
  const { GameProvider, useGame } = require('./context/GameContext');
  console.log('✅ Step 2: GameContext imported');
} catch (e) {
  console.error('❌ GameContext failed:', e.message);
}

export default function DiagnosticApp() {
  const [step, setStep] = useState('Starting diagnostics...');

  useEffect(() => {
    async function testImports() {
      const results = [];
      
      // Test each import
      try {
        await import('./context/GameContext');
        results.push('✅ GameContext');
      } catch (e) {
        results.push('❌ GameContext: ' + e.message);
      }

      try {
        await import('./pages/Login');
        results.push('✅ Login');
      } catch (e) {
        results.push('❌ Login: ' + e.message);
      }

      try {
        await import('./pages/Dashboard');
        results.push('✅ Dashboard');
      } catch (e) {
        results.push('❌ Dashboard: ' + e.message);
      }

      try {
        await import('./components/game/LevelUpModal');
        results.push('✅ LevelUpModal');
      } catch (e) {
        results.push('❌ LevelUpModal: ' + e.message);
      }

      setStep(results.join('\n'));
    }
    
    testImports();
  }, []);

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#10141d',
      color: '#e2e8f0',
      fontFamily: 'monospace',
      padding: '40px'
    }}>
      <h1 style={{ fontSize: '24px', marginBottom: '24px' }}>🔍 Import Diagnostics</h1>
      <pre style={{ 
        background: '#1e222f', 
        padding: '20px', 
        borderRadius: '8px',
        whiteSpace: 'pre-wrap'
      }}>
        {step}
      </pre>
    </div>
  );
}
