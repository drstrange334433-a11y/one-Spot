export interface TextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  readingMinutes: number;
  speakingMinutes: number;
}

export function countTextStats(input: string): TextStats {
  const trimmed = input.trim();
  const characters = input.length;
  const charactersNoSpaces = input.replace(/\s/g, '').length;
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  const sentences = trimmed
    ? trimmed
        .split(/[.!?]+/)
        .map((s) => s.trim())
        .filter(Boolean).length
    : 0;
  const paragraphs = trimmed
    ? trimmed
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean).length
    : 0;
  const readingMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / 220));
  const speakingMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / 130));
  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    readingMinutes,
    speakingMinutes,
  };
}

export type CaseMode =
  | 'upper'
  | 'lower'
  | 'title'
  | 'sentence'
  | 'camel'
  | 'kebab'
  | 'snake';

export function convertCase(input: string, mode: CaseMode): string {
  switch (mode) {
    case 'upper':
      return input.toUpperCase();
    case 'lower':
      return input.toLowerCase();
    case 'title':
      return input
        .toLowerCase()
        .replace(/\b([a-z])/g, (_, ch: string) => ch.toUpperCase());
    case 'sentence':
      return input
        .toLowerCase()
        .replace(/(^\s*|[.!?]\s+)([a-z])/g, (_, prefix: string, ch: string) => `${prefix}${ch.toUpperCase()}`);
    case 'camel': {
      const words = input
        .trim()
        .split(/[^A-Za-z0-9]+/)
        .filter(Boolean);
      return words
        .map((w, i) =>
          i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
        )
        .join('');
    }
    case 'kebab':
      return input
        .trim()
        .split(/[^A-Za-z0-9]+/)
        .filter(Boolean)
        .map((w) => w.toLowerCase())
        .join('-');
    case 'snake':
      return input
        .trim()
        .split(/[^A-Za-z0-9]+/)
        .filter(Boolean)
        .map((w) => w.toLowerCase())
        .join('_');
  }
}

export interface JsonResult {
  valid: boolean;
  output?: string;
  error?: string;
  stats?: { keys: number; bytes: number };
}

function countKeys(value: unknown): number {
  if (!value || typeof value !== 'object') return 0;
  if (Array.isArray(value)) return value.reduce((sum, item) => sum + countKeys(item), 0);
  const entries = Object.entries(value as Record<string, unknown>);
  return entries.length + entries.reduce((sum, [, v]) => sum + countKeys(v), 0);
}

export function formatJson(input: string, indent: number | 'minify' = 2): JsonResult {
  const trimmed = input.trim();
  if (!trimmed) return { valid: false, error: 'Paste JSON text to validate or format.' };
  try {
    const parsed: unknown = JSON.parse(trimmed);
    const output = indent === 'minify' ? JSON.stringify(parsed) : JSON.stringify(parsed, null, indent);
    return {
      valid: true,
      output,
      stats: {
        keys: countKeys(parsed),
        bytes: new TextEncoder().encode(output).length,
      },
    };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Invalid JSON syntax.',
    };
  }
}
