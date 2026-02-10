import React from 'react';
import { motion } from 'framer-motion';
import { Check, CheckCheck } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * MessageBubble - Display a single message in chat
 */
export function MessageBubble({ message, isOwn }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex max-w-[75%]",
        isOwn ? "ml-auto flex-row-reverse" : "mr-auto"
      )}
    >
      {/* Avatar (not for own messages usually shown) */}
      {!isOwn && message.sender?.avatar && (
        <img
          src={message.sender.avatar}
          alt={message.sender.name}
          className="w-8 h-8 rounded-full mr-2 self-end mb-1"
        />
      )}

      <div className={cn(
        "flex flex-col",
        isOwn ? "items-end" : "items-start"
      )}>
        {/* Sender name (group chats) */}
        {message.sender?.name && !isOwn && (
          <span className="text-text-muted text-xs mb-1 ml-1">
            {message.sender.name}
          </span>
        )}

        {/* Message bubble */}
        <div
          className={cn(
            "px-4 py-2 rounded-2xl",
            isOwn
              ? "bg-primary text-white rounded-br-sm"
              : "bg-surface-1 text-white rounded-bl-sm"
          )}
        >
          <p className="text-sm whitespace-pre-wrap break-words">
            {message.content}
          </p>

          {/* Image attachment */}
          {message.image && (
            <img
              src={message.image}
              alt="Attachment"
              className="mt-2 rounded-lg max-w-full"
            />
          )}
        </div>

        {/* Timestamp and read status */}
        <div className={cn(
          "flex items-center gap-1 mt-1 px-1",
          isOwn ? "flex-row-reverse" : "flex-row"
        )}>
          <span className="text-text-muted text-xs">
            {message.timestamp}
          </span>

          {/* Read receipts for own messages */}
          {isOwn && message.read && (
            <CheckCheck className="w-3 h-3 text-primary" />
          )}
          {isOwn && !message.read && message.delivered && (
            <Check className="w-3 h-3 text-text-muted" />
          )}
        </div>
      </div>
    </motion.div>
  );
}

/**
 * ChatInput - Message input with send button
 */
export function ChatInput({ onSend, disabled }) {
  const [text, setText] = React.useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim() && !disabled) {
      onSend(text.trim());
      setText('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type a message..."
        disabled={disabled}
        className={cn(
          "flex-1 px-4 py-2 bg-surface-1 border border-white/10 rounded-xl text-white placeholder-text-muted focus:outline-none focus:border-primary",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      />
      <button
        type="submit"
        disabled={disabled || !text.trim()}
        className={cn(
          "px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-xl transition-all",
          (disabled || !text.trim()) && "opacity-50 cursor-not-allowed"
        )}
      >
        Send
      </button>
    </form>
  );
}

/**
 * TypingIndicator - Show when someone is typing
 */
export function TypingIndicator({ users = [] }) {
  if (!users.length) return null;

  return (
    <div className="flex items-center gap-2 text-text-muted text-sm px-2 py-1">
      <div className="flex gap-1">
        <motion.div
          className="w-2 h-2 bg-text-muted rounded-full"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: 0 }}
        />
        <motion.div
          className="w-2 h-2 bg-text-muted rounded-full"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }}
        />
        <motion.div
          className="w-2 h-2 bg-text-muted rounded-full"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: 0.4 }}
        />
      </div>
      <span>
        {users.length === 1
          ? `${users[0]} is typing`
          : `${users.length} people are typing`}
        ...
      </span>
    </div>
  );
}

export default MessageBubble;
