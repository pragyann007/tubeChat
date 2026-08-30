import { useEffect, useState } from 'react';
import { fetchVideoMetadata } from '../utils/youtube';

export function useVideoMetadata(url) {
  const [metadata, setMetadata] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) {
      setMetadata(null);
      setError(null);
      return;
    }

    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchVideoMetadata(url);
        if (!cancelled) setMetadata(data);
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setMetadata(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, [url]);

  return { metadata, loading, error };
}
