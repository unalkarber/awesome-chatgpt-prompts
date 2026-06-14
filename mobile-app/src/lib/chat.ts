import type { ChatMessage } from '@/types';

const AI_ENDPOINT = process.env.EXPO_PUBLIC_AI_API_URL;
const REQUEST_TIMEOUT_MS = 20000;

export type ChatReplyResult = { data: string; error?: undefined } | { data?: undefined; error: string };

const FALLBACK_REPLIES = [
  'Bu konuda elimden geleni yapayım: Bana gitmek istediğin şehri ve kaç gün kalacağını söylersen, "AI Plan Sihirbazı" ile detaylı bir gezi planı çıkarabilirim.',
  'Gezi planlarken hava durumu, bütçe ve ilgi alanların önemli. "Keşfet" sekmesinden yeni bir plan oluşturmayı deneyebilirsin.',
  'Daha iyi yardımcı olabilmem için bir şehir ismi veya tarih aralığı paylaşabilir misin?',
];

function localFallbackReply(history: ChatMessage[]): string {
  const lastUserMessage = [...history].reverse().find((message) => message.role === 'user');
  const index = (lastUserMessage?.content.length ?? 0) % FALLBACK_REPLIES.length;
  return FALLBACK_REPLIES[index];
}

/**
 * Returns an assistant reply for the chat screen. Uses the configured AI
 * endpoint when available, otherwise responds with a canned local message
 * so the chat UI is always usable.
 */
export async function getAssistantReply(history: ChatMessage[]): Promise<ChatReplyResult> {
  if (!AI_ENDPOINT) {
    return { data: localFallbackReply(history) };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(AI_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: history }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return { data: localFallbackReply(history) };
    }

    const json = await response.json();
    const reply = typeof json?.reply === 'string' ? json.reply : null;
    return { data: reply ?? localFallbackReply(history) };
  } catch {
    return { data: localFallbackReply(history) };
  } finally {
    clearTimeout(timeout);
  }
}
