import React from 'react';
import { motion } from 'framer-motion';
import { Home, ArrowLeft, Compass } from 'lucide-react';
import { cn } from '../lib/utils';

/**
 * NotFound - 404 Not Found page
 */
export function NotFound({ onNavigate }) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center px-4"
      >
        {/* 404 Number */}
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
          className="mb-6"
        >
          <h1 className="text-[180px] font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-cobalt-light leading-none">
            404
          </h1>
        </motion.div>

        {/* Message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-3xl font-bold text-text-primary mb-3">Page Not Found</h2>
          <p className="text-text-muted text-lg mb-8 max-w-md mx-auto">
            Oops! The page you're looking for seems to have wandered off into the digital wilderness.
          </p>
        </motion.div>

        {/* Animated Character */}
        <motion.div
          animate={{
            y: [0, -10, 0],
            rotate: [0, 5, -5, 0]
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
          className="mb-8"
        >
          <div className="text-8xl">🔦</div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex items-center justify-center gap-4"
        >
          <button
            onClick={() => window.history.back()}
            className="px-6 py-3 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-xl transition-all flex items-center gap-2 interactive border border-slate-200"
          >
            <ArrowLeft className="w-5 h-5" />
            Go Back
          </button>
          <button
            onClick={() => onNavigate('dashboard')}
            className="px-6 py-3 bg-gradient-to-r from-primary to-cobalt-light hover:scale-105 text-white rounded-xl transition-all flex items-center gap-2 interactive"
          >
            <Home className="w-5 h-5" />
            Go to Dashboard
          </button>
        </motion.div>

        {/* Fun Suggestion */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-12 p-4 glass-panel rounded-xl border border-slate-200 inline-block"
        >
          <div className="flex items-center gap-3 text-text-muted">
            <Compass className="w-5 h-5 text-primary" />
            <span>Try exploring the Quest Map or check out the Daily Challenges!</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * ErrorBoundary - Fallback UI for errors
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center px-4"
          >
            <div className="text-6xl mb-4">🚨</div>
            <h1 className="text-2xl font-bold text-text-primary mb-2">Oops! Something went wrong</h1>
            <p className="text-text-muted mb-6">
              {this.state.error?.message || 'An unexpected error occurred'}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-gradient-to-r from-primary to-cobalt-light text-white rounded-xl hover:scale-105 transition-all interactive"
            >
              Reload Page
            </button>
          </motion.div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default NotFound;
