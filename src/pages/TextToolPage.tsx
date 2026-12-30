import React, { useMemo, useState } from 'react';
import { TOOL_BY_SLUG } from '../../shared/tools';
import { convertCase, countTextStats, formatJson, type CaseMode } from '../utils/textTools';
import { ToolPageHeader } from '../components/ToolCard';
import { useToast } from '../context/ToastContext';

export type TextToolMode = 'word-counter' | 'case-converter' | 'json-formatter';

const CASE_BUTTONS: Array<{ mode: CaseMode; label: string }> = [
  { mode: 'upper', label: 'UPPERCASE' },
  { mode: 'lower', label: 'lowercase' },
  { mode: 'title', label: 'Title Case' },
  { mode: 'sentence', label: 'Sentence case' },
  { mode: 'camel', label: 'camelCase' },
  { mode: 'kebab', label: 'kebab-case' },
  { mode: 'snake', label: 'snake_case' },
];

export function TextToolPage({ mode }: { mode: TextToolMode }) {
  const tool = TOOL_BY_SLUG.get(mode)!;
  const { showToast } = useToast();
  const [text, setText] = useState('');
  const [jsonError, setJsonError] = useState('');
  const [jsonStats, setJsonStats] = useState<{ keys: number; bytes: number } | null>(null);

  const stats = useMemo(() => countTextStats(text), [text]);

  const copyText = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast('Copied to clipboard', 'success');
    } catch {
      showToast('Could not copy automatically', 'error');
    }
  };

  const applyCase = (c: CaseMode) => {
    setText((prev) => convertCase(prev, c));
  };

  const runJson = (indent: number | 'minify') => {
    const res = formatJson(text, indent);
    if (!res.valid) {
      setJsonError(res.error || 'Invalid JSON.');
      setJsonStats(null);
      return;
    }
    setJsonError('');
    setJsonStats(res.stats ?? null);
    setText(res.output ?? '');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <ToolPageHeader tool={tool} />

      {mode === 'word-counter' && (
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Words', value: stats.words, highlight: true },
            { label: 'Characters', value: stats.characters },
            { label: 'Sentences', value: stats.sentences },
            { label: 'Reading time', value: `${stats.readingMinutes} min` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark"
            >
              <p className="text-xs font-medium text-muted dark:text-muted-dark">{stat.label}</p>
              <p
                className={`mt-1 text-2xl font-bold ${
                  stat.highlight
                    ? 'text-primary dark:text-primary-dark'
                    : 'text-ink dark:text-ink-dark'
                }`}
              >
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-4 rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6 dark:border-line-dark dark:bg-surface-dark">
        <div>
          <label
            htmlFor="text-tool-input"
            className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
          >
            {mode === 'json-formatter' ? 'JSON payload' : 'Your text'}
          </label>
          <textarea
            id="text-tool-input"
            rows={mode === 'json-formatter' ? 12 : 8}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (jsonError) setJsonError('');
            }}
            placeholder={
              mode === 'json-formatter'
                ? '{"name":"OneSpot Tools","tools":21}'
                : 'Type or paste your text here...'
            }
            className={`w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-primary dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark ${
              mode === 'json-formatter' ? 'font-mono text-xs leading-relaxed' : 'leading-relaxed'
            }`}
          />
        </div>

        {mode === 'word-counter' && (
          <>
            <p className="text-xs text-muted dark:text-muted-dark">
              {stats.charactersNoSpaces} characters without spaces · {stats.paragraphs}{' '}
              {stats.paragraphs === 1 ? 'paragraph' : 'paragraphs'} · ~{stats.speakingMinutes} min
              speaking time
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {CASE_BUTTONS.slice(0, 4).map((b) => (
                <button
                  key={b.mode}
                  type="button"
                  onClick={() => applyCase(b.mode)}
                  className="h-11 rounded-xl bg-surface-subtle px-3 text-sm font-medium text-ink hover:bg-primary-container hover:text-primary dark:bg-surface-subtle-dark dark:text-ink-dark dark:hover:bg-primary-container-dark/50"
                >
                  {b.label}
                </button>
              ))}
            </div>
          </>
        )}

        {mode === 'case-converter' && (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {CASE_BUTTONS.map((b) => (
              <button
                key={b.mode}
                type="button"
                onClick={() => applyCase(b.mode)}
                className="h-11 rounded-xl bg-surface-subtle px-3 text-sm font-medium text-ink hover:bg-primary-container hover:text-primary dark:bg-surface-subtle-dark dark:text-ink-dark dark:hover:bg-primary-container-dark/50"
              >
                {b.label}
              </button>
            ))}
          </div>
        )}

        {mode === 'json-formatter' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => runJson(2)}
                className="h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover dark:bg-primary-dark dark:text-on-primary-dark"
              >
                Format (2 spaces)
              </button>
              <button
                type="button"
                onClick={() => runJson(4)}
                className="h-11 rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              >
                Format (4 spaces)
              </button>
              <button
                type="button"
                onClick={() => runJson('minify')}
                className="h-11 rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              >
                Minify
              </button>
            </div>
            {jsonError && (
              <p
                role="alert"
                className="rounded-xl border border-danger/30 bg-red-50 px-3.5 py-2.5 font-mono text-xs text-danger dark:bg-red-950/30 dark:text-red-300"
              >
                Invalid JSON: {jsonError}
              </p>
            )}
            {jsonStats && !jsonError && (
              <p className="text-xs font-medium text-success">
                Valid JSON · {jsonStats.keys} keys · {jsonStats.bytes} bytes
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 border-t border-line pt-4 dark:border-line-dark">
          <button
            type="button"
            onClick={() => {
              setText('');
              setJsonError('');
              setJsonStats(null);
            }}
            className="h-11 rounded-xl border border-line bg-surface text-sm font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
          >
            Clear
          </button>
          <button
            type="button"
            disabled={!text}
            onClick={() => void copyText()}
            className="h-11 rounded-xl bg-primary text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-40 dark:bg-primary-dark dark:text-on-primary-dark"
          >
            Copy
          </button>
        </div>
      </div>
    </div>
  );
}
