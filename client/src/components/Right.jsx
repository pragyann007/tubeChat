import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { streamChat } from '../services/api';
import ChatMessage from './ChatMessage';

export default function Right({ url, isReady, disabled }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    setMessages([]);
    setInput('');
  }, [url]);

  const handleSend = async () => {
    const query = input.trim();
    if (!query || !url || !isReady || isStreaming) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: query,
      time: new Date(),
    };

    const assistantId = Date.now() + 1;
    const assistantMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      isStreaming: true,
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setInput('');
    setIsStreaming(true);

    try {
      await streamChat(url, query, (fullText) => {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId ? { ...msg, content: fullText } : msg,
          ),
        );
      });

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId ? { ...msg, isStreaming: false } : msg,
        ),
      );
    } catch (err) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId
            ? { ...msg, content: `Error: ${err.message}`, isStreaming: false }
            : msg,
        ),
      );
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-white">Chat with this video</h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          Ask anything about the video content
        </p>
        <div className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 text-[10px] font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Answering from video transcript
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-1 min-h-0 mb-4">
        {!isReady && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <p className="text-sm text-zinc-500">
              Analyze a video first to start chatting
            </p>
          </div>
        )}

        {isReady && messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <p className="text-sm text-zinc-500">
              Ask a question about this video to get started
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="mt-auto">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={!isReady || isStreaming || disabled}
            placeholder="Ask something about this video..."
            className="flex-1 px-4 py-2.5 text-sm text-white bg-zinc-900/80 border border-zinc-700/60 rounded-xl placeholder:text-zinc-600 focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/30 disabled:opacity-50 transition-all"
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={!isReady || isStreaming || disabled || !input.trim()}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-500 hover:to-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md shadow-violet-900/20"
            aria-label="Send message"
          >
            <Send className="w-4 h-4 text-white" />
          </button>
        </div>
        <p className="text-[10px] text-zinc-600 mt-2 text-center">
          AI can make mistakes. Always verify important information.
        </p>
      </div>
    </div>
  );
}
