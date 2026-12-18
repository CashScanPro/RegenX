// Minimal Anthropic (Claude) client using fetch — no extra dependency.
// Required env var on Vercel: ANTHROPIC_API_KEY
// Optional: ANTHROPIC_MODEL (coach) and ANTHROPIC_PLANS_MODEL (programme / menu generation)

const API_URL = 'https://api.anthropic.com/v1/messages';
const API_VERSION = '2023-06-01';

export const COACH_MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
export const PLANS_MODEL = process.env.ANTHROPIC_PLANS_MODEL || process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';

export type ChatMessage = { role: 'user' | 'assistant'; content: string };

export function isClaudeConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

function headers() {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error('ANTHROPIC_API_KEY is not configured');
  return {
    'x-api-key': key,
    'anthropic-version': API_VERSION,
    'content-type': 'application/json',
  };
}

/** Claude conversations must start with a user message and alternate roles. */
function cleanMessages(messages: ChatMessage[]): ChatMessage[] {
  const out: ChatMessage[] = [];
  for (const m of messages) {
    if (!m || typeof m.content !== 'string' || !m.content.trim()) continue;
    if (m.role !== 'user' && m.role !== 'assistant') continue;
    if (out.length === 0 && m.role !== 'user') continue;
    const last = out[out.length - 1];
    if (last && last.role === m.role) {
      last.content += '\n\n' + m.content;
    } else {
      out.push({ role: m.role, content: m.content.slice(0, 8000) });
    }
  }
  return out.slice(-30);
}

/** Single completion, returns the full text. */
export async function claudeText(opts: {
  system: string;
  prompt: string;
  maxTokens?: number;
  model?: string;
}): Promise<string> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      model: opts.model || PLANS_MODEL,
      max_tokens: opts.maxTokens ?? 4000,
      system: opts.system,
      messages: [{ role: 'user', content: opts.prompt }],
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Claude API error ${res.status}: ${body.slice(0, 300)}`);
  }
  const data = await res.json();
  const parts = Array.isArray(data?.content) ? data.content : [];
  return parts.filter((p: { type: string }) => p.type === 'text').map((p: { text: string }) => p.text).join('');
}

/** Completion parsed as JSON (the prompt must ask for a single JSON object). */
export async function claudeJSON<T>(opts: {
  system: string;
  prompt: string;
  maxTokens?: number;
  model?: string;
}): Promise<T> {
  const text = await claudeText(opts);
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end <= start) throw new Error('Claude did not return JSON');
  return JSON.parse(text.slice(start, end + 1)) as T;
}

/** Streaming chat: returns a ReadableStream of plain UTF-8 text chunks. */
export async function claudeStream(opts: {
  system: string;
  messages: ChatMessage[];
  maxTokens?: number;
  model?: string;
}): Promise<ReadableStream<Uint8Array>> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      model: opts.model || COACH_MODEL,
      max_tokens: opts.maxTokens ?? 1500,
      system: opts.system,
      messages: cleanMessages(opts.messages),
      stream: true,
    }),
  });
  if (!res.ok || !res.body) {
    const body = await res.text().catch(() => '');
    throw new Error(`Claude API error ${res.status}: ${body.slice(0, 300)}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = '';

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { done, value } = await reader.read();
        if (done) {
          controller.close();
          return;
        }
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (!payload) continue;
          try {
            const evt = JSON.parse(payload);
            if (evt.type === 'content_block_delta' && evt.delta?.type === 'text_delta' && evt.delta.text) {
              controller.enqueue(encoder.encode(evt.delta.text));
            }
          } catch {
            // ignore keep-alive / partial lines
          }
        }
      } catch (e) {
        controller.error(e);
      }
    },
    cancel() {
      reader.cancel().catch(() => undefined);
    },
  });
}
