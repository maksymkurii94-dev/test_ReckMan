/**
 * Computes Levenshtein distance between two strings.
 * Used for fuzzy / "smart" search scoring.
 */
function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array(n + 1).fill(0),
  );
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

/**
 * Returns a relevance score (0–1, higher = better match).
 * Combines substring match and Levenshtein similarity across words.
 */
export function smartScore(text: string, query: string): number {
  const t = text.toLowerCase();
  const q = query.toLowerCase().trim();
  if (!q) return 1;
  if (t.includes(q)) return 1;

  const queryWords = q.split(/\s+/);
  const textWords = t.split(/\s+/);

  let totalScore = 0;
  for (const qw of queryWords) {
    let bestWord = 0;
    for (const tw of textWords) {
      if (tw.includes(qw)) {
        bestWord = 1;
        break;
      }
      const dist = levenshtein(qw, tw);
      const maxLen = Math.max(qw.length, tw.length);
      const sim = maxLen === 0 ? 1 : 1 - dist / maxLen;
      bestWord = Math.max(bestWord, sim);
    }
    totalScore += bestWord;
  }

  return totalScore / queryWords.length;
}

/** Threshold above which a smart-search result is considered a match. */
export const SMART_THRESHOLD = 0.55;

/**
 * Finds all non-overlapping match ranges of `query` within `text` (case-insensitive).
 * Returns array of [start, end] tuples for highlighting.
 */
export function findMatchRanges(
  text: string,
  query: string,
): [number, number][] {
  if (!query.trim()) return [];
  const ranges: [number, number][] = [];
  const lower = text.toLowerCase();
  const q = query.toLowerCase().trim();
  let pos = 0;
  while (pos < lower.length) {
    const idx = lower.indexOf(q, pos);
    if (idx === -1) break;
    ranges.push([idx, idx + q.length]);
    pos = idx + q.length;
  }
  return ranges;
}
