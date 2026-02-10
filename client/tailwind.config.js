/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Cobalt & Ivory Design System
        'bg-base': '#FDFBF7',        // Ivory canvas (was #10141d)
        'surface': '#FFFFFF',         // Legacy surface alias for migrated pages
        'surface-1': '#FFFFFF',       // White surface (was #1e222f)
        'surface-2': '#F1F5F9',       // Slate-100 (was #242a3a)
        'surface-3': '#E2E8F0',       // Slate-200 for hover/secondary fills
        'border': '#E2E8F0',          // Unified border token
        'primary': '#0047AB',         // Cobalt blue (was #4f46e5)
        'primary-hover': '#002D62',   // Cobalt dark (was #4338ca)
        'primary-light': '#4169E1',   // Royal blue for accents
        'primary-subtle': 'rgba(0, 71, 171, 0.08)', // Cobalt subtle bg
        'success': '#10B981',         // Emerald (kept same)
        'warning': '#F59E0B',         // Amber (kept same)
        'danger': '#EF4444',          // Red (kept same)
        'info': '#06B6D4',            // Cyan (kept same)
        'text-primary': '#1E293B',    // Slate-800 (was #e2e8f0)
        'text-muted': '#64748B',      // Slate-500 (was #94a3b8)
        // Additional Cobalt & Ivory tokens
        'cobalt': {
          DEFAULT: '#0047AB',
          dark: '#002D62',
          light: '#4169E1',
          subtle: 'rgba(0, 71, 171, 0.08)'
        },
        'ivory': {
          DEFAULT: '#FFFFF0',
          canvas: '#FDFBF7',
          surface: '#FFFFFF'
        },
        'emerald': {
          soft: '#34D399',
          action: '#10B981',
          dark: '#059669'
        }
      },
      fontFamily: {
        'inter': ['Inter', 'system-ui', 'sans-serif'],
        'pixel': ['VT323', 'monospace'],
      },
      animation: {
        'scan': 'scan 3s linear infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'fade-in': 'fadeIn 0.3s ease-out',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(0, 71, 171, 0.3)' },
          '100%': { boxShadow: '0 0 20px rgba(0, 71, 171, 0.6)' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}
