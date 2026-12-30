import React, { useState } from 'react';
import { TOOL_BY_SLUG } from '../../shared/tools';
import {
  calculateBmiImperial,
  calculateBmiMetric,
  convertUnit,
  UNIT_OPTIONS,
  type UnitCategory,
} from '../utils/converters';
import { ToolPageHeader } from '../components/ToolCard';

export function ConverterPage({ mode }: { mode: 'unit-converter' | 'bmi-calculator' }) {
  const tool = TOOL_BY_SLUG.get(mode)!;

  // Unit converter state
  const [category, setCategory] = useState<UnitCategory>('length');
  const [valueStr, setValueStr] = useState('1');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('mi');

  // BMI state
  const [system, setSystem] = useState<'metric' | 'imperial'>('metric');
  const [heightCm, setHeightCm] = useState('175');
  const [weightKg, setWeightKg] = useState('70');
  const [feet, setFeet] = useState('5');
  const [inches, setInches] = useState('9');
  const [pounds, setPounds] = useState('154');

  const changeCategory = (cat: UnitCategory) => {
    setCategory(cat);
    const opts = UNIT_OPTIONS[cat];
    setFromUnit(opts[0].code);
    setToUnit(opts[1]?.code ?? opts[0].code);
  };

  if (mode === 'unit-converter') {
    const numVal = Number(valueStr);
    const converted =
      valueStr.trim() !== '' && Number.isFinite(numVal)
        ? convertUnit(numVal, fromUnit, toUnit, category)
        : NaN;
    const formatted = Number.isFinite(converted)
      ? Number(converted.toPrecision(8)).toString()
      : '—';

    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <ToolPageHeader tool={tool} />

        <div className="space-y-6 rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8 dark:border-line-dark dark:bg-surface-dark">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Unit category">
            {(['length', 'weight', 'temperature', 'storage'] as UnitCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                onClick={() => changeCategory(cat)}
                className={`h-10 rounded-xl px-4 text-sm font-medium capitalize ${
                  category === cat
                    ? 'bg-primary text-white dark:bg-primary-dark dark:text-on-primary-dark'
                    : 'border border-line bg-surface text-muted hover:text-ink dark:border-line-dark dark:bg-bg-dark dark:text-muted-dark'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-5 sm:items-end">
            <div className="sm:col-span-2">
              <label
                htmlFor="unit-value"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Value
              </label>
              <input
                id="unit-value"
                type="number"
                value={valueStr}
                onChange={(e) => setValueStr(e.target.value)}
                className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              />
            </div>

            <div className="sm:col-span-1">
              <label
                htmlFor="unit-from"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                From
              </label>
              <select
                id="unit-from"
                value={fromUnit}
                onChange={(e) => setFromUnit(e.target.value)}
                className="h-12 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              >
                {UNIT_OPTIONS[category].map((u) => (
                  <option key={u.code} value={u.code}>
                    {u.code}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                aria-label="Swap units"
                onClick={() => {
                  setFromUnit(toUnit);
                  setToUnit(fromUnit);
                }}
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-surface-subtle text-ink hover:bg-primary-container hover:text-primary dark:border-line-dark dark:bg-surface-subtle-dark dark:text-ink-dark"
              >
                <span className="material-symbols-outlined">swap_horiz</span>
              </button>
            </div>

            <div className="sm:col-span-1">
              <label
                htmlFor="unit-to"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                To
              </label>
              <select
                id="unit-to"
                value={toUnit}
                onChange={(e) => setToUnit(e.target.value)}
                className="h-12 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              >
                {UNIT_OPTIONS[category].map((u) => (
                  <option key={u.code} value={u.code}>
                    {u.code}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            aria-live="polite"
            className="rounded-2xl border border-line bg-surface-subtle p-6 text-center dark:border-line-dark dark:bg-surface-subtle-dark"
          >
            <p className="text-xs font-medium text-muted dark:text-muted-dark">Result</p>
            <p className="mt-1 text-3xl font-bold text-primary dark:text-primary-dark">
              {formatted} {toUnit}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const bmiResult =
    system === 'metric'
      ? calculateBmiMetric(Number(heightCm), Number(weightKg))
      : calculateBmiImperial(Number(feet), Number(inches), Number(pounds));

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <ToolPageHeader tool={tool} />

      <div className="space-y-6 rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8 dark:border-line-dark dark:bg-surface-dark">
        <div className="inline-flex rounded-xl border border-line p-1 dark:border-line-dark">
          <button
            type="button"
            onClick={() => setSystem('metric')}
            className={`h-9 rounded-lg px-4 text-sm font-medium ${
              system === 'metric'
                ? 'bg-primary text-white dark:bg-primary-dark dark:text-on-primary-dark'
                : 'text-muted dark:text-muted-dark'
            }`}
          >
            Metric (cm / kg)
          </button>
          <button
            type="button"
            onClick={() => setSystem('imperial')}
            className={`h-9 rounded-lg px-4 text-sm font-medium ${
              system === 'imperial'
                ? 'bg-primary text-white dark:bg-primary-dark dark:text-on-primary-dark'
                : 'text-muted dark:text-muted-dark'
            }`}
          >
            Imperial (ft-in / lb)
          </button>
        </div>

        {system === 'metric' ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="bmi-cm"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Height (cm)
              </label>
              <input
                id="bmi-cm"
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              />
            </div>
            <div>
              <label
                htmlFor="bmi-kg"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Weight (kg)
              </label>
              <input
                id="bmi-kg"
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="bmi-ft"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Height (ft)
              </label>
              <input
                id="bmi-ft"
                type="number"
                value={feet}
                onChange={(e) => setFeet(e.target.value)}
                className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              />
            </div>
            <div>
              <label
                htmlFor="bmi-in"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Height (in)
              </label>
              <input
                id="bmi-in"
                type="number"
                value={inches}
                onChange={(e) => setInches(e.target.value)}
                className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              />
            </div>
            <div>
              <label
                htmlFor="bmi-lb"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Weight (lb)
              </label>
              <input
                id="bmi-lb"
                type="number"
                value={pounds}
                onChange={(e) => setPounds(e.target.value)}
                className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              />
            </div>
          </div>
        )}

        <div
          aria-live="polite"
          className="rounded-2xl border border-line bg-surface-subtle p-6 text-center dark:border-line-dark dark:bg-surface-subtle-dark"
        >
          {bmiResult ? (
            <>
              <p className="text-xs font-medium text-muted dark:text-muted-dark">Your BMI</p>
              <p className="mt-1 text-4xl font-bold text-ink dark:text-ink-dark">{bmiResult.bmi}</p>
              <p className={`mt-1 text-sm font-semibold ${bmiResult.colorClass}`}>
                {bmiResult.category}
              </p>
              <p className="mt-2 text-xs text-muted dark:text-muted-dark">
                Typical healthy range for this height: {bmiResult.healthyRangeKg[0]}–
                {bmiResult.healthyRangeKg[1]} kg
              </p>
            </>
          ) : (
            <p className="text-sm text-muted dark:text-muted-dark">
              Enter valid positive height and weight values.
            </p>
          )}
        </div>
        <p className="text-xs text-muted dark:text-muted-dark">
          BMI is a general screening indicator and does not account for muscle mass, bone density,
          or individual health context.
        </p>
      </div>
    </div>
  );
}
