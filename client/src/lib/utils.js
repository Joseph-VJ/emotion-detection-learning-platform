import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Combines multiple class values and merges Tailwind classes
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Format number with pixel font style
 */
export function formatGameNumber(num) {
  return num.toLocaleString();
}

/**
 * Format XP display (e.g., "1,250 / 2,000")
 */
export function formatXP(current, total) {
  return `${formatGameNumber(current)} / ${formatGameNumber(total)}`;
}

/**
 * Calculate percentage for progress bars
 */
export function calculatePercentage(current, total) {
  return Math.min(100, Math.max(0, (current / total) * 100));
}

/**
 * Get rank based on score/level
 */
export function getRank(level) {
  if (level >= 50) return { rank: 'S', color: 'text-warning' };
  if (level >= 40) return { rank: 'A', color: 'text-success' };
  if (level >= 30) return { rank: 'B', color: 'text-primary' };
  if (level >= 20) return { rank: 'C', color: 'text-text-primary' };
  return { rank: 'D', color: 'text-text-muted' };
}

/**
 * Format time duration (seconds to MM:SS)
 */
export function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}
