import { FileText, Lightbulb, List } from 'lucide-react';
import { motion } from 'framer-motion';

const tabs = [
  { id: 'summary', label: 'Summary', icon: FileText },
  { id: 'keyPoints', label: 'Key Points', icon: List },
  { id: 'takeaways', label: 'Takeaways', icon: Lightbulb },
];

export default function SummaryTabs({ activeTab, onTabChange }) {
  return (
    <div className="flex gap-1 border-b border-zinc-800/80 mb-5">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onTabChange(tab.id)}
          className={`relative flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-colors ${
            activeTab === tab.id ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <tab.icon className="w-3.5 h-3.5" />
          {tab.label}
          {activeTab === tab.id && (
            <motion.div
              layoutId="activeTab"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full"
            />
          )}
        </button>
      ))}
    </div>
  );
}
