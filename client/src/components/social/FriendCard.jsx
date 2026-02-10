import React from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, UserMinus, Trophy, Clock, Zap } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * FriendCard - Displays a friend in the friends list
 */
export function FriendCard({ friend, onMessage, onRemove, size = 'md' }) {
  const isOnline = friend.online;
  const isPlaying = friend.currentMission;

  const sizes = {
    sm: { container: 'p-2', avatar: 'w-8 h-8', text: 'text-sm' },
    md: { container: 'p-3', avatar: 'w-10 h-10', text: 'text-base' },
    lg: { container: 'p-4', avatar: 'w-12 h-12', text: 'text-lg' },
  };

  const sizeClasses = sizes[size];

  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      className={cn(
        "glass-panel rounded-lg border transition-all",
        sizeClasses.container,
        isOnline ? "border-green-500/20 bg-green-500/5" : "border-white/10"
      )}
    >
      <div className="flex items-center gap-3">
        {/* Avatar with online indicator */}
        <div className="relative">
          <img
            src={friend.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${friend.name}`}
            alt={friend.name}
            className={cn(
              "rounded-full object-cover",
              sizeClasses.avatar
            )}
          />
          {isOnline && (
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-surface-1" />
          )}
          {isPlaying && (
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
              <Zap className="w-3 h-3 text-white" />
            </div>
          )}
        </div>

        {/* Friend Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className={cn("font-semibold text-white truncate", sizeClasses.text)}>
              {friend.name}
            </h3>
            {friend.level && (
              <span className="px-1.5 py-0.5 bg-primary/20 text-primary text-xs rounded-full font-medium">
                Lvl {friend.level}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-text-muted mt-1">
            {isPlaying ? (
              <span className="text-primary">Playing: {friend.currentMission}</span>
            ) : isOnline ? (
              <span className="text-green-400">Online</span>
            ) : (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {friend.lastSeen}
              </span>
            )}

            {friend.xp && (
              <span className="flex items-center gap-1">
                <Trophy className="w-3 h-3 text-amber-400" />
                {friend.xp.toLocaleString()} XP
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onMessage(friend)}
            className="p-2 bg-primary/20 hover:bg-primary/30 text-primary rounded-lg transition-all interactive"
            title="Send message"
          >
            <MessageCircle className="w-4 h-4" />
          </button>
          <button
            onClick={() => onRemove(friend.id)}
            className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-all interactive"
            title="Remove friend"
          >
            <UserMinus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default FriendCard;
