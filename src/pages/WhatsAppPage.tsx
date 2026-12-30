import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QRCode from 'qrcode';
import { TOOL_BY_SLUG } from '../../shared/tools';
import { buildWhatsAppUrl } from '../utils/passwordGen';
import { ToolPageHeader } from '../components/ToolCard';
import { useToast } from '../context/ToastContext';

const COUNTRY_CODES = [
  { code: '1', label: '+1 (US/CA)' },
  { code: '44', label: '+44 (UK)' },
  { code: '91', label: '+91 (IN)' },
  { code: '61', label: '+61 (AU)' },
  { code: '49', label: '+49 (DE)' },
  { code: '33', label: '+33 (FR)' },
  { code: '65', label: '+65 (SG)' },
  { code: '971', label: '+971 (AE)' },
  { code: '55', label: '+55 (BR)' },
  { code: '81', label: '+81 (JP)' },
];

export function WhatsAppPage() {
  const tool = TOOL_BY_SLUG.get('whatsapp-link')!;
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [countryCode, setCountryCode] = useState('1');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [qrUrl, setQrUrl] = useState('');

  const waUrl = buildWhatsAppUrl(countryCode, phone, message);

  useEffect(() => {
    if (!waUrl) {
      setQrUrl('');
      return;
    }
    let active = true;
    QRCode.toDataURL(waUrl, {
      width: 280,
      margin: 2,
      color: { dark: '#0F172A', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {
        if (active) setQrUrl('');
      });
    return () => {
      active = false;
    };
  }, [waUrl]);

  const copyLink = async () => {
    if (!waUrl) return;
    try {
      await navigator.clipboard.writeText(waUrl);
      showToast('WhatsApp link copied', 'success');
    } catch {
      showToast('Could not copy automatically', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <ToolPageHeader tool={tool} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="space-y-4 rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] lg:col-span-3 dark:border-line-dark dark:bg-surface-dark">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="wa-cc"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Country code
              </label>
              <select
                id="wa-cc"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="h-12 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              >
                {COUNTRY_CODES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="wa-phone"
                className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
              >
                Phone number
              </label>
              <input
                id="wa-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="4155550192"
                className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-ink placeholder:text-muted focus:border-primary dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="wa-message"
              className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
            >
              Pre-filled message (optional)
            </label>
            <textarea
              id="wa-message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Hi! I have a quick question."
              className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-primary dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] lg:col-span-2 dark:border-line-dark dark:bg-surface-dark">
          <h2 className="text-sm font-semibold text-ink dark:text-ink-dark">Your WhatsApp link</h2>

          <div className="mt-3 min-h-[68px] break-all rounded-xl border border-line bg-surface-subtle p-3.5 font-mono text-xs leading-relaxed text-primary dark:border-line-dark dark:bg-surface-subtle-dark dark:text-primary-dark">
            {waUrl || 'Enter a phone number to generate your click-to-chat link.'}
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={!waUrl}
              onClick={() => void copyLink()}
              className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-40 dark:bg-primary-dark dark:text-on-primary-dark"
            >
              <span className="material-symbols-outlined text-[18px]">content_copy</span>
              Copy Link
            </button>
            <a
              href={waUrl || undefined}
              target="_blank"
              rel="noopener noreferrer"
              aria-disabled={!waUrl}
              className={`inline-flex h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-subtle dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark ${
                !waUrl ? 'pointer-events-none opacity-40' : ''
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">open_in_new</span>
              Open Chat
            </a>
            <button
              type="button"
              disabled={!waUrl}
              onClick={() =>
                navigate(
                  `/tools/link-shortener?target=${encodeURIComponent(waUrl)}&alias=whatsapp`
                )
              }
              className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-primary/30 bg-primary-container px-4 text-sm font-semibold text-primary hover:bg-primary-container/80 disabled:opacity-40 dark:border-primary-dark/30 dark:bg-primary-container-dark/40 dark:text-primary-dark"
            >
              <span className="material-symbols-outlined text-[18px]">link</span>
              Make short link
            </button>
          </div>

          <div className="mt-6 flex flex-col items-center border-t border-line pt-6 dark:border-line-dark">
            {qrUrl ? (
              <>
                <img
                  src={qrUrl}
                  alt="WhatsApp chat QR code"
                  className="h-36 w-36 rounded-xl border border-line bg-white p-1.5 dark:border-line-dark"
                />
                <p className="mt-2 text-xs text-muted dark:text-muted-dark">Scan QR to open chat</p>
                <a
                  href={qrUrl}
                  download="whatsapp-qr.png"
                  className="mt-2 text-xs font-semibold text-primary hover:underline dark:text-primary-dark"
                >
                  Download QR PNG
                </a>
              </>
            ) : (
              <p className="py-8 text-xs text-muted dark:text-muted-dark">
                QR code appears once a phone number is entered.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
