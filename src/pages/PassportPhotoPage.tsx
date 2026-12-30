import React, { useEffect, useRef, useState } from 'react';
import { TOOL_BY_SLUG } from '../../shared/tools';
import { validateFileUpload } from '../../shared/validation';
import { ToolPageHeader } from '../components/ToolCard';

const PRESETS = [
  { id: 'eu', label: 'Passport 35×45 mm', widthMm: 35, heightMm: 45 },
  { id: 'us', label: 'US Visa / ID 2×2 in', widthMm: 50.8, heightMm: 50.8 },
  { id: 'in', label: 'ID Photo 35×35 mm', widthMm: 35, heightMm: 35 },
];

const DPI = 300;
const mmToPx = (mm: number) => Math.round((mm / 25.4) * DPI);

export function PassportPhotoPage() {
  const tool = TOOL_BY_SLUG.get('passport-photo')!;
  const fileRef = useRef<HTMLInputElement>(null);

  const [imgUrl, setImgUrl] = useState('');
  const [presetId, setPresetId] = useState('eu');
  const [zoom, setZoom] = useState(1.1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [singleUrl, setSingleUrl] = useState('');
  const [sheetUrl, setSheetUrl] = useState('');
  const [error, setError] = useState('');

  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];

  const handleFile = (file?: File) => {
    if (!file) return;
    setError('');
    const check = validateFileUpload(file, 'image-local');
    if (!check.valid) {
      setError(check.error || 'Unsupported image.');
      return;
    }
    const url = URL.createObjectURL(file);
    setImgUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
  };

  useEffect(() => {
    if (!imgUrl) return;
    let active = true;
    const img = new Image();
    img.onload = () => {
      if (!active) return;
      const pw = mmToPx(preset.widthMm);
      const ph = mmToPx(preset.heightMm);

      const single = document.createElement('canvas');
      single.width = pw;
      single.height = ph;
      const sctx = single.getContext('2d')!;
      sctx.fillStyle = bgColor;
      sctx.fillRect(0, 0, pw, ph);

      const baseScale = Math.max(pw / img.naturalWidth, ph / img.naturalHeight);
      const drawW = img.naturalWidth * baseScale * zoom;
      const drawH = img.naturalHeight * baseScale * zoom;
      const dx = (pw - drawW) / 2 + offsetX * (pw * 0.005);
      const dy = (ph - drawH) / 2 + offsetY * (ph * 0.005);
      sctx.drawImage(img, dx, dy, drawW, drawH);

      setSingleUrl(single.toDataURL('image/png'));

      // 4x6 inch printable sheet at 300 DPI (1200 x 1800)
      const sheet = document.createElement('canvas');
      sheet.width = 1800;
      sheet.height = 1200;
      const shctx = sheet.getContext('2d')!;
      shctx.fillStyle = '#FFFFFF';
      shctx.fillRect(0, 0, sheet.width, sheet.height);

      const gap = 36;
      const cols = Math.max(1, Math.floor((sheet.width - gap) / (pw + gap)));
      const rows = Math.max(1, Math.floor((sheet.height - gap) / (ph + gap)));
      const startX = Math.round((sheet.width - (cols * pw + (cols - 1) * gap)) / 2);
      const startY = Math.round((sheet.height - (rows * ph + (rows - 1) * gap)) / 2);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = startX + c * (pw + gap);
          const y = startY + r * (ph + gap);
          shctx.drawImage(single, x, y);
          shctx.strokeStyle = '#CBD5E1';
          shctx.lineWidth = 2;
          shctx.strokeRect(x, y, pw, ph);
        }
      }

      setSheetUrl(sheet.toDataURL('image/png'));
    };
    img.src = imgUrl;
    return () => {
      active = false;
    };
  }, [imgUrl, preset, zoom, offsetX, offsetY, bgColor]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <ToolPageHeader tool={tool} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="space-y-5 rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] lg:col-span-2 dark:border-line-dark dark:bg-surface-dark">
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
            <span className="material-symbols-outlined text-[18px]">add_a_photo</span>
            {imgUrl ? 'Change portrait' : 'Upload portrait'}
          </button>

          <div>
            <label
              htmlFor="passport-preset"
              className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
            >
              Photo size
            </label>
            <select
              id="passport-preset"
              value={presetId}
              onChange={(e) => setPresetId(e.target.value)}
              className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
            >
              {PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="passport-bg"
              className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
            >
              Backdrop fill
            </label>
            <div className="flex gap-2">
              {['#FFFFFF', '#EFF6FF', '#E2E8F0'].map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Set background color ${c}`}
                  onClick={() => setBgColor(c)}
                  className={`h-9 w-9 rounded-xl border-2 ${
                    bgColor === c ? 'border-primary dark:border-primary-dark' : 'border-line dark:border-line-dark'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="pp-zoom"
                className="mb-1 flex justify-between text-xs font-medium text-ink dark:text-ink-dark"
              >
                <span>Zoom</span>
                <span>{Math.round(zoom * 100)}%</span>
              </label>
              <input
                id="pp-zoom"
                type="range"
                min={0.8}
                max={2.4}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-primary dark:accent-primary-dark"
              />
            </div>
            <div>
              <label
                htmlFor="pp-x"
                className="mb-1 flex justify-between text-xs font-medium text-ink dark:text-ink-dark"
              >
                <span>Horizontal shift</span>
                <span>{offsetX}</span>
              </label>
              <input
                id="pp-x"
                type="range"
                min={-100}
                max={100}
                value={offsetX}
                onChange={(e) => setOffsetX(Number(e.target.value))}
                className="w-full accent-primary dark:accent-primary-dark"
              />
            </div>
            <div>
              <label
                htmlFor="pp-y"
                className="mb-1 flex justify-between text-xs font-medium text-ink dark:text-ink-dark"
              >
                <span>Vertical shift</span>
                <span>{offsetY}</span>
              </label>
              <input
                id="pp-y"
                type="range"
                min={-100}
                max={100}
                value={offsetY}
                onChange={(e) => setOffsetY(Number(e.target.value))}
                className="w-full accent-primary dark:accent-primary-dark"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-danger dark:text-red-400">
              {error}
            </p>
          )}
        </div>

        <div className="space-y-5 rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] lg:col-span-3 dark:border-line-dark dark:bg-surface-dark">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="flex flex-col items-center">
              <p className="mb-2 text-xs font-semibold text-muted dark:text-muted-dark">
                Single photo ({preset.widthMm}×{preset.heightMm} mm)
              </p>
              <div className="relative flex h-60 w-48 items-center justify-center overflow-hidden rounded-xl border border-line bg-surface-subtle dark:border-line-dark dark:bg-surface-subtle-dark">
                {singleUrl ? (
                  <>
                    <img src={singleUrl} alt="Cropped passport photo" className="h-full w-full object-contain" />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-8 top-6 bottom-12 rounded-full border-2 border-dashed border-primary/50"
                    />
                  </>
                ) : (
                  <span className="text-xs text-muted dark:text-muted-dark">Upload a portrait</span>
                )}
              </div>
              {singleUrl && (
                <a
                  href={singleUrl}
                  download={`passport-${preset.id}.png`}
                  className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-white dark:bg-primary-dark dark:text-on-primary-dark"
                >
                  <span className="material-symbols-outlined text-[16px]">download</span>
                  Single PNG
                </a>
              )}
            </div>

            <div className="flex flex-col items-center">
              <p className="mb-2 text-xs font-semibold text-muted dark:text-muted-dark">
                Printable 4×6 in sheet (300 DPI)
              </p>
              <div className="flex h-60 w-full items-center justify-center overflow-hidden rounded-xl border border-line bg-surface-subtle p-2 dark:border-line-dark dark:bg-surface-subtle-dark">
                {sheetUrl ? (
                  <img
                    src={sheetUrl}
                    alt="Printable 4x6 passport photo sheet"
                    className="max-h-full w-auto rounded border border-line object-contain"
                  />
                ) : (
                  <span className="text-xs text-muted dark:text-muted-dark">Sheet preview</span>
                )}
              </div>
              {sheetUrl && (
                <a
                  href={sheetUrl}
                  download={`passport-sheet-4x6-${preset.id}.png`}
                  className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-surface px-4 text-xs font-semibold text-ink hover:bg-surface-subtle dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
                >
                  <span className="material-symbols-outlined text-[16px]">print</span>
                  Download 4×6 sheet
                </a>
              )}
            </div>
          </div>
          <p className="text-xs text-muted dark:text-muted-dark">
            Always verify the official photo guidelines for your country before printing or
            submitting. The dashed oval is a framing guide and is not saved in the downloaded image.
          </p>
        </div>
      </div>
    </div>
  );
}
