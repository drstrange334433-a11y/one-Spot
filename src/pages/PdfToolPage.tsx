import React, { useEffect, useRef, useState } from 'react';
import { TOOL_BY_SLUG } from '../../shared/tools';
import { validateFileUpload } from '../../shared/validation';
import { formatBytes, parsePageRanges } from '../utils/passwordGen';
import { FileResult, type FileResultState } from '../components/FileResult';
import { ToolPageHeader } from '../components/ToolCard';

export type PdfMode =
  | 'merge-pdf'
  | 'split-pdf'
  | 'compress-pdf'
  | 'rotate-pdf'
  | 'images-to-pdf'
  | 'pdf-to-images';

interface PageImage {
  pageNumber: number;
  dataUrl: string;
  mimeType: string;
  ext: string;
}

export function PdfToolPage({ mode }: { mode: PdfMode }) {
  const tool = TOOL_BY_SLUG.get(mode)!;
  const inputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [result, setResult] = useState<FileResultState | null>(null);
  const [pageImages, setPageImages] = useState<PageImage[]>([]);
  const [formError, setFormError] = useState('');

  // Mode-specific options
  const [pageRange, setPageRange] = useState('1');
  const [rotateDeg, setRotateDeg] = useState<90 | 180 | 270>(90);
  const [compressQuality, setCompressQuality] = useState<0.45 | 0.65 | 0.8>(0.65);
  const [pdfPageSize, setPdfPageSize] = useState<'fit' | 'a4' | 'letter'>('a4');
  const [exportFormat, setExportFormat] = useState<'png' | 'jpeg'>('png');

  const isMulti = mode === 'merge-pdf' || mode === 'images-to-pdf';
  const acceptsImages = mode === 'images-to-pdf';

  useEffect(() => {
    setFiles([]);
    setResult(null);
    setPageImages([]);
    setFormError('');
  }, [mode]);

  useEffect(() => {
    return () => {
      if (result?.downloadUrl && result.downloadUrl.startsWith('blob:')) {
        URL.revokeObjectURL(result.downloadUrl);
      }
    };
  }, [result]);

  const addFiles = (incoming: FileList | File[]) => {
    setFormError('');
    const valid: File[] = [];
    for (const file of Array.from(incoming)) {
      const check = validateFileUpload(file, acceptsImages ? 'image-local' : 'pdf');
      if (!check.valid) {
        setFormError(check.error || 'Unsupported file.');
        continue;
      }
      valid.push(file);
    }
    if (valid.length === 0) return;
    setFiles((prev) => (isMulti ? [...prev, ...valid] : [valid[0]]));
  };

  const moveFile = (index: number, delta: -1 | 1) => {
    setFiles((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const loadPdfJs = async () => {
    const pdfjs = await import('pdfjs-dist');
    if (!pdfjs.GlobalWorkerOptions.workerSrc) {
      pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;
    }
    return pdfjs;
  };

  const run = async () => {
    setFormError('');
    if (files.length === 0) {
      setFormError(`Please add ${acceptsImages ? 'at least one image' : 'a PDF file'} first.`);
      return;
    }
    if (mode === 'merge-pdf' && files.length < 2) {
      setFormError('Add at least two PDF files to merge.');
      return;
    }

    const totalInputBytes = files.reduce((s, f) => s + f.size, 0);
    setPageImages([]);
    setResult({ status: 'processing', progress: 15, statusLabel: 'Loading document engine...' });

    try {
      if (mode === 'merge-pdf') {
        const { PDFDocument } = await import('pdf-lib');
        const merged = await PDFDocument.create();
        for (let i = 0; i < files.length; i++) {
          const bytes = await files[i].arrayBuffer();
          const src = await PDFDocument.load(bytes);
          const pages = await merged.copyPages(src, src.getPageIndices());
          pages.forEach((p) => merged.addPage(p));
          setResult({
            status: 'processing',
            progress: 20 + Math.round(((i + 1) / files.length) * 65),
            statusLabel: `Merging file ${i + 1} of ${files.length}...`,
          });
        }
        const out = await merged.save();
        const blob = new Blob([out.buffer as ArrayBuffer], { type: 'application/pdf' });
        setResult({
          status: 'success',
          originalBytes: totalInputBytes,
          outputBytes: blob.size,
          downloadName: 'onespot-merged.pdf',
          downloadUrl: URL.createObjectURL(blob),
          summary: `Combined ${files.length} files into ${merged.getPageCount()} pages.`,
        });
        return;
      }

      if (mode === 'split-pdf') {
        const { PDFDocument } = await import('pdf-lib');
        const bytes = await files[0].arrayBuffer();
        const src = await PDFDocument.load(bytes);
        const total = src.getPageCount();
        const selected = parsePageRanges(pageRange, total);
        const dest = await PDFDocument.create();
        const copied = await dest.copyPages(
          src,
          selected.map((p) => p - 1)
        );
        copied.forEach((p) => dest.addPage(p));
        const out = await dest.save();
        const blob = new Blob([out.buffer as ArrayBuffer], { type: 'application/pdf' });
        setResult({
          status: 'success',
          originalBytes: totalInputBytes,
          outputBytes: blob.size,
          downloadName: 'onespot-split.pdf',
          downloadUrl: URL.createObjectURL(blob),
          summary: `Extracted ${selected.length} of ${total} pages (${selected.join(', ')}).`,
        });
        return;
      }

      if (mode === 'rotate-pdf') {
        const { PDFDocument, degrees } = await import('pdf-lib');
        const bytes = await files[0].arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        doc.getPages().forEach((page) => {
          const current = page.getRotation().angle;
          page.setRotation(degrees((current + rotateDeg) % 360));
        });
        const out = await doc.save();
        const blob = new Blob([out.buffer as ArrayBuffer], { type: 'application/pdf' });
        setResult({
          status: 'success',
          originalBytes: totalInputBytes,
          outputBytes: blob.size,
          downloadName: 'onespot-rotated.pdf',
          downloadUrl: URL.createObjectURL(blob),
          summary: `Rotated all ${doc.getPageCount()} pages by ${rotateDeg}°.`,
        });
        return;
      }

      if (mode === 'images-to-pdf') {
        const { PDFDocument } = await import('pdf-lib');
        const doc = await PDFDocument.create();
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          const arrayBuf = await file.arrayBuffer();
          let embedded;
          if (file.type === 'image/jpeg' || /\.jpe?g$/i.test(file.name)) {
            embedded = await doc.embedJpg(arrayBuf);
          } else {
            // Convert WebP or other raster to PNG via canvas if needed
            const pngBytes = await new Promise<ArrayBuffer>((resolve, reject) => {
              const url = URL.createObjectURL(file);
              const img = new Image();
              img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.naturalWidth;
                canvas.height = img.naturalHeight;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0);
                URL.revokeObjectURL(url);
                canvas.toBlob((blob) => {
                  if (!blob) reject(new Error('Could not process image.'));
                  else void blob.arrayBuffer().then(resolve);
                }, 'image/png');
              };
              img.onerror = () => {
                URL.revokeObjectURL(url);
                reject(new Error(`Could not read ${file.name}.`));
              };
              img.src = url;
            });
            embedded = await doc.embedPng(pngBytes);
          }

          if (pdfPageSize === 'fit') {
            const page = doc.addPage([embedded.width, embedded.height]);
            page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
          } else {
            const dims: [number, number] = pdfPageSize === 'a4' ? [595.28, 841.89] : [612, 792];
            const page = doc.addPage(dims);
            const margin = 24;
            const maxW = dims[0] - margin * 2;
            const maxH = dims[1] - margin * 2;
            const scale = Math.min(maxW / embedded.width, maxH / embedded.height);
            const w = embedded.width * scale;
            const h = embedded.height * scale;
            page.drawImage(embedded, {
              x: (dims[0] - w) / 2,
              y: (dims[1] - h) / 2,
              width: w,
              height: h,
            });
          }

          setResult({
            status: 'processing',
            progress: 20 + Math.round(((i + 1) / files.length) * 65),
            statusLabel: `Adding image ${i + 1} of ${files.length}...`,
          });
        }
        const out = await doc.save();
        const blob = new Blob([out.buffer as ArrayBuffer], { type: 'application/pdf' });
        setResult({
          status: 'success',
          originalBytes: totalInputBytes,
          outputBytes: blob.size,
          downloadName: 'onespot-images.pdf',
          downloadUrl: URL.createObjectURL(blob),
          summary: `Created a ${files.length}-page PDF.`,
        });
        return;
      }

      // compress-pdf and pdf-to-images both use pdfjs-dist
      const pdfjs = await loadPdfJs();
      const bytes = await files[0].arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise;
      const numPages = pdf.numPages;

      if (mode === 'pdf-to-images') {
        const outputs: PageImage[] = [];
        for (let p = 1; p <= numPages; p++) {
          const page = await pdf.getPage(p);
          const viewport = page.getViewport({ scale: 1.8 });
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(viewport.width);
          canvas.height = Math.round(viewport.height);
          const ctx = canvas.getContext('2d')!;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport, canvas } as never).promise;
          const mimeType = exportFormat === 'png' ? 'image/png' : 'image/jpeg';
          outputs.push({
            pageNumber: p,
            dataUrl: canvas.toDataURL(mimeType, 0.92),
            mimeType,
            ext: exportFormat === 'png' ? 'png' : 'jpg',
          });
          setResult({
            status: 'processing',
            progress: 15 + Math.round((p / numPages) * 80),
            statusLabel: `Rendering page ${p} of ${numPages}...`,
          });
        }
        setPageImages(outputs);
        setResult(null);
        return;
      }

      if (mode === 'compress-pdf') {
        const { PDFDocument } = await import('pdf-lib');
        const outDoc = await PDFDocument.create();
        for (let p = 1; p <= numPages; p++) {
          const page = await pdf.getPage(p);
          const origVp = page.getViewport({ scale: 1 });
          const renderVp = page.getViewport({ scale: compressQuality === 0.45 ? 1.1 : 1.4 });
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(renderVp.width);
          canvas.height = Math.round(renderVp.height);
          const ctx = canvas.getContext('2d')!;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport: renderVp, canvas } as never).promise;
          const jpegBlob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(
              (b) => (b ? resolve(b) : reject(new Error('Compression failed.'))),
              'image/jpeg',
              compressQuality
            );
          });
          const jpgBytes = await jpegBlob.arrayBuffer();
          const img = await outDoc.embedJpg(jpgBytes);
          const outPage = outDoc.addPage([origVp.width, origVp.height]);
          outPage.drawImage(img, { x: 0, y: 0, width: origVp.width, height: origVp.height });
          setResult({
            status: 'processing',
            progress: 15 + Math.round((p / numPages) * 75),
            statusLabel: `Compressing page ${p} of ${numPages}...`,
          });
        }
        const out = await outDoc.save();
        const blob = new Blob([out.buffer as ArrayBuffer], { type: 'application/pdf' });
        setResult({
          status: 'success',
          originalBytes: totalInputBytes,
          outputBytes: blob.size,
          downloadName: 'onespot-compressed.pdf',
          downloadUrl: URL.createObjectURL(blob),
          summary: `Re-rendered ${numPages} ${numPages === 1 ? 'page' : 'pages'} as optimized JPEG images inside a new PDF.`,
        });
      }
    } catch (err) {
      setResult({
        status: 'error',
        errorMessage:
          err instanceof Error ? err.message : 'Something went wrong while processing this file.',
      });
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <ToolPageHeader tool={tool} />

      {mode === 'compress-pdf' && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-warning/30 bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
          <span className="material-symbols-outlined shrink-0 text-[20px]">info</span>
          <p>
            Browser compression re-renders pages as JPEG images. Selectable text inside the output
            PDF will become flattened images.
          </p>
        </div>
      )}

      {result ? (
        <FileResult
          result={result}
          currentSlug={mode}
          onReset={() => {
            setResult(null);
            setFiles([]);
            setPageImages([]);
          }}
          onRetry={() => void run()}
        />
      ) : pageImages.length > 0 ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-ink dark:text-ink-dark">
              Exported {pageImages.length} {pageImages.length === 1 ? 'page' : 'pages'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setPageImages([]);
                setFiles([]);
              }}
              className="inline-flex h-10 items-center rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark"
            >
              Convert another PDF
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {pageImages.map((img) => (
              <div
                key={img.pageNumber}
                className="overflow-hidden rounded-2xl border border-line bg-surface p-3 shadow-[var(--shadow-card)] dark:border-line-dark dark:bg-surface-dark"
              >
                <img
                  src={img.dataUrl}
                  alt={`PDF page ${img.pageNumber}`}
                  className="aspect-[3/4] w-full rounded-xl border border-line bg-white object-contain dark:border-line-dark"
                />
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs font-medium text-muted dark:text-muted-dark">
                    Page {img.pageNumber}
                  </span>
                  <a
                    href={img.dataUrl}
                    download={`page-${img.pageNumber}.${img.ext}`}
                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-primary px-3 text-xs font-semibold text-white dark:bg-primary-dark dark:text-on-primary-dark"
                  >
                    <span className="material-symbols-outlined text-[14px]">download</span>
                    {img.ext.toUpperCase()}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6 rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8 dark:border-line-dark dark:bg-surface-dark">
          {/* Drop zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              addFiles(e.dataTransfer.files);
            }}
            className={`flex flex-col items-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
              dragging
                ? 'border-primary bg-primary-container/50 dark:border-primary-dark dark:bg-primary-container-dark/30'
                : 'border-line bg-surface-subtle/50 dark:border-line-dark dark:bg-surface-subtle-dark/40'
            }`}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cat-pdf-tint text-cat-pdf dark:bg-red-500/20 dark:text-red-300">
              <span className="material-symbols-outlined text-[24px]">upload_file</span>
            </span>
            <p className="mt-3 text-sm font-semibold text-ink dark:text-ink-dark">
              Drop {acceptsImages ? 'JPG, PNG, or WebP images' : isMulti ? 'PDF files' : 'a PDF file'} here
            </p>
            <p className="mt-1 text-xs text-muted dark:text-muted-dark">
              Up to 50 MB per file · Processed locally in your browser
            </p>
            <input
              ref={inputRef}
              id="pdf-file-input"
              type="file"
              accept={acceptsImages ? 'image/jpeg,image/png,image/webp' : 'application/pdf,.pdf'}
              multiple={isMulti}
              onChange={(e) => {
                if (e.target.files) addFiles(e.target.files);
                e.target.value = '';
              }}
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark"
            >
              <span className="material-symbols-outlined text-[18px]">folder_open</span>
              Select {isMulti ? 'files' : 'file'}
            </button>
          </div>

          {/* File list */}
          {files.length > 0 && (
            <ul className="space-y-2">
              {files.map((file, idx) => (
                <li
                  key={`${file.name}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-subtle/50 px-4 py-3 dark:border-line-dark dark:bg-surface-subtle-dark/50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink dark:text-ink-dark">
                      {file.name}
                    </p>
                    <p className="text-xs text-muted dark:text-muted-dark">
                      {formatBytes(file.size)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    {isMulti && files.length > 1 && (
                      <>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveFile(idx, -1)}
                          aria-label={`Move ${file.name} up`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-surface disabled:opacity-30 dark:text-muted-dark dark:hover:bg-surface-dark"
                        >
                          <span className="material-symbols-outlined text-[18px]">arrow_upward</span>
                        </button>
                        <button
                          type="button"
                          disabled={idx === files.length - 1}
                          onClick={() => moveFile(idx, 1)}
                          aria-label={`Move ${file.name} down`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-surface disabled:opacity-30 dark:text-muted-dark dark:hover:bg-surface-dark"
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            arrow_downward
                          </span>
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      aria-label={`Remove ${file.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-danger hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Mode-specific controls */}
          {mode === 'split-pdf' && (
            <div>
              <label
                htmlFor="split-range"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Pages to extract
              </label>
              <input
                id="split-range"
                type="text"
                value={pageRange}
                onChange={(e) => setPageRange(e.target.value)}
                placeholder="1-3, 5"
                className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              />
              <p className="mt-1 text-xs text-muted dark:text-muted-dark">
                Use commas and hyphens, for example: 1-2, 4
              </p>
            </div>
          )}

          {mode === 'rotate-pdf' && (
            <div>
              <label
                htmlFor="rotate-deg"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Rotation angle
              </label>
              <select
                id="rotate-deg"
                value={rotateDeg}
                onChange={(e) => setRotateDeg(Number(e.target.value) as 90 | 180 | 270)}
                className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              >
                <option value={90}>90° clockwise</option>
                <option value={180}>180° upside down</option>
                <option value={270}>270° counter-clockwise</option>
              </select>
            </div>
          )}

          {mode === 'compress-pdf' && (
            <div>
              <label
                htmlFor="compress-level"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Compression level
              </label>
              <select
                id="compress-level"
                value={compressQuality}
                onChange={(e) => setCompressQuality(Number(e.target.value) as 0.45 | 0.65 | 0.8)}
                className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              >
                <option value={0.45}>High compression (smallest file)</option>
                <option value={0.65}>Balanced (recommended)</option>
                <option value={0.8}>Light compression (highest clarity)</option>
              </select>
            </div>
          )}

          {mode === 'images-to-pdf' && (
            <div>
              <label
                htmlFor="img-page-size"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Page size
              </label>
              <select
                id="img-page-size"
                value={pdfPageSize}
                onChange={(e) => setPdfPageSize(e.target.value as 'fit' | 'a4' | 'letter')}
                className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              >
                <option value="a4">A4 Portrait</option>
                <option value="letter">US Letter</option>
                <option value="fit">Fit to image size</option>
              </select>
            </div>
          )}

          {mode === 'pdf-to-images' && (
            <div>
              <label
                htmlFor="export-format"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Output format
              </label>
              <select
                id="export-format"
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value as 'png' | 'jpeg')}
                className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              >
                <option value="png">PNG (crisp text &amp; graphics)</option>
                <option value="jpeg">JPG (smaller file size)</option>
              </select>
            </div>
          )}

          {formError && (
            <p role="alert" className="text-sm font-medium text-danger dark:text-red-400">
              {formError}
            </p>
          )}

          <button
            type="button"
            onClick={() => void run()}
            disabled={files.length === 0}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-40 dark:bg-primary-dark dark:text-on-primary-dark"
          >
            <span className="material-symbols-outlined text-[20px]">{tool.icon}</span>
            {tool.name}
          </button>
        </div>
      )}
    </div>
  );
}
