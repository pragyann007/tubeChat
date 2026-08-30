import { useMemo, useState } from 'react';
import Navbar from './components/Navbar';
import Left from './components/Left';
import Mid from './components/Mid';
import Right from './components/Right';
import { useVideoMetadata } from './hooks/useVideoMetadata';
import { streamSummarise } from './services/api';
import { parseSummary } from './utils/parseSummary';
import { extractVideoId } from './utils/youtube';

export default function App() {
  const [url, setUrl] = useState('');
  const [analyzedUrl, setAnalyzedUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [analyzeError, setAnalyzeError] = useState(null);
  const [activeTab, setActiveTab] = useState('summary');

  const { metadata, loading: metadataLoading } = useVideoMetadata(analyzedUrl);

  const parsedSummary = useMemo(() => parseSummary(summary), [summary]);
  const isReady = Boolean(analyzedUrl && summary && !isAnalyzing);

  const handleAnalyze = async () => {
    const trimmed = url.trim();
    if (!trimmed || !extractVideoId(trimmed)) {
      setAnalyzeError('Please enter a valid YouTube URL');
      return;
    }

    setAnalyzeError(null);
    setSummary('');
    setAnalyzedUrl(trimmed);
    setIsAnalyzing(true);
    setIsStreaming(true);
    setActiveTab('summary');

    try {
      await streamSummarise(trimmed, (fullText) => {
        setSummary(fullText);
      });
    } catch (err) {
      setAnalyzeError(err.message);
      setSummary('');
    } finally {
      setIsAnalyzing(false);
      setIsStreaming(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white flex flex-col">
      <Navbar />

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[minmax(260px,22%)_1fr_minmax(300px,28%)] gap-0 max-w-[1600px] mx-auto w-full">
        <section className="p-6 lg:p-8 border-b lg:border-b-0 lg:border-r border-zinc-800/60">
          <Left
            url={url}
            onUrlChange={setUrl}
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
            hasAnalyzed={Boolean(analyzedUrl)}
          />
        </section>

        <section className="p-6 lg:p-8 border-b lg:border-b-0 lg:border-r border-zinc-800/60 min-h-[400px]">
          <Mid
            metadata={metadataLoading && !metadata ? null : metadata}
            summary={summary}
            parsedSummary={parsedSummary}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            isAnalyzing={isAnalyzing}
            isStreaming={isStreaming}
            error={analyzeError}
          />
        </section>

        <section className="p-6 lg:p-8 min-h-[400px]">
          <Right url={analyzedUrl} isReady={isReady} disabled={isAnalyzing} />
        </section>
      </main>
    </div>
  );
}
