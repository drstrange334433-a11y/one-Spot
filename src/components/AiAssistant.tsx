import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { TOOL_BY_SLUG } from '../../shared/tools';
import { apiFetch } from '../lib/api';
import { CategoryIconTile } from './ToolCard';

interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  text: string;
  toolSlug?: string | null;
  thinkingSummary?: string | null;
  usedHighThinking?: boolean;
  isError?: boolean;
}

function localAssistantReply(message: string): { reply: string; toolSlug: string | null } {
  const q = message.toLowerCase();
  if (/^(hi|hello|hey|salam|assalam|aoa|good morning|good evening)[!. ]*$/.test(q)) return { reply: "Hello! 👋 Welcome to OneSpot Tools. Tell me what you want to create and I’ll guide you.", toolSlug: null };
  const rules: Array<[RegExp, string, string]> = [
    [/whatsapp|messenger|instagram|facebook|telegram|tiktok|social.*link/, "social-link-builder", "Open Social Link Builder, choose a platform, enter your username, and customize the short-link ending."],
    [/short.*link|shorten|url short|custom alias/, "link-shortener", "Paste your long URL, choose a custom ending, and press Create Short Link."],
    [/pdf.*(merge|combine)|combine.*pdf/, "merge-pdf", "Upload your PDF files and combine them into one document."],
    [/qr code|make.*qr/, "qr-code", "Enter a URL or text and generate a QR code."],
    [/json|api.*format/, "json-formatter", "Paste your JSON to format and validate it."],
    [/password.*(generat|strong)/, "password-generator", "Choose the length and options to generate a secure password."]
  ];
  for (const [pattern, toolSlug, reply] of rules) if (pattern.test(q)) return { reply, toolSlug };
  return { reply: "I can help you find a tool. Try asking for a short link, WhatsApp or Instagram link, QR code, PDF merge, JSON formatting, or password generation. Built-in help is available while AI is offline.", toolSlug: null };
}

const STARTER_PROMPTS = [
  'I need to combine three PDFs into one file.',
  'How do I make a WhatsApp chat link with a QR code?',
  'Which tool formats and validates API JSON?',
  'I want to resize and print a passport photo.',
];

