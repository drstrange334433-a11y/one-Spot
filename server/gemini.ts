import { GoogleGenAI } from '@google/genai';
import { TOOLS } from '../shared/tools';

let cachedClient: GoogleGenAI | null = null;

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0);
}

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured.');
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedClient;
}

function extractThoughtSummary(interaction: {
  steps?: Array<{ type?: string; summary?: Array<{ type?: string; text?: string }> }>;
}): string | null {
  if (!Array.isArray(interaction.steps)) return null;
  const parts: string[] = [];
  for (const step of interaction.steps) {
    if (step?.type === 'thought' && Array.isArray(step.summary)) {
      const text = step.summary
        .filter((c) => c?.type === 'text' && typeof c.text === 'string')
        .map((c) => c.text!)
        .join('');
      if (text.trim()) parts.push(text.trim());
    }
  }
  return parts.length > 0 ? parts.join('\n\n') : null;
}

export async function runAssistantChat(params: {
  message: string;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
  enabledSlugs: string[];
  highThinking?: boolean;
}): Promise<{
  reply: string;
  toolSlug: string | null;
  thinkingSummary: string | null;
  model: string;
}> {
  const ai = getClient();
  const model = 'gemini-helium';
  const catalog = TOOLS.filter((t) => params.enabledSlugs.includes(t.slug))
    .map((t) => `- ${t.slug}: ${t.name} (${t.category}) — ${t.shortDescription}`)
    .join('\n');

  const historyText = (params.history ?? [])
    .slice(-6)
    .map((h) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.text}`)
    .join('\n');

  const prompt = historyText
    ? `Recent conversation:\n${historyText}\n\nLatest user message: ${params.message}`
    : params.message;

  const interaction = await ai.interactions.create({
    model,
    store: false,
    system_instruction: [
      'You are the concise, helpful tool-finder assistant for OneSpot Tools.',
      'Recommend the single best enabled tool from the catalog below, explain briefly how to use it, and return JSON matching the schema.',
      'If no tool fits, set tool_slug to null and answer concisely.',
      'Enabled tools:',
      catalog,
    ].join('\n'),
    input: prompt,
    generation_config: {
      thinking_level: params.highThinking ? 'high' : 'low',
    },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          reply: { type: 'string', description: 'Short friendly answer pointing the user to the right tool.' },
          tool_slug: {
            type: 'string',
            description: 'Exact slug of the best matching enabled tool, or empty string if none fits.',
          },
        },
        required: ['reply', 'tool_slug'],
      },
    },
  });

  const raw = interaction.output_text?.trim() ?? '';
  let reply = 'I could not determine the best tool. Please browse All Tools to choose one.';
  let rawSlug = '';
  try {
    const parsed = JSON.parse(raw) as { reply?: string; tool_slug?: string | null };
    if (typeof parsed.reply === 'string' && parsed.reply.trim()) {
      reply = parsed.reply.trim();
    }
    if (typeof parsed.tool_slug === 'string') {
      rawSlug = parsed.tool_slug.trim();
    }
  } catch {
    if (raw) reply = raw;
  }

  const validSlug = params.enabledSlugs.includes(rawSlug) ? rawSlug : null;
  const thinkingSummary = extractThoughtSummary(interaction as never);

  return { reply, toolSlug: validSlug, thinkingSummary, model };
}

export async function runAiTextTool(params: {
  action: 'summarize' | 'translate' | 'grammar';
  text: string;
  options?: { length?: string; targetLanguage?: string; tone?: string };
  highThinking?: boolean;
}): Promise<{
  output: string;
  thinkingSummary: string | null;
  model: string;
}> {
  const ai = getClient();
  const model = 'gemini-helium';

  let systemInstruction = '';
  if (params.action === 'summarize') {
    const format = params.options?.length ?? 'bullets';
    const lenRule =
      format === 'short'
        ? 'Write a concise summary in 2 to 3 crisp sentences.'
        : format === 'medium'
          ? 'Write a balanced, well-structured single-paragraph summary.'
          : 'Write a clear summary as concise bullet points (3 to 7 bullets).';
    systemInstruction = `You are a precise summarization assistant. Preserve key facts accurately without inventing details. ${lenRule}`;
  } else if (params.action === 'translate') {
    const lang = params.options?.targetLanguage || 'Spanish';
    systemInstruction = `You are an expert translator. Translate the user's text faithfully and naturally into ${lang}. Preserve formatting and paragraph breaks. Return only the translation.`;
  } else {
    const tone = params.options?.tone || 'neutral';
    systemInstruction = `You are an expert editor. Fix grammar, spelling, punctuation, and clarity with a ${tone} tone while keeping the writer's intent intact. Return the polished text first, followed by a brief "Key edits:" list if meaningful changes were made.`;
  }

  const interaction = await ai.interactions.create({
    model,
    store: false,
    system_instruction: systemInstruction,
    input: params.text,
    generation_config: {
      thinking_level: params.highThinking ? 'high' : 'low',
    },
  });

  const output = interaction.output_text?.trim() ?? '';
  if (!output) {
    throw new Error('The AI service returned an empty response.');
  }

  const thinkingSummary = extractThoughtSummary(interaction as never);
  return { output, thinkingSummary, model };
}

export function formatGeminiError(err: unknown): { status: number; code: string; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY is not configured')) {
    return {
      status: 503,
      code: 'ai_not_configured',
      message: 'AI features are not configured yet. Please check your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403')) {
    return {
      status: 403,
      code: 'api_key_invalid',
      message: 'The configured API key was rejected. Please check it in the Settings > Secrets panel.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      code: 'rate_limited',
      message: 'The AI service quota is temporarily exhausted. Please try again in a moment.',
    };
  }
  return {
    status: 502,
    code: 'ai_upstream_error',
    message: 'Could not reach the AI service right now. Please try again shortly.',
  };
}
