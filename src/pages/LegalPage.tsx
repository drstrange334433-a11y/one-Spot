import React from 'react';
import { Link } from 'react-router-dom';
import { SUPPORT_EMAIL } from '../../shared/tools';

export function LegalPage({ mode }: { mode: 'privacy' | 'terms' }) {
  const isPrivacy = mode === 'privacy';
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex gap-2">
        <Link
          to="/privacy"
          className={`rounded-xl px-4 py-2 text-sm font-medium ${
            isPrivacy
              ? 'bg-primary text-white dark:bg-primary-dark dark:text-on-primary-dark'
              : 'border border-line bg-surface text-muted dark:border-line-dark dark:bg-surface-dark dark:text-muted-dark'
          }`}
        >
          Privacy Policy
        </Link>
        <Link
          to="/terms"
          className={`rounded-xl px-4 py-2 text-sm font-medium ${
            !isPrivacy
              ? 'bg-primary text-white dark:bg-primary-dark dark:text-on-primary-dark'
              : 'border border-line bg-surface text-muted dark:border-line-dark dark:bg-surface-dark dark:text-muted-dark'
          }`}
        >
          Terms of Service
        </Link>
      </div>

      <article className="space-y-6 rounded-2xl border border-line bg-surface p-6 text-sm leading-relaxed text-muted shadow-[var(--shadow-card)] sm:p-10 dark:border-line-dark dark:bg-surface-dark dark:text-muted-dark">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-ink-dark">
            {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
          </h1>
          <p className="mt-1 text-xs text-muted dark:text-muted-dark">
            Last updated: December 2026
          </p>
        </div>

        {isPrivacy ? (
          <>
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink dark:text-ink-dark">
                1. Browser-local processing
              </h2>
              <p>
                PDF tools, QR code generation, WhatsApp link formatting, background removal,
                passport photo cropping, text utilities, unit conversion, BMI calculations, and
                password generation run directly inside your browser. Those files and inputs are not
                uploaded to our servers.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink dark:text-ink-dark">
                2. Server-side features
              </h2>
              <p>
                When you shorten a URL, we store the destination URL, optional alias, optional
                expiry, optional hashed password, and basic click metadata (timestamp, country,
                referrer, and device type). When you sign in to use Image to URL, uploaded images are
                stored until their selected expiration date or until you delete them.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink dark:text-ink-dark">
                3. AI tools &amp; assistant
              </h2>
              <p>
                Prompts sent to the AI Summarizer, AI Translator, Grammar Fix, or AI Assistant are
                forwarded securely through our server to our AI provider to produce your response.
                Please avoid submitting sensitive personal, medical, or confidential data.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink dark:text-ink-dark">
                4. Abuse prevention
              </h2>
              <p>
                A salted hash of your IP address is kept briefly for rate limiting, daily AI usage
                quotas, and abuse prevention. We do not sell personal information or run third-party
                ad trackers.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink dark:text-ink-dark">
                5. Contact &amp; deletion
              </h2>
              <p>
                Signed-in users can delete their links, hosted images, and account at any time from
                the Account page. For privacy questions, email{' '}
                <span className="font-medium text-primary dark:text-primary-dark">
                  {SUPPORT_EMAIL}
                </span>
                .
              </p>
            </section>
          </>
        ) : (
          <>
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink dark:text-ink-dark">
                1. Acceptable use
              </h2>
              <p>
                You agree not to use OneSpot Tools to distribute malware, phishing links, spam,
                illegal content, or material that infringes the rights of others.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink dark:text-ink-dark">
                2. Link moderation &amp; removal
              </h2>
              <p>
                We reserve the right to disable short links, remove uploaded images, or suspend
                accounts that violate these terms or are reported for abuse.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink dark:text-ink-dark">
                3. No warranty
              </h2>
              <p>
                Tools are provided &ldquo;as is&rdquo; without warranties of any kind. Always verify
                important outputs, including passport photo specifications, BMI readings, and
                AI-generated text.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink dark:text-ink-dark">
                4. Contact
              </h2>
              <p>
                Questions about these terms can be sent to{' '}
                <span className="font-medium text-primary dark:text-primary-dark">
                  {SUPPORT_EMAIL}
                </span>
                .
              </p>
            </section>
          </>
        )}
      </article>
    </div>
  );
}