export function AiAssistant() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [highThinking, setHighThinking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: 'assistant',
      text: 'Hi! Tell me what you are trying to do and I will point you to the right OneSpot tool.',
    },
  ]);
  const [expandedThoughtId, setExpandedThoughtId] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, busy]);

  // Hidden on admin pages per design brief
  if (pathname.startsWith('/admin')) return null;

  const sendMessage = async (textToSend?: string) => {
    const prompt = (textToSend ?? input).trim();
    if (!prompt || busy) return;
    setInput('');
    const userMsg: ChatMessage = { id: Date.now(), role: 'user', text: prompt };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setBusy(true);

    try {
      const res = await apiFetch<{
        reply: string;
        toolSlug?: string | null;
        thinkingSummary?: string | null;
        model?: string;
      }>('/api/ai/assistant', {
        method: 'POST',
        body: JSON.stringify({
          message: prompt,
          history: nextHistory
            .filter((m) => !m.isError)
            .slice(-8)
            .map((m) => ({ role: m.role, text: m.text })),
          highThinking,
        }),
      });
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          text: res.reply,
          toolSlug: res.toolSlug ?? null,
          thinkingSummary: res.thinkingSummary ?? null,
          usedHighThinking: highThinking,
        },
      ]);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'The AI assistant is temporarily unavailable. Please try again.';
      const local = localAssistantReply(prompt);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          text: local.reply + '\n\nAI service is temporarily unavailable; showing built-in help instead.',
          toolSlug: local.toolSlug,
          isError: false,
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open AI Assistant"
          className="assistant-fab fixed bottom-4 right-4 z-40 inline-flex h-12 w-12 items-center justify-center gap-2 rounded-full bg-primary text-white shadow-[var(--shadow-fab)] hover:bg-primary-hover sm:bottom-5 sm:right-5 sm:w-auto sm:px-5 dark:bg-primary-dark dark:text-on-primary-dark dark:hover:bg-primary-hover-dark"
        >
          <span className="material-symbols-outlined text-[22px]">auto_awesome</span>
          <span className="hidden text-sm font-semibold sm:inline">AI Assistant</span>
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="AI Assistant"
            className="assistant-panel animate-panel-slide flex h-full w-full flex-col bg-surface shadow-2xl sm:max-w-[400px] sm:border-l sm:border-line dark:bg-surface-dark dark:sm:border-line-dark"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4 dark:border-line-dark">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cat-ai-tint text-cat-ai dark:bg-violet-500/20 dark:text-violet-300">
                  <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-ink dark:text-ink-dark">AI Assistant</h2>
                  <p className="text-xs text-muted dark:text-muted-dark">Find the right tool fast</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI Assistant"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-muted hover:bg-surface-subtle hover:text-ink dark:text-muted-dark dark:hover:bg-surface-subtle-dark dark:hover:text-ink-dark"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="flex items-center justify-between border-b border-line bg-surface-subtle/60 px-5 py-2.5 dark:border-line-dark dark:bg-surface-subtle-dark/60">
              <label
                htmlFor="assistant-high-thinking"
                className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink dark:text-ink-dark"
              >
                <span className="material-symbols-outlined text-[16px] text-cat-ai dark:text-violet-300">
                  psychology
                </span>
                High thinking mode
              </label>
              <button
                id="assistant-high-thinking"
                type="button"
                role="switch"
                aria-checked={highThinking}
                onClick={() => setHighThinking((v) => !v)}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  highThinking
                    ? 'bg-primary dark:bg-primary-dark'
                    : 'bg-outline/50 dark:bg-outline-dark/60'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    highThinking ? 'left-[22px]' : 'left-0.5'
                  }`}
                />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {messages.map((msg) => {
                const tool = msg.toolSlug ? TOOL_BY_SLUG.get(msg.toolSlug) : undefined;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-primary text-white dark:bg-primary-dark dark:text-on-primary-dark'
                          : msg.isError
                            ? 'border border-danger/30 bg-red-50 text-danger dark:bg-red-950/40 dark:text-red-300'
                            : 'bg-surface-subtle text-ink dark:bg-surface-subtle-dark dark:text-ink-dark'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                      {msg.thinkingSummary && (
                        <div className="mt-2 border-t border-line pt-2 dark:border-line-dark">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedThoughtId((cur) => (cur === msg.id ? null : msg.id))
                            }
                            className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-ink dark:text-muted-dark dark:hover:text-ink-dark"
                          >
                            <span className="material-symbols-outlined text-[14px]">
                              psychology
                            </span>
                            {expandedThoughtId === msg.id ? 'Hide reasoning' : 'View reasoning'}
                          </button>
                          {expandedThoughtId === msg.id && (
                            <p className="mt-1.5 whitespace-pre-wrap text-xs text-muted dark:text-muted-dark">
                              {msg.thinkingSummary}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                    {tool && (
                      <div className="mt-2 w-[90%] rounded-2xl border border-line bg-surface p-3 shadow-sm dark:border-line-dark dark:bg-bg-dark">
                        <div className="flex items-center gap-3">
                          <CategoryIconTile categorySlug={tool.category} icon={tool.icon} size="sm" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-ink dark:text-ink-dark">
                              {tool.name}
                            </p>
                            <p className="truncate text-xs text-muted dark:text-muted-dark">
                              {tool.shortDescription}
                            </p>
                          </div>
                        </div>
                        <Link
                          to={tool.route}
                          onClick={() => setOpen(false)}
                          className="mt-3 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-xs font-semibold text-white hover:bg-primary-hover dark:bg-primary-dark dark:text-on-primary-dark"
                        >
                          Open tool
                          <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}

              {busy && (
                <div className="assistant-typing flex items-center gap-2 rounded-2xl bg-surface-subtle px-4 py-3 text-sm text-muted dark:bg-surface-subtle-dark dark:text-muted-dark">
                  <span className="material-symbols-outlined animate-spin text-[18px]">
                    progress_activity
                  </span>
                  {highThinking ? 'Thinking deeply...' : 'Finding the best tool...'}
                </div>
              )}

              {messages.length === 1 && !busy && (
                <div className="space-y-2 pt-2">
                  <p className="text-xs font-medium text-muted dark:text-muted-dark">Try asking</p>
                  <div className="flex flex-col gap-2">
                    {STARTER_PROMPTS.map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => void sendMessage(sample)}
                        className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-left text-xs font-medium text-ink hover:border-primary/40 hover:bg-surface-subtle dark:border-line-dark dark:bg-bg-dark dark:text-ink-dark dark:hover:border-primary-dark/40 dark:hover:bg-surface-subtle-dark"
                      >
                        {sample}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage();
              }}
              className="border-t border-line p-4 dark:border-line-dark"
            >
              <label htmlFor="assistant-input" className="sr-only">
                Ask the AI Assistant
              </label>
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  id="assistant-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask which tool to use..."
                  className="h-11 flex-1 rounded-xl border border-line bg-surface-subtle px-3.5 text-sm text-ink placeholder:text-muted focus:border-primary focus:bg-surface dark:border-line-dark dark:bg-surface-subtle-dark dark:text-ink-dark dark:placeholder:text-muted-dark dark:focus:border-primary-dark dark:focus:bg-bg-dark"
                />
                <button
                  type="submit"
                  disabled={busy || !input.trim()}
                  aria-label="Send message"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-white hover:bg-primary-hover disabled:opacity-50 dark:bg-primary-dark dark:text-on-primary-dark"
                >
                  <span className="material-symbols-outlined text-[20px]">send</span>
                </button>
              </div>
            </form>
          </aside>
        </div>
      )}
    </>
  );
}
