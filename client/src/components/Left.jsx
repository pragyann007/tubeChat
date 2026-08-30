import { Link2, Lightbulb, MessageSquare, Sparkles, Wand2 } from 'lucide-react';

const features = [
  {
    icon: Wand2,
    title: 'AI Summary',
    description: 'Get a concise summary of the entire video',
  },
  {
    icon: MessageSquare,
    title: 'Chat with Video',
    description: 'Ask questions and get answers from the transcript',
  },
  {
    icon: Lightbulb,
    title: 'Key Insights',
    description: 'Discover the most important takeaways instantly',
  },
];

export default function Left({ url, onUrlChange, onAnalyze, isAnalyzing, hasAnalyzed }) {
  return (
    <div className="flex flex-col h-full">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white leading-tight mb-3">
          Talk to any{' '}
          <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
            YouTube
          </span>{' '}
          video.
        </h1>
        <p className="text-sm text-zinc-500 leading-relaxed">
          Summarize videos, understand the key ideas, and ask questions directly about the content.
        </p>
      </div>

      <div className="mb-8">
        <label className="block text-sm font-medium text-zinc-400 mb-2">
          Paste a YouTube URL
        </label>
        <div className="relative mb-3">
          <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={url}
            onChange={(e) => onUrlChange(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !isAnalyzing && onAnalyze()}
            placeholder="Paste a YouTube URL..."
            className="w-full pl-10 pr-4 py-3 text-sm text-white bg-zinc-900/80 border border-zinc-700/60 rounded-xl placeholder:text-zinc-600 focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/30 transition-all"
          />
        </div>
        <button
          type="button"
          onClick={onAnalyze}
          disabled={isAnalyzing || !url.trim()}
          className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold text-white rounded-xl bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-500 hover:to-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-violet-900/25"
        >
          <Sparkles className={`w-4 h-4 ${isAnalyzing ? 'animate-pulse' : ''}`} />
          {isAnalyzing ? 'Analyzing video...' : hasAnalyzed ? 'Re-analyze video' : 'Analyze video'}
        </button>
      </div>

      <div className="flex-1">
        <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-3">
          What you get
        </p>
        <div className="space-y-2.5">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="flex items-start gap-3 p-3 rounded-xl border border-zinc-800/80 bg-zinc-900/40 hover:bg-zinc-900/60 transition-colors"
            >
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-violet-500/10 text-violet-400 shrink-0">
                <feature.icon className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-zinc-200">{feature.title}</h3>
                <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-zinc-600 mt-6">
        Powered by AI. Answers based on video transcript.
      </p>
    </div>
  );
}
