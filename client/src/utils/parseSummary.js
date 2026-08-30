export function parseSummary(text) {
  if (!text) {
    return { overview: '', keyPoints: [], takeaways: [] };
  }

  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const overview = [];
  const keyPoints = [];
  const takeaways = [];
  let section = 'overview';

  for (const line of lines) {
    const lower = line.toLowerCase();

    if (/^(key points?|main points?|highlights?):?\s*$/i.test(line)) {
      section = 'keyPoints';
      continue;
    }
    if (/^(takeaways?|important takeaways?|conclusion):?\s*$/i.test(line)) {
      section = 'takeaways';
      continue;
    }
    if (/^(overview|summary):?\s*$/i.test(line)) {
      section = 'overview';
      continue;
    }

    const bulletMatch = line.match(/^[-*•\d]+[.)]\s*(.+)/);
    const content = bulletMatch ? bulletMatch[1] : line;

    if (section === 'keyPoints' && (bulletMatch || lower.startsWith('-'))) {
      keyPoints.push(bulletMatch ? bulletMatch[1] : line.replace(/^[-*•]\s*/, ''));
    } else if (section === 'takeaways' && (bulletMatch || lower.startsWith('-'))) {
      takeaways.push(bulletMatch ? bulletMatch[1] : line.replace(/^[-*•]\s*/, ''));
    } else if (bulletMatch && section === 'overview') {
      keyPoints.push(bulletMatch[1]);
    } else {
      overview.push(content);
    }
  }

  const overviewText = overview.join(' ');

  if (!keyPoints.length) {
    const sentences = overviewText.split(/(?<=[.!?])\s+/).filter((s) => s.length > 20);
    if (sentences.length > 2) {
      return {
        overview: sentences.slice(0, 2).join(' '),
        keyPoints: sentences.slice(2, 6).map((s) => s.replace(/^[-*•\d]+[.)]\s*/, '')),
        takeaways: sentences.slice(6, 9).map((s) => s.replace(/^[-*•\d]+[.)]\s*/, '')),
      };
    }
  }

  return {
    overview: overviewText || text.slice(0, 500),
    keyPoints,
    takeaways,
  };
}
