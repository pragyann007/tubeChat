const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function streamPost(endpoint, body, onChunk) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `Request failed (${response.status})`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('Streaming not supported');

  const decoder = new TextDecoder();
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    fullText += chunk;
    onChunk(fullText, chunk);
  }

  return { fullText, videoId: response.headers.get('X-Video-Id') };
}

export async function streamSummarise(url, onChunk) {
  return streamPost('/summarise/stream', { url }, onChunk);
}

export async function streamChat(url, query, onChunk) {
  return streamPost('/summarise/chat/stream', { url, query }, onChunk);
}
