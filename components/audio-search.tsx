'use client';

import { useState } from 'react';
import { Headphones, Loader2, Plus } from 'lucide-react';
import { toast } from 'sonner';

interface Found {
  title: string;
  collection: string;
  source: string;
  url: string;
  license: string;
}

// Поиск аудио в Internet Archive напрямую из клиента (CORS разрешён).
export default function AudioSearch({
  title,
  editable,
  onSelect,
}: {
  title: string;
  editable: boolean;
  onSelect: (url: string) => void;
}) {
  const [items, setItems] = useState<Found[]>([]);
  const [busy, setBusy] = useState(false);

  async function run() {
    const q = title.trim();
    if (!q) return;
    setBusy(true);
    try {
      const words = q.replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/).slice(0, 12).join(' ');
      const search = new URL('https://archive.org/advancedsearch.php');
      search.search = new URLSearchParams({
        q: `mediatype:audio AND (${words})`,
        'fl[]': 'identifier,title',
        rows: '5',
        output: 'json',
      }).toString();
      const r = await fetch(search.toString(), { signal: AbortSignal.timeout(15000) });
      if (!r.ok) throw new Error('Каталог Internet Archive недоступен');
      const d = await r.json();
      const docs: { identifier: string; title?: string }[] = d.response?.docs || [];
      const results: Found[] = [];
      for (const doc of docs.slice(0, 3)) {
        const id = encodeURIComponent(doc.identifier);
        try {
          const m = await fetch(`https://archive.org/metadata/${id}`, { signal: AbortSignal.timeout(12000) }).then((x) => x.json());
          const files = (m.files || []).filter((f: { name?: string }) => typeof f.name === 'string' && /\.mp3$/i.test(f.name)).slice(0, 3);
          for (const f of files) {
            results.push({
              title: f.title || f.name,
              collection: doc.title || doc.identifier,
              source: `https://archive.org/details/${id}`,
              url: `https://archive.org/download/${id}/${f.name.split('/').map(encodeURIComponent).join('/')}`,
              license: m.metadata?.licenseurl || 'Лицензия не указана — проверьте разрешение автора',
            });
          }
        } catch {
          // пропускаем неудачные метаданные
        }
      }
      setItems(results);
      if (!results.length) toast('Записи не найдены');
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <button className="btn-quiet" onClick={run} disabled={busy}>
        {busy ? <Loader2 className="inline animate-spin" size={16} /> : <Headphones className="inline" size={16} />}
        <span className="ml-2">Найти аудио в Internet Archive</span>
      </button>
      {items.length > 0 && (
        <div className="space-y-2">
          {items.map((f, i) => (
            <div key={i} className="flex items-center justify-between gap-3 rounded-lg border border-white/10 p-3 text-sm">
              <div className="min-w-0">
                <p className="truncate font-medium">{f.title}</p>
                <p className="truncate text-xs opacity-60">{f.collection} · {f.license}</p>
                <audio controls src={f.url} className="mt-2 w-full" />
              </div>
              {editable && (
                <button className="btn-gold shrink-0" onClick={() => onSelect(f.url)} title="Подставить ссылку">
                  <Plus size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
