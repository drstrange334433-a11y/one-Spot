import React, { useState } from 'react';
import { TOOL_BY_SLUG } from '../../shared/tools';
import { evaluatePasswordStrength, generatePassword } from '../utils/passwordGen';
import { ToolPageHeader } from '../components/ToolCard';
import { useToast } from '../context/ToastContext';

export function GeneratorPage() {
  const tool = TOOL_BY_SLUG.get('password-generator')!;
  const { showToast } = useToast();

  const [length, setLength] = useState(18);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);

  const [password, setPassword] = useState(() =>
    generatePassword({
      length: 18,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
      excludeAmbiguous: false,
    })
  );
  const [error, setError] = useState('');

  const strength = evaluatePasswordStrength(password);

  const regenerate = (overrides?: Partial<{
    length: number;
    uppercase: boolean;
    lowercase: boolean;
    numbers: boolean;
    symbols: boolean;
    excludeAmbiguous: boolean;
  }>) => {
    const opts = {
      length: overrides?.length ?? length,
      uppercase: overrides?.uppercase ?? uppercase,
      lowercase: overrides?.lowercase ?? lowercase,
      numbers: overrides?.numbers ?? numbers,
      symbols: overrides?.symbols ?? symbols,
      excludeAmbiguous: overrides?.excludeAmbiguous ?? excludeAmbiguous,
    };
    try {
      setError('');
      setPassword(generatePassword(opts));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Select at least one character set.');
    }
  };

  const copyPw = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      showToast('Password copied', 'success');
    } catch {
      showToast('Could not copy automatically', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <ToolPageHeader tool={tool} />

      <div className="space-y-6 rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8 dark:border-line-dark dark:bg-surface-dark">
        <div className="rounded-2xl border border-line bg-surface-subtle p-4 dark:border-line-dark dark:bg-surface-subtle-dark">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <p className="min-w-0 flex-1 break-all font-mono text-lg font-semibold text-ink dark:text-ink-dark">
              {password}
            </p>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => regenerate()}
                aria-label="Generate new password"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink hover:bg-surface-subtle dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              >
                <span className="material-symbols-outlined text-[20px]">refresh</span>
              </button>
              <button
                type="button"
                onClick={() => void copyPw()}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover dark:bg-primary-dark dark:text-on-primary-dark"
              >
                <span className="material-symbols-outlined text-[18px]">content_copy</span>
                Copy
              </button>
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
              <span className="text-ink dark:text-ink-dark">Strength: {strength.label}</span>
              <span className="text-muted dark:text-muted-dark">{strength.entropyBits} bits</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((step) => (
                <div
                  key={step}
                  className={`h-2 rounded-full ${
                    step <= strength.score
                      ? strength.colorClass
                      : 'bg-line dark:bg-line-dark'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="pw-length"
            className="mb-2 flex items-center justify-between text-sm font-medium text-ink dark:text-ink-dark"
          >
            <span>Length</span>
            <span className="font-mono text-primary dark:text-primary-dark">{length}</span>
          </label>
          <input
            id="pw-length"
            type="range"
            min={8}
            max={64}
            value={length}
            onChange={(e) => {
              const v = Number(e.target.value);
              setLength(v);
              regenerate({ length: v });
            }}
            className="w-full accent-primary dark:accent-primary-dark"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            {
              id: 'pw-upper',
              label: 'Uppercase (A–Z)',
              checked: uppercase,
              onChange: (v: boolean) => {
                setUppercase(v);
                regenerate({ uppercase: v });
              },
            },
            {
              id: 'pw-lower',
              label: 'Lowercase (a–z)',
              checked: lowercase,
              onChange: (v: boolean) => {
                setLowercase(v);
                regenerate({ lowercase: v });
              },
            },
            {
              id: 'pw-num',
              label: 'Numbers (0–9)',
              checked: numbers,
              onChange: (v: boolean) => {
                setNumbers(v);
                regenerate({ numbers: v });
              },
            },
            {
              id: 'pw-sym',
              label: 'Symbols (!@#$...)',
              checked: symbols,
              onChange: (v: boolean) => {
                setSymbols(v);
                regenerate({ symbols: v });
              },
            },
            {
              id: 'pw-ambig',
              label: 'Exclude ambiguous (O, 0, I, l, 1)',
              checked: excludeAmbiguous,
              onChange: (v: boolean) => {
                setExcludeAmbiguous(v);
                regenerate({ excludeAmbiguous: v });
              },
            },
          ].map((opt) => (
            <label
              key={opt.id}
              htmlFor={opt.id}
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-sm font-medium text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
            >
              <input
                id={opt.id}
                type="checkbox"
                checked={opt.checked}
                onChange={(e) => opt.onChange(e.target.checked)}
                className="h-4 w-4 rounded accent-primary dark:accent-primary-dark"
              />
              {opt.label}
            </label>
          ))}
        </div>

        {error && (
          <p role="alert" className="text-sm font-medium text-danger dark:text-red-400">
            {error}
          </p>
        )}

        <p className="text-xs text-muted dark:text-muted-dark">
          Generated locally using your browser&apos;s cryptographic random number generator
          (crypto.getRandomValues). Passwords are never sent over the network.
        </p>
      </div>
    </div>
  );
}
