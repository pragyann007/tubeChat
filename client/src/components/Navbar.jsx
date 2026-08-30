import { MessageCircle, Play, Sun } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/80 bg-[#09090b]/95 backdrop-blur-sm sticky top-0 z-50">
      <div className="flex items-center gap-2.5">
        <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-500 shadow-lg shadow-violet-900/30">
          <MessageCircle className="w-4 h-4 text-white" strokeWidth={2.5} />
          <Play className="absolute w-2 h-2 text-white" fill="white" />
        </div>
        <span className="text-lg font-bold text-white tracking-tight">TubeChat</span>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/60 transition-colors"
          aria-label="Toggle theme"
        >
          <Sun className="w-4 h-4" />
        </button>
        <button
          type="button"
          className="px-3 py-1.5 text-sm text-zinc-300 hover:text-white transition-colors"
        >
          Sign in
        </button>
        <button
          type="button"
          className="px-4 py-1.5 text-sm font-medium text-white rounded-lg bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-500 hover:to-indigo-400 transition-all shadow-md shadow-violet-900/20"
        >
          Get started
        </button>
      </div>
    </nav>
  );
}
