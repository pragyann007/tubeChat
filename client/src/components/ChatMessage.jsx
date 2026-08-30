import { motion } from 'framer-motion';
import { CheckCheck, Copy, Play, ThumbsDown, ThumbsUp } from 'lucide-react';
import { formatMessageTime } from '../utils/formatTime';

export default function ChatMessage({ message }) {
  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
  };

  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-end"
      >
        <div className="max-w-[85%]">
          <div className="px-4 py-2.5 rounded-2xl rounded-br-md bg-indigo-950/80 border border-indigo-800/40 text-sm text-zinc-200 leading-relaxed">
            {message.content}
          </div>
          <div className="flex items-center justify-end gap-1 mt-1 px-1">
            <span className="text-[10px] text-zinc-600">{formatMessageTime(message.time)}</span>
            <CheckCheck className="w-3 h-3 text-blue-400" />
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-2.5"
    >
      <div className="shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-violet-600 to-indigo-500 flex items-center justify-center mt-0.5">
        <Play className="w-3 h-3 text-white ml-0.5" fill="white" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-zinc-800/60 border border-zinc-700/40 text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
          {message.content}
          {message.isStreaming && (
            <span className="inline-block w-1.5 h-4 ml-0.5 bg-violet-400 animate-pulse align-middle" />
          )}
        </div>
        {!message.isStreaming && message.content && (
          <div className="flex items-center gap-1 mt-1.5 px-1">
            <button
              type="button"
              onClick={handleCopy}
              className="p-1 rounded text-zinc-600 hover:text-zinc-400 transition-colors"
              aria-label="Copy"
            >
              <Copy className="w-3 h-3" />
            </button>
            <button
              type="button"
              className="p-1 rounded text-zinc-600 hover:text-zinc-400 transition-colors"
              aria-label="Thumbs up"
            >
              <ThumbsUp className="w-3 h-3" />
            </button>
            <button
              type="button"
              className="p-1 rounded text-zinc-600 hover:text-zinc-400 transition-colors"
              aria-label="Thumbs down"
            >
              <ThumbsDown className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
