import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TOOL_BY_SLUG } from '../../shared/tools';
import { apiFetch, ApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ToolPageHeader } from '../components/ToolCard';

export type AiTextMode = 'ai-summarizer' | 'ai-translator' | 'grammar-fix';

const LANGUAGES = [
  'Spanish',
  'French',
  'German',
  'Hindi',
  'Japanese',
  'Arabic',
  'Portuguese',
  'Chinese (Simplified)',
  'Korean',
  'Italian',
  'Dutch',
  'Turkish',
];

export function AiTextPage({ mode }: { mode: AiTextMode }) {
  const tool = TOOL_BY_SLUG.get(mode)!;
  const { user } = useAuth();
  const { showToast } = useToast();

  const [input, setInput] = useState('');
  const [summaryLength, setSummaryLength] = useState<'short' | 'medium' | 'bullets'>('bullets');
  const [targetLanguage, setTargetLanguage] = useState('Spanish');
  const [tone, setTone] = useState<'neutral' | 'professional' | 'casual' | 'concise'>('neutral');
  const [highThinking, setHighThinking] = useState(false);

  const [output, setOutput] = useState('');
  const [thinkingSummary, setThinkingSummary] = useState('');
  const [showThought, setShowThought] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [errorCode, setErrorCode] = useState('');
  const [quota, setQuota] = useState<{ used: number; limit: number; remaining: number } | null>(
    null
  );

  useEffect(() => {
    setOutput('');
    setThinkingSummary('');
    setError('');
    setErrorCode('');
    setShowThought(false);
  }, [mode]);

  useEffect(() => {
    let active = true;
    apiFetch<{ used: number; limit: number; remaining: number }>('/api/ai/quota')
      .then((q) => {
        if (active) setQuota(q);
      })
      .catch(() => {
        // ignore quota fetch failure
      });
    return () => {
      active = false;
    };
  }, [user]);

  const action =
    mode === 'ai-summarizer' ? 'summarize' : mode === 'ai-translator' ? 'translate' : 'grammar';

  const handleRun = async () => {
    setError('');
    setErrorCode('');
    const trimmed = input.trim();
    if (!trimmed) {
      setError('Paste or type some text first.');
      return;
    }
    if (trimmed.length > 8000) {
      setError('Please keep input under 8,000 characters.');
      return;
    }

    setBusy(true);
    setOutput('');
    setThinkingSummary('');
    setShowThought(false);

    try {
      const res = await apiFetch<{
        output: string;
        thinkingSummary?: string | null;
        quota?: { used: number; limit: number; remaining: number };
      }>('/api/ai/text', {
        method: 'POST',
        body: JSON.stringify({
          action,
          text: trimmed,
          highThinking,
          options:
            action === 'summarize'
              ? { length: summaryLength }
              : action === 'translate'
                ? { targetLanguage }
                : { tone },
        }),
      });
      setOutput(res.output);
      setThinkingSummary(res.thinkingSummary ?? '');
      if (res.quota) setQuota(res.quota);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorCode(err.code);
        setError(err.message);
      } else {
        setError('Could not complete this AI request right now.');
      }
    } finally {
      setBusy(false);
    }
  };

  const copyOutput = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      showToast('Result copied', 'success');
    } catch {
      showToast('Could not copy automatically', 'error');
    }
  };

  const actionLabel =
    mode === 'ai-summarizer'
      ? 'Summarize'
      : mode === 'ai-translator'
        ? `Translate to ${targetLanguage}`
        : 'Fix grammar';

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <ToolPageHeader tool={tool} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Input */}
        <div className="space-y-4 rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="ai-text-input"
              className="text-sm font-medium text-ink dark:text-ink-dark"
            >
              Source text
            </label>
            <span className="text-xs text-muted dark:text-muted-dark">
              {input.length} / 8,000
            </span>
          </div>
          <textarea
            id="ai-text-input"
            rows={10}
            maxLength={8000}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === 'ai-summarizer'
                ? 'Paste an article, meeting notes, or email thread to summarize...'
                : mode === 'ai-translator'
                  ? 'Enter text in any language to translate...'
                  : 'Paste a paragraph or email draft to proofread and polish...'
            }
            className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-muted focus:border-primary dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {mode === 'ai-summarizer' && (
              <div>
                <label
                  htmlFor="ai-summary-len"
                  className="mb-1.5 block text-xs font-medium text-ink dark:text-ink-dark"
                >
                  Summary format
                </label>
                <select
                  id="ai-summary-len"
                  value={summaryLength}
                  onChange={(e) =>
                    setSummaryLength(e.target.value as 'short' | 'medium' | 'bullets')
                  }
                  className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
                >
                  <option value="short">Short (2–3 sentences)</option>
                  <option value="medium">Balanced paragraph</option>
                  <option value="bullets">Key bullet points</option>
                </select>
              </div>
            )}

            {mode === 'ai-translator' && (
              <div>
                <label
                  htmlFor="ai-target-lang"
                  className="mb-1.5 block text-xs font-medium text-ink dark:text-ink-dark"
                >
                  Target language
                </label>
                <select
                  id="ai-target-lang"
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value)}
                  className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {mode === 'grammar-fix' && (
              <div>
                <label
                  htmlFor="ai-tone"
                  className="mb-1.5 block text-xs font-medium text-ink dark:text-ink-dark"
                >
                  Tone
                </label>
                <select
                  id="ai-tone"
                  value={tone}
                  onChange={(e) =>
                    setTone(e.target.value as 'neutral' | 'professional' | 'casual' | 'concise')
                  }
                  className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
                >
                  <option value="neutral">Neutral (keep original voice)</option>
                  <option value="professional">Professional</option>
                  <option value="casual">Friendly &amp; casual</option>
                  <option value="concise">Short &amp; concise</option>
                </select>
              </div>
            )}

            <div className="flex items-end">
              <label
                htmlFor="ai-high-thinking"
                className="flex h-11 w-full cursor-pointer items-center justify-between rounded-xl border border-line bg-surface-subtle/60 px-3.5 text-xs font-medium text-ink dark:border-line-dark dark:bg-surface-subtle-dark/60 dark:text-ink-dark"
              >
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-cat-ai dark:text-violet-300">
                    psychology
                  </span>
                  High thinking
                </span>
                <input
                  id="ai-high-thinking"
                  type="checkbox"
                  checked={highThinking}
                  onChange={(e) => setHighThinking(e.target.checked)}
                  className="h-4 w-4 accent-primary dark:accent-primary-dark"
                />
              </label>
            </div>
          </div>

          <button
            type="button"
            disabled={busy || !input.trim()}
            onClick={() => void handleRun()}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-40 dark:bg-primary-dark dark:text-on-primary-dark"
          >
            <span className="material-symbols-outlined text-[18px]">
              {busy ? 'progress_activity' : 'auto_awesome'}
            </span>
            {busy ? (highThinking ? 'Thinking deeply...' : 'Working...') : actionLabel}
          </button>

          {quota && (
            <p className="text-center text-xs text-muted dark:text-muted-dark">
              Daily allowance remaining: <strong>{quota.remaining}</strong> of {quota.limit}
              {!user && (
                <>
                  {' '}
                  ·{' '}
                  <Link
                    to="/login?mode=signup"
                    className="font-medium text-primary hover:underline dark:text-primary-dark"
                  >
                    Sign up for a higher limit
                  </Link>
                </>
              )}
            </p>
          )}
        </div>

        {/* Output */}
        <div className="flex flex-col rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-ink dark:text-ink-dark">Result</h2>
            {output && (
              <button
                type="button"
                onClick={() => void copyOutput()}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-line px-3 text-xs font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:text-ink-dark"
              >
                <span className="material-symbols-outlined text-[15px]">content_copy</span>
                Copy
              </button>
            )}
          </div>

          <div
            aria-live="polite"
            className="min-h-[260px] flex-1 rounded-xl border border-line bg-surface-subtle/50 p-4 text-sm leading-relaxed text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
          >
            {error ? (
              <div role="alert" className="space-y-2 text-danger dark:text-red-300">
                <p className="font-semibold">
                  {['daily_limit_reached', 'ai_quota_exceeded'].includes(errorCode)
                    ? 'Daily AI limit reached'
                    : 'AI service unavailable'}
                </p>
                <p className="text-xs leading-relaxed">{error}</p>
                {['daily_limit_reached', 'ai_quota_exceeded'].includes(errorCode) && !user && (
                  <Link
                    to="/login?mode=signup"
                    className="mt-2 inline-flex h-9 items-center rounded-lg bg-primary px-3.5 text-xs font-semibold text-white dark:bg-primary-dark dark:text-on-primary-dark"
                  >
                    Create free account
                  </Link>
                )}
              </div>
            ) : busy ? (
              <p className="text-muted dark:text-muted-dark">
                {highThinking
                  ? 'Analyzing deeply with high thinking mode...'
                  : 'Generating response...'}
              </p>
            ) : output ? (
              <p className="whitespace-pre-wrap">{output}</p>
            ) : (
              <p className="text-muted dark:text-muted-dark">
                Your result will appear here once you run the tool.
              </p>
            )}
          </div>

          {thinkingSummary && (
            <div className="mt-3 rounded-xl border border-line bg-surface-subtle/50 p-3 dark:border-line-dark dark:bg-surface-subtle-dark/50">
              <button
                type="button"
                onClick={() => setShowThought((v) => !v)}
                className="flex w-full items-center justify-between text-xs font-medium text-ink dark:text-ink-dark"
              >
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-cat-ai dark:text-violet-300">
                    psychology
                  </span>
                  Reasoning summary
                </span>
                <span className="material-symbols-outlined text-[16px]">
                  {showThought ? 'expand_less' : 'expand_more'}
                </span>
              </button>
              {showThought && (
                <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-muted dark:text-muted-dark">
                  {thinkingSummary}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
