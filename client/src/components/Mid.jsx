import { motion } from 'framer-motion';
import SummaryTabs from './SummaryTabs';
import VideoCard from './VideoCard';

function BulletList({ items, color = 'violet' }) {
  if (!items?.length) {
    return <p className="text-sm text-zinc-500 italic">No items found in this section.</p>;
  }

  const dotColor = color === 'blue' ? 'bg-blue-400' : 'bg-violet-400';

  return (
    <ul className="space-y-2.5">
      {items.map((item, i) => (
        <motion.li
          key={i}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}
          className="flex items-start gap-2.5 text-sm text-zinc-300 leading-relaxed"
        >
          <span className={`mt-1.5 w-1.5 h-1.5 rounded-full ${dotColor} shrink-0`} />
          {item}
        </motion.li>
      ))}
    </ul>
  );
}

export default function Mid({
  metadata,
  summary,
  parsedSummary,
  activeTab,
  onTabChange,
  isAnalyzing,
  isStreaming,
  error,
}) {
  const showEmpty = !metadata && !isAnalyzing;

  return (
    <div className="flex flex-col h-full">
      {showEmpty && (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
          <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-4">
            <span className="text-2xl">🎬</span>
          </div>
          <h3 className="text-lg font-medium text-zinc-300 mb-2">No video analyzed yet</h3>
          <p className="text-sm text-zinc-500 max-w-xs">
            Paste a YouTube URL on the left and click Analyze video to get started.
          </p>
        </div>
      )}

      {metadata && (
        <VideoCard metadata={metadata} />
      )}

      {(isAnalyzing || summary || error) && (
        <div className="mt-5 flex-1 flex flex-col min-h-0">
          <SummaryTabs activeTab={activeTab} onTabChange={onTabChange} />

          {error && (
            <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/5 text-sm text-red-400 mb-4">
              {error}
            </div>
          )}

          {isAnalyzing && !summary && (
            <div className="space-y-3">
              <div className="h-4 bg-zinc-800/60 rounded animate-pulse w-3/4" />
              <div className="h-4 bg-zinc-800/60 rounded animate-pulse w-full" />
              <div className="h-4 bg-zinc-800/60 rounded animate-pulse w-5/6" />
              <p className="text-xs text-zinc-500 mt-4">
                Fetching transcript, indexing content, and generating summary...
              </p>
            </div>
          )}

          {summary && (
            <div className="flex-1 overflow-y-auto pr-1 space-y-6">
              {activeTab === 'summary' && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <section>
                    <h3 className="text-sm font-semibold text-blue-400 mb-2">Overview</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed whitespace-pre-wrap">
                      {parsedSummary.overview || summary}
                      {isStreaming && (
                        <span className="inline-block w-1.5 h-4 ml-0.5 bg-violet-400 animate-pulse align-middle" />
                      )}
                    </p>
                  </section>

                  {parsedSummary.keyPoints.length > 0 && (
                    <>
                      <hr className="border-zinc-800/80" />
                      <section>
                        <h3 className="text-sm font-semibold text-zinc-200 mb-3">Key Points</h3>
                        <BulletList items={parsedSummary.keyPoints} color="violet" />
                      </section>
                    </>
                  )}

                  {parsedSummary.takeaways.length > 0 && (
                    <>
                      <hr className="border-zinc-800/80" />
                      <section>
                        <h3 className="text-sm font-semibold text-zinc-200 mb-3">Important Takeaways</h3>
                        <BulletList items={parsedSummary.takeaways} color="blue" />
                      </section>
                    </>
                  )}
                </motion.div>
              )}

              {activeTab === 'keyPoints' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <h3 className="text-sm font-semibold text-zinc-200 mb-3">Key Points</h3>
                  <BulletList
                    items={parsedSummary.keyPoints.length ? parsedSummary.keyPoints : [summary]}
                    color="violet"
                  />
                </motion.div>
              )}

              {activeTab === 'takeaways' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <h3 className="text-sm font-semibold text-zinc-200 mb-3">Important Takeaways</h3>
                  <BulletList
                    items={parsedSummary.takeaways.length ? parsedSummary.takeaways : [summary]}
                    color="blue"
                  />
                </motion.div>
              )}
            </div>
          )}

          {summary && !isStreaming && (
            <p className="text-xs text-zinc-600 mt-4 pt-4 border-t border-zinc-800/60">
              Summary generated from the video transcript using AI.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
