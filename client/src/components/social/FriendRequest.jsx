import React from 'react';
import { motion } from 'framer-motion';
import { UserPlus, UserX, Clock } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * FriendRequest - Display incoming friend request
 */
export function FriendRequest({ request, onAccept, onDecline }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="glass-panel rounded-xl p-4 border border-primary/30 bg-primary/5"
    >
      <div className="flex items-center gap-4">
        {/* Avatar */}
        <div className="relative">
          <img
            src={request.from.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${request.from.name}`}
            alt={request.from.name}
            className="w-14 h-14 rounded-full object-cover"
          />
          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
            <UserPlus className="w-3 h-3 text-white" />
          </div>
        </div>

        {/* Request Info */}
        <div className="flex-1">
          <h3 className="text-white font-semibold">{request.from.name}</h3>
          <p className="text-text-muted text-sm">sent you a friend request</p>
          <div className="flex items-center gap-1 text-text-muted text-xs mt-1">
            <Clock className="w-3 h-3" />
            {request.timeAgo}
          </div>

          {/* Mutual friends */}
          {request.mutualFriends > 0 && (
            <p className="text-primary text-xs mt-1">
              {request.mutualFriends} mutual friend{request.mutualFriends > 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onDecline(request.id)}
            className="p-2 bg-surface-1 hover:bg-red-500/20 text-text-muted hover:text-red-400 rounded-lg transition-all interactive"
            title="Decline"
          >
            <UserX className="w-5 h-5" />
          </button>
          <button
            onClick={() => onAccept(request.id)}
            className="px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg transition-all interactive font-medium"
          >
            Accept
          </button>
        </div>
      </div>

      {/* Message if included */}
      {request.message && (
        <div className="mt-3 p-3 bg-surface-1/50 rounded-lg">
          <p className="text-text-muted text-sm italic">"{request.message}"</p>
        </div>
      )}
    </motion.div>
  );
}

/**
 * FriendRequestList - Container for multiple friend requests
 */
export function FriendRequestList({ requests, onAccept, onDecline }) {
  if (!requests?.length) {
    return (
      <div className="text-center py-8">
        <UserPlus className="w-12 h-12 text-text-muted mx-auto mb-3" />
        <p className="text-text-muted">No pending friend requests</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {requests.map((request) => (
        <FriendRequest
          key={request.id}
          request={request}
          onAccept={onAccept}
          onDecline={onDecline}
        />
      ))}
    </div>
  );
}

export default FriendRequest;
