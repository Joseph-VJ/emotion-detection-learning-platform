import React from 'react';
import { Trophy, Zap, Flame, Gift, CheckCircle, X, Lock, Eye, EyeOff } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * RewardToast - Floating toast notification for rewards
 * Part of the "Dopamine Layer"
 */
export function RewardToast({
  type,
  message,
  amount,
  onClose,
  className
}) {
  const icons = {
    xp: Zap,
    streak: Flame,
    daily: Gift,
    complete: CheckCircle,
    rank: Trophy,
    locked: Lock,
    start: CheckCircle,
    'privacy-on': EyeOff,
    'privacy-off': Eye,
  };

  const colors = {
    xp: 'text-primary',
    streak: 'text-warning',
    daily: 'text-warning',
    complete: 'text-success',
    rank: 'text-warning',
    locked: 'text-text-muted',
    start: 'text-primary',
    'privacy-on': 'text-text-muted',
    'privacy-off': 'text-success',
  };

  const Icon = icons[type] || Gift;
  const colorClass = colors[type] || 'text-primary';

  return (
    <div className={cn('toast-reward', className)}>
      <div className={cn('p-2 rounded-full bg-surface-1', colorClass)}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-text-primary">{message}</p>
        {amount && (
          <p className={cn('font-pixel text-lg', colorClass)}>
            +{amount}
          </p>
        )}
      </div>
      <button 
        onClick={onClose}
        className="p-1 rounded hover:bg-surface-1 text-text-muted transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

/**
 * ToastContainer - Manages multiple toast notifications
 */
export function ToastContainer({ toasts, onRemove }) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <RewardToast
          key={toast.id}
          type={toast.type}
          message={toast.message}
          amount={toast.amount}
          onClose={() => onRemove?.(toast.id)}
        />
      ))}
    </div>
  );
}
