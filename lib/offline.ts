'use client';

// Локальное хранилище на устройстве (IndexedDB). Сеть не используется.
export async function store(key: string, value?: unknown): Promise<any> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('mantraveda', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('data');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('data', value === undefined ? 'readonly' : 'readwrite');
      const r = value === undefined ? tx.objectStore('data').get(key) : tx.objectStore('data').put(value, key);
      tx.oncomplete = () => { resolve(r.result); db.close(); };
      tx.onerror = () => { reject(tx.error); db.close(); };
    };
  });
}
