    import seedWordsData from './seedWords.json'
    import type { WordItem, WordRepository } from '../types/word';

    const DB_NAME = 'vocab_web_store';
    const STORE_NAME = 'words';

    const SEED_WORDS: WordItem[] = (seedWordsData as WordItem[]).map(
        ({ id: _id, ...rest }) => rest
    );

    function openWordDb(): Promise<IDBDatabase> {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open(DB_NAME, 1);
            req.onupgradeneeded = () => {
                const db = req.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
                }
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async function writeSeedWords(db: IDBDatabase, words: WordItem[]): Promise<void> {
        return new Promise((resolve, reject) => {
            const tx = db.transaction('words', 'readwrite');
            const store = tx.objectStore('words');

            store.clear();
            for (const item of words) {
                const { id: _id, ...rest } = item;
                store.add(rest);
            }

            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error ?? new Error('Failed to reset IndexedDB seed words'));
        });
    }
    export class BrowserWordRepo implements WordRepository {
        async getWords(): Promise<WordItem[]> {
            const db = await openWordDb();
            return new Promise((resolve, reject) => {
                const tx = db.transaction(STORE_NAME, 'readwrite');
                const store = tx.objectStore(STORE_NAME);
                const countReq = store.count();

                countReq.onsuccess = () => {
                    if (countReq.result === 0) {
                        for (const w of SEED_WORDS) {
                            store.add(w);
                        }
                    }
                    const getAllReq = store.getAll();
                    getAllReq.onsuccess = () => resolve(getAllReq.result as WordItem[]);
                    getAllReq.onerror = () => reject(getAllReq.error);
                };
                countReq.onerror = () => reject(countReq.error);
            });
        }
        async resetSeedWords(): Promise<WordItem[]> {
            const db = await openWordDb();
            await writeSeedWords(db, SEED_WORDS);
            return this.getWords();
        }
    }