export function extractVideoId(url) {
  if (!url) return null;
  const match = url.match(
    /(?:v=|\/embed\/|\/1\/|\/v\/|https:\/\/youtu\.be\/|\/watch\?v=)([^#&?]*)/,
  );
  return match && match[1].length === 11 ? match[1] : null;
}

export function getThumbnailUrl(videoId) {
  return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
}

export function formatDuration(seconds) {
  if (!seconds || Number.isNaN(seconds)) return null;
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export async function fetchVideoMetadata(url) {
  const videoId = extractVideoId(url);
  if (!videoId) throw new Error('Invalid YouTube URL');

  const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`;
  const response = await fetch(oembedUrl);
  if (!response.ok) throw new Error('Failed to fetch video metadata');

  const data = await response.json();
  return {
    videoId,
    title: data.title,
    author: data.author_name,
    thumbnail: getThumbnailUrl(videoId),
    authorUrl: data.author_url,
  };
}
