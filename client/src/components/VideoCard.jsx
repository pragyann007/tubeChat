import { BadgeCheck, CheckCircle2 } from 'lucide-react';

export default function VideoCard({ metadata, duration }) {
  if (!metadata) return null;

  return (
    <div className="flex gap-4 p-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/50">
      <div className="relative shrink-0 w-44 h-24 rounded-xl overflow-hidden">
        <img
          src={metadata.thumbnail}
          alt={metadata.title}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.src = `https://img.youtube.com/vi/${metadata.videoId}/hqdefault.jpg`;
          }}
        />
        {duration && (
          <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 text-[10px] font-medium text-white bg-black/80 rounded">
            {duration}
          </span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
            <CheckCircle2 className="w-3 h-3" />
            Analyzed
          </span>
        </div>
        <h2 className="text-base font-semibold text-white leading-snug line-clamp-2 mb-2">
          {metadata.title}
        </h2>
        <div className="flex items-center gap-1.5 mb-1">
          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-[10px] font-bold text-white">
            {metadata.author?.[0]?.toUpperCase()}
          </div>
          <span className="text-sm text-zinc-400">{metadata.author}</span>
          <BadgeCheck className="w-3.5 h-3.5 text-zinc-500" />
        </div>
        <p className="text-xs text-zinc-600">Video transcript analyzed</p>
      </div>
    </div>
  );
}
