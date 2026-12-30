import React, { useEffect, useRef, useState } from 'react';
import { TOOL_BY_SLUG } from '../../shared/tools';
import { validateFileUpload } from '../../shared/validation';
import { ToolPageHeader } from '../components/ToolCard';

function colorDist(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

export function BackgroundRemoverPage() {
  const tool = TOOL_BY_SLUG.get('background-remover')!;
  const fileRef = useRef<HTMLInputElement>(null);

  const [sourceUrl, setSourceUrl] = useState('');
  const [outputUrl, setOutputUrl] = useState('');
  const [tolerance, setTolerance] = useState(42);
  const [bgFill, setBgFill] = useState<'transparent' | '#FFFFFF' | '#EEF2FF' | '#0F172A'>(
    'transparent'
  );
  const [viewMode, setViewMode] = useState<'after' | 'before'>('after');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleFile = (file?: File) => {
    if (!file) return;
    setError('');
    const check = validateFileUpload(file, 'image-local');
    if (!check.valid) {
      setError(check.error || 'Unsupported image.');
      return;
    }
    const url = URL.createObjectURL(file);
    setSourceUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
  };

  useEffect(() => {
    if (!sourceUrl) return;
    let active = true;
    setBusy(true);
    const img = new Image();
    img.onload = () => {
      if (!active) return;
      const maxDim = 900;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, w, h);
      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;

      // Sample 4 corner averages as background seed colors
      const samplePoint = (x: number, y: number) => {
        const i = (y * w + x) * 4;
        return [data[i], data[i + 1], data[i + 2]] as const;
      };
      const seeds = [
        samplePoint(0, 0),
        samplePoint(w - 1, 0),
        samplePoint(0, h - 1),
        samplePoint(w - 1, h - 1),
      ];

      // Edge-connected flood fill removing background pixels matching corner seeds
      const visited = new Uint8Array(w * h);
      const queue = new Int32Array(w * h);
      let head = 0;
      let tail = 0;

      const push = (x: number, y: number) => {
        const idx = y * w + x;
        if (visited[idx]) return;
        visited[idx] = 1;
        queue[tail++] = idx;
      };

      for (let x = 0; x < w; x++) {
        push(x, 0);
        push(x, h - 1);
      }
      for (let y = 1; y < h - 1; y++) {
        push(0, y);
        push(w - 1, y);
      }

      const softEdge = tolerance * 1.35;
      while (head < tail) {
        const idx = queue[head++];
        const p = idx * 4;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];

        let minDist = Infinity;
        for (const s of seeds) {
          const d = colorDist(r, g, b, s[0], s[1], s[2]);
          if (d < minDist) minDist = d;
        }

        if (minDist <= tolerance) {
          data[p + 3] = 0;
          const x = idx % w;
          const y = Math.floor(idx / w);
          if (x > 0) push(x - 1, y);
          if (x < w - 1) push(x + 1, y);
          if (y > 0) push(x, y - 1);
          if (y < h - 1) push(x, y + 1);
        } else if (minDist <= softEdge) {
          const ratio = (minDist - tolerance) / (softEdge - tolerance);
          data[p + 3] = Math.round(data[p + 3] * ratio);
        }
      }

      ctx.putImageData(imageData, 0, 0);

      if (bgFill !== 'transparent') {
        const finalCanvas = document.createElement('canvas');
        finalCanvas.width = w;
        finalCanvas.height = h;
        const fctx = finalCanvas.getContext('2d')!;
        fctx.fillStyle = bgFill;
        fctx.fillRect(0, 0, w, h);
        fctx.drawImage(canvas, 0, 0);
        setOutputUrl(finalCanvas.toDataURL('image/png'));
      } else {
        setOutputUrl(canvas.toDataURL('image/png'));
      }
      setBusy(false);
    };
    img.onerror = () => {
      if (active) {
        setBusy(false);
        setError('Could not load that image.');
      }
    };
    img.src = sourceUrl;

    return () => {
      active = false;
    };
  }, [sourceUrl, tolerance, bgFill]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <ToolPageHeader tool={tool} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-5 rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark">
          <div>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                handleFile(e.target.files?.[0]);
                e.target.value = '';
              }}
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-white hover:bg-primary-hover dark:bg-primary-dark dark:text-on-primary-dark"
            >
              <span className="material-symbols-outlined text-[18px]">upload</span>
              {sourceUrl ? 'Upload different photo' : 'Upload photo'}
            </button>
            <p className="mt-2 text-xs text-muted dark:text-muted-dark">
              Runs completely in your browser using edge-connected background detection. Works best
              on studio or solid-backdrop photos.
            </p>
          </div>

          <div>
            <label
              htmlFor="bg-tolerance"
              className="mb-1.5 flex items-center justify-between text-sm font-medium text-ink dark:text-ink-dark"
            >
              <span>Edge tolerance</span>
              <span className="font-mono text-xs text-muted dark:text-muted-dark">{tolerance}</span>
            </label>
            <input
              id="bg-tolerance"
              type="range"
              min={10}
              max={120}
              value={tolerance}
              onChange={(e) => setTolerance(Number(e.target.value))}
              className="w-full accent-primary dark:accent-primary-dark"
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-ink dark:text-ink-dark">New background</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { val: 'transparent' as const, label: 'Transparent' },
                { val: '#FFFFFF' as const, label: 'White' },
                { val: '#EEF2FF' as const, label: 'Soft Indigo' },
                { val: '#0F172A' as const, label: 'Slate Dark' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setBgFill(opt.val)}
                  className={`h-10 rounded-xl border text-xs font-medium ${
                    bgFill === opt.val
                      ? 'border-primary bg-primary-container text-primary dark:border-primary-dark dark:bg-primary-container-dark/50 dark:text-on-primary-container-dark'
                      : 'border-line bg-surface text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-danger dark:text-red-400">
              {error}
            </p>
          )}

          {outputUrl && (
            <a
              href={outputUrl}
              download="onespot-cutout.png"
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface text-sm font-semibold text-ink hover:bg-surface-subtle dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              Download PNG
            </a>
          )}
        </div>

        <div className="flex flex-col rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] lg:col-span-2 dark:border-line-dark dark:bg-surface-dark">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink dark:text-ink-dark">Preview</h2>
            {sourceUrl && (
              <div className="inline-flex rounded-xl border border-line p-0.5 dark:border-line-dark">
                <button
                  type="button"
                  onClick={() => setViewMode('before')}
                  className={`rounded-lg px-3 py-1 text-xs font-medium ${
                    viewMode === 'before'
                      ? 'bg-primary text-white dark:bg-primary-dark dark:text-on-primary-dark'
                      : 'text-muted dark:text-muted-dark'
                  }`}
                >
                  Before
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('after')}
                  className={`rounded-lg px-3 py-1 text-xs font-medium ${
                    viewMode === 'after'
                      ? 'bg-primary text-white dark:bg-primary-dark dark:text-on-primary-dark'
                      : 'text-muted dark:text-muted-dark'
                  }`}
                >
                  After
                </button>
              </div>
            )}
          </div>

          <div className="checker-bg flex min-h-[340px] flex-1 items-center justify-center overflow-hidden rounded-2xl border border-line p-4 dark:border-line-dark">
            {!sourceUrl ? (
              <div className="text-center">
                <span className="material-symbols-outlined text-[36px] text-muted dark:text-muted-dark">
                  auto_fix_high
                </span>
                <p className="mt-2 text-sm text-muted dark:text-muted-dark">
                  Upload a photo to preview the cutout.
                </p>
              </div>
            ) : busy ? (
              <p className="text-sm font-medium text-ink dark:text-ink-dark">Processing cutout...</p>
            ) : (
              <img
                src={viewMode === 'before' ? sourceUrl : outputUrl}
                alt={viewMode === 'before' ? 'Original photo' : 'Background removed preview'}
                className="max-h-[360px] w-auto rounded-xl object-contain"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
