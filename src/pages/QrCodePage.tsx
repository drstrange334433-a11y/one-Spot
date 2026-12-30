import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { TOOL_BY_SLUG } from '../../shared/tools';
import { ToolPageHeader } from '../components/ToolCard';
import { useToast } from '../context/ToastContext';

export function QrCodePage() {
  const tool = TOOL_BY_SLUG.get('qr-code')!;
  const { showToast } = useToast();

  const [text, setText] = useState('https://example.com');
  const [fgColor, setFgColor] = useState('#0F172A');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [size, setSize] = useState(512);
  const [logoDataUrl, setLogoDataUrl] = useState<string>('');
  const [pngUrl, setPngUrl] = useState('');
  const [svgMarkup, setSvgMarkup] = useState('');

  useEffect(() => {
    let cancelled = false;
    const value = text.trim();
    if (!value) {
      setPngUrl('');
      setSvgMarkup('');
      return;
    }

    const generate = async () => {
      try {
        const ecc = logoDataUrl ? 'H' : 'M';
        const svg = await QRCode.toString(value, {
          type: 'svg',
          errorCorrectionLevel: ecc,
          margin: 2,
          color: { dark: fgColor, light: bgColor },
        });
        const basePng = await QRCode.toDataURL(value, {
          width: size,
          errorCorrectionLevel: ecc,
          margin: 2,
          color: { dark: fgColor, light: bgColor },
        });

        let finalPng = basePng;
        if (logoDataUrl) {
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            const qrImg = new Image();
            qrImg.src = basePng;
            await new Promise((resolve) => {
              qrImg.onload = resolve;
            });
            ctx.drawImage(qrImg, 0, 0, size, size);

            const logoImg = new Image();
            logoImg.src = logoDataUrl;
            await new Promise((resolve) => {
              logoImg.onload = resolve;
            });
            const boxSize = Math.round(size * 0.22);
            const x = Math.round((size - boxSize) / 2);
            const y = Math.round((size - boxSize) / 2);
            ctx.fillStyle = bgColor;
            ctx.beginPath();
            ctx.roundRect(x - 6, y - 6, boxSize + 12, boxSize + 12, 12);
            ctx.fill();
            ctx.drawImage(logoImg, x, y, boxSize, boxSize);
            finalPng = canvas.toDataURL('image/png');
          }
        }

        if (!cancelled) {
          setSvgMarkup(svg);
          setPngUrl(finalPng);
        }
      } catch {
        if (!cancelled) {
          setPngUrl('');
          setSvgMarkup('');
        }
      }
    };

    void generate();
    return () => {
      cancelled = true;
    };
  }, [text, fgColor, bgColor, size, logoDataUrl]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file for the logo.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setLogoDataUrl(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const downloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'onespot-qr.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <ToolPageHeader tool={tool} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="space-y-5 rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] lg:col-span-3 dark:border-line-dark dark:bg-surface-dark">
          <div>
            <label
              htmlFor="qr-text"
              className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
            >
              URL, text, email, or phone number
            </label>
            <textarea
              id="qr-text"
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="https://example.com"
              className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-primary dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="qr-fg"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Code color
              </label>
              <div className="flex h-11 items-center gap-2 rounded-xl border border-line px-2.5 dark:border-line-dark dark:bg-bg-dark">
                <input
                  id="qr-fg"
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span className="font-mono text-xs text-muted dark:text-muted-dark">{fgColor}</span>
              </div>
            </div>

            <div>
              <label
                htmlFor="qr-bg"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Background
              </label>
              <div className="flex h-11 items-center gap-2 rounded-xl border border-line px-2.5 dark:border-line-dark dark:bg-bg-dark">
                <input
                  id="qr-bg"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span className="font-mono text-xs text-muted dark:text-muted-dark">{bgColor}</span>
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label
                htmlFor="qr-size"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                PNG size
              </label>
              <select
                id="qr-size"
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              >
                <option value={256}>256 px</option>
                <option value={512}>512 px</option>
                <option value={1024}>1024 px</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="qr-logo"
              className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
            >
              Center logo (optional)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                id="qr-logo"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleLogoChange}
                className="block text-sm text-muted file:mr-3 file:h-10 file:cursor-pointer file:rounded-xl file:border-0 file:bg-primary-container file:px-4 file:text-xs file:font-semibold file:text-primary dark:text-muted-dark dark:file:bg-primary-container-dark/50 dark:file:text-on-primary-container-dark"
              />
              {logoDataUrl && (
                <button
                  type="button"
                  onClick={() => setLogoDataUrl('')}
                  className="text-xs font-medium text-danger hover:underline"
                >
                  Remove logo
                </button>
              )}
            </div>
            {logoDataUrl && (
              <p className="mt-1.5 text-xs text-muted dark:text-muted-dark">
                High error correction (level H) is automatically enabled for reliable scanning.
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col items-center justify-between rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] lg:col-span-2 dark:border-line-dark dark:bg-surface-dark">
          <p className="self-start text-sm font-semibold text-ink dark:text-ink-dark">Live preview</p>

          <div className="my-6 flex min-h-[220px] w-full items-center justify-center rounded-2xl border border-line bg-surface-subtle p-4 dark:border-line-dark dark:bg-surface-subtle-dark">
            {pngUrl ? (
              <img
                src={pngUrl}
                alt="Generated QR code"
                className="h-52 w-52 rounded-xl shadow-sm"
              />
            ) : (
              <p className="text-sm text-muted dark:text-muted-dark">
                Enter text or a URL to generate a QR code.
              </p>
            )}
          </div>

          <div className="grid w-full grid-cols-2 gap-2.5">
            <a
              href={pngUrl || undefined}
              download="onespot-qr.png"
              aria-disabled={!pngUrl}
              className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover dark:bg-primary-dark dark:text-on-primary-dark ${
                !pngUrl ? 'pointer-events-none opacity-40' : ''
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              PNG
            </a>
            <button
              type="button"
              onClick={downloadSvg}
              disabled={!svgMarkup}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-subtle disabled:opacity-40 dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-subtle-dark"
            >
              <span className="material-symbols-outlined text-[18px]">code</span>
              SVG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
