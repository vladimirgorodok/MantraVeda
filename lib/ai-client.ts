'use client';

// ИИ-подсказка мантр. Работает напрямую с OpenAI-совместимым API (CORS разрешён),
// без своего сервера. Ключ хранится только на устройстве.

export interface AiSettings {
  baseUrl: string;
  apiKey: string;
  model: string;
}

const STORAGE_KEY = 'mantraveda-ai-settings';

export const DEFAULT_AI: AiSettings = {
  baseUrl: 'https://routerai.ru/api/v1',
  apiKey: '',
  model: 'sber/gigachat-4',
};

export function loadAiSettings(): AiSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AiSettings>;
      return {
        baseUrl: parsed.baseUrl?.trim() || DEFAULT_AI.baseUrl,
        apiKey: parsed.apiKey ?? '',
        model: parsed.model?.trim() || DEFAULT_AI.model,
      };
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_AI };
}

export function saveAiSettings(settings: AiSettings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export interface MantraSuggestion {
  title_ru: string;
  title_sanskrit: string;
  title_translit: string;
  full_text_sanskrit: string;
  full_text_translit: string;
  translation: string;
  origin: string;
  usage_cases: string;
  suggestions: string[];
}

const PROMPT = (query: string, existing: string[]) =>
  `Предложи до трёх общеизвестных мантр по запросу: ${query}. Уже есть, не повторяй: ${JSON.stringify(existing).slice(0, 15000)}. ` +
  `Это предложения ИИ, не проверенные источники. Не выдумывай тексты, переводы, ссылки и атрибуцию: сомнительные поля оставь пустыми. ` +
  `Ответ строго JSON-массив объектов: title_ru,title_sanskrit,title_translit,full_text_sanskrit,full_text_translit,translation,origin,usage_cases,suggestions (массив строк). Без markdown.`;

export async function suggestMantras(
  query: string,
  existing: string[],
  settings: AiSettings,
  signal?: AbortSignal
): Promise<MantraSuggestion[]> {
  if (!settings.apiKey.trim()) throw new Error('no-key');
  const url = settings.baseUrl.replace(/\/$/, '') + '/chat/completions';
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${settings.apiKey}` },
    body: JSON.stringify({
      model: settings.model,
      temperature: 0.2,
      messages: [{ role: 'user', content: PROMPT(query, existing) }],
    }),
    signal,
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`ИИ вернул ${response.status}${detail ? ': ' + detail.slice(0, 200) : ''}`);
  }
  const data = await response.json();
  const content: string = data.choices?.[0]?.message?.content ?? '';
  const cleaned = content.replace(/^```(?:json)?\s*|\s*```$/g, '').trim();
  const parsed = JSON.parse(cleaned);
  if (!Array.isArray(parsed)) throw new Error('Некорректный ответ ИИ');
  return parsed.slice(0, 3).map((item) => ({
    title_ru: String(item.title_ru ?? '').slice(0, 300),
    title_sanskrit: String(item.title_sanskrit ?? '').slice(0, 300),
    title_translit: String(item.title_translit ?? '').slice(0, 300),
    full_text_sanskrit: String(item.full_text_sanskrit ?? '').slice(0, 5000),
    full_text_translit: String(item.full_text_translit ?? '').slice(0, 5000),
    translation: String(item.translation ?? '').slice(0, 5000),
    origin: String(item.origin ?? '').slice(0, 2000),
    usage_cases: String(item.usage_cases ?? '').slice(0, 2000),
    suggestions: Array.isArray(item.suggestions) ? item.suggestions.slice(0, 8).map((s: unknown) => String(s).slice(0, 300)) : [],
  }));
}
