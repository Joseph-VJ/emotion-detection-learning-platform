import React from 'react';
import { Smile, Frown, AlertTriangle, Zap, Meh, ThumbsDown, Eye } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * EmotionDisplay - Shows detected emotion with all confidence scores
 */
export function EmotionDisplay({ emotion, allEmotions, confidence, reasoning }) {
  const emotionConfig = {
    happy: { 
      icon: Smile, 
      color: 'text-success', 
      bgColor: 'bg-success/10',
      label: 'Happy & Engaged',
      engagement: 'HIGH'
    },
    sad: { 
      icon: Frown, 
      color: 'text-warning', 
      bgColor: 'bg-warning/10',
      label: 'Sad/Disengaged',
      engagement: 'LOW'
    },
    angry: { 
      icon: AlertTriangle, 
      color: 'text-danger', 
      bgColor: 'bg-danger/10',
      label: 'Frustrated',
      engagement: 'MEDIUM'
    },
    surprise: { 
      icon: Zap, 
      color: 'text-accent', 
      bgColor: 'bg-accent/10',
      label: 'Surprised/Curious',
      engagement: 'HIGH'
    },
    fear: { 
      icon: Eye, 
      color: 'text-danger', 
      bgColor: 'bg-danger/10',
      label: 'Confused/Worried',
      engagement: 'LOW'
    },
    disgust: { 
      icon: ThumbsDown, 
      color: 'text-warning', 
      bgColor: 'bg-warning/10',
      label: 'Disinterested',
      engagement: 'LOW'
    },
    neutral: { 
      icon: Meh, 
      color: 'text-text-muted', 
      bgColor: 'bg-surface-2',
      label: 'Neutral/Focused',
      engagement: 'MEDIUM'
    }
  };

  const currentEmotion = emotionConfig[emotion] || emotionConfig.neutral;
  const Icon = currentEmotion.icon;

  return (
    <div className="space-y-3">
      {/* Current Emotion */}
      <div className={cn('p-4 rounded-lg border border-surface-2', currentEmotion.bgColor)}>
        <div className="flex items-center gap-3 mb-2">
          <Icon className={cn('w-6 h-6', currentEmotion.color)} />
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <span className={cn('font-semibold', currentEmotion.color)}>
                {currentEmotion.label}
              </span>
              <span className="text-sm text-text-muted">
                {(confidence * 100).toFixed(1)}% confident
              </span>
            </div>
            <div className="text-xs text-text-muted mt-1">
              Engagement: <span className={cn(
                'font-medium',
                currentEmotion.engagement === 'HIGH' ? 'text-success' :
                currentEmotion.engagement === 'MEDIUM' ? 'text-accent' :
                'text-warning'
              )}>{currentEmotion.engagement}</span>
            </div>
          </div>
        </div>

        {/* Reasoning */}
        {reasoning && (
          <div className="mt-2 text-xs text-text-muted bg-bg-base/50 p-2 rounded">
            <span className="font-medium">Why: </span>{reasoning}
          </div>
        )}
      </div>

      {/* All Emotion Scores */}
      {allEmotions && Object.keys(allEmotions).length > 0 && (
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-text-muted mb-2">
            All Detected Emotions:
          </div>
          {Object.entries(allEmotions)
            .sort(([, a], [, b]) => b - a)
            .map(([emotionName, score]) => {
              const config = emotionConfig[emotionName] || emotionConfig.neutral;
              const EmotionIcon = config.icon;
              // Score is 0-1 range from backend, convert to percentage
              const percentage = typeof score === 'number' ? score * 100 : 0;
              
              return (
                <div key={emotionName} className="flex items-center gap-2">
                  <EmotionIcon className={cn('w-3.5 h-3.5', config.color)} />
                  <span className="text-xs text-text-muted capitalize w-16">
                    {emotionName}
                  </span>
                  <div className="flex-1 bg-surface-2 rounded-full h-1.5">
                    <div
                      className={cn('h-full rounded-full transition-all', 
                        emotionName === emotion ? 'bg-primary' : config.bgColor
                      )}
                      style={{ width: `${Math.min(100, percentage)}%` }}
                    />
                  </div>
                  <span className="text-xs text-text-muted w-12 text-right">
                    {percentage.toFixed(1)}%
                  </span>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}
