'use client';

import { useEffect, useState } from 'react';
import { Sparkles, Settings2, Plus, Loader2, Check } from 'lucide-react';
import { toast } from 'sonner';
import {
  loadAiSettings,
  saveAiSettings,
  suggestMantras,
  DEFAULT_AI,
  type AiSettings,
  type MantraSuggestion,
} from '@/lib/ai-client';

type Row = Record<string, unknown>;

export default function AISearch({
  existing,
  onSave,
}: {
  existing: string[];
  onSave: (item: Row) => Promise<void> | void;
}) {
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState<MantraSuggestion[]>([]);
  const [shown, setShown] = useState(false);
  const [ai, setAi] = useState<AiSettings>(DEFAULT_AI);
  const [ready, setReady] = useState(false);
  const [savedTitles, setSavedTitles] = useState<string[]>([]);

  useEffect(() => {
    const s = loadAiSettings();
    setAi(s);
    setReady(!!s.apiKey.trim());
  }, []);

  async function run() {
    if (!query.trim()) {
      toast('Опишите, какую мантру ищете');
      return;
    }
    if (!ready) {
      setShown(true);
      toast('Добавьте ключ ИИ, чтобы искать');
      return;
    }
    setBusy(true);
    try {
      const result = await suggestMantras(query, existing, ai);
      setItems(result);
      if (!result.length) toast('ИИ не предложил мантр');
    } catch (e) {
      toast.error((e as Error).message === 'no-key' ? 'Добавьте ключ ИИ' : 'ИИ недоступен: ' + (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function save(item: MantraSuggestion) {
    const row: Row = {
      title_ru: item.title_ru || item.title_translit || item.title_sanskrit || 'Без названия',
      title_sanskrit: item.title_sanskrit,
      title_translit: item.title_translit,
      full_text_sanskrit: item.full_text_sanskrit,
      full_text_translit: item.full_text_translit,
      full_text_ru: item.full_text_translit,
      translation: item.translation,
      origin: item.origin,
      usage_cases: item.usage_cases,
      status: 'Моё',
      categories: [],
      image: '',
      audioSrc: '',
    };
    await onSave(row);
    setSavedTitles((prev) => [...prev, item.title_ru || item.title_translit]);
  }

  return (
    <div className="space-y-6">
      <div className="card space-y-4 p-6">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-[#d0b56e]" />
          <h2 className="font-display text-2xl">ИИ-поиск мантр</h2>
        </div>
        <p className="text-sm opacity-75">
          Опишите тему — ИИ предложит общеизвестные мантры с текстом и переводом. Это подсказки, а не
          проверенные источники: сверяйте перед использованием.
        </p>
        <div className="flex flex-wrap gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && run()}
            placeholder="Например: спокойствие перед сном"
            className="field min-w-56 flex-1"
          />
          <button className="btn-gold" onClick={run} disabled={busy}>
            {busy ? <Loader2 className="inline animate-spin" size={16} /> : <Sparkles className="inline" size={16} />}
            <span className="ml-2">Предложить</span>
          </button>
          <button className="btn-quiet" onClick={() => setShown((v) => !v)} aria-label="Настройки ИИ">
            <Settings2 className="inline" size={16} />
          </button>
        </div>
        {!ready && <p className="text-xs opacity-60">Ключ ИИ не задан — нажмите настройки.</p>}

        {shown && (
          <div className="space-y-3 rounded-xl border border-white/10 p-4">
            <label className="block text-sm">
              <span className="mb-1 block opacity-75">Адрес API</span>
              <input
                value={ai.baseUrl}
                onChange={(e) => setAi((v) => ({ ...v, baseUrl: e.target.value }))}
                placeholder={DEFAULT_AI.baseUrl}
                className="field w-full"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block opacity-75">Модель</span>
              <input
                value={ai.model}
                onChange={(e) => setAi((v) => ({ ...v, model: e.target.value }))}
                placeholder={DEFAULT_AI.model}
                className="field w-full"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block opacity-75">Ключ API</span>
              <input
                type="password"
                value={ai.apiKey}
                onChange={(e) => setAi((v) => ({ ...v, apiKey: e.target.value }))}
                placeholder="sk-…"
                className="field w-full"
              />
            </label>
            <p className="text-xs opacity-60">
              Любой OpenAI-совместимый API. Ключ хранится только на устройстве и уходит лишь на указанный адрес.
            </p>
            <button
              className="btn-gold"
              onClick={() => {
                saveAiSettings(ai);
                setReady(!!ai.apiKey.trim());
                setShown(false);
                toast.success('Настройки ИИ сохранены');
              }}
            >
              Сохранить
            </button>
          </div>
        )}
      </div>

      {items.length > 0 && (
        <div className="space-y-4">
          {items.map((item, i) => {
            const isSaved = savedTitles.includes(item.title_ru || item.title_translit);
            return (
              <article key={i} className="card space-y-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl">{item.title_ru || item.title_translit || 'Без названия'}</h3>
                    {item.title_translit && <p className="text-sm opacity-70">{item.title_translit}</p>}
                    {item.title_sanskrit && <p className="text-lg opacity-90" style={{ fontFamily: 'serif' }}>{item.title_sanskrit}</p>}
                  </div>
                  <button className="btn-gold shrink-0" onClick={() => save(item)} disabled={isSaved}>
                    {isSaved ? <Check size={16} /> : <Plus size={16} />}
                    <span className="ml-1">{isSaved ? 'Сохранено' : 'В каталог'}</span>
                  </button>
                </div>
                {item.full_text_translit && <p className="text-sm opacity-80">{item.full_text_translit}</p>}
                {item.translation && <p className="text-sm opacity-70">Перевод: {item.translation}</p>}
                {item.origin && <p className="text-xs opacity-50">Источник: {item.origin}</p>}
                {item.suggestions?.length > 0 && (
                  <p className="text-xs opacity-50">Проверить: {item.suggestions.join('; ')}</p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
