import type { WordItem, WordRepository } from '../types/word';

export class TauriWordRepo implements WordRepository {
    async getWords(): Promise<WordItem[]> {
        const { invoke } = await import('@tauri-apps/api/core');
        return await invoke<WordItem[]>('get_words');
    }

    async addWord(item: WordItem): Promise<WordItem> {
        const { invoke } = await import('@tauri-apps/api/core');
        return await invoke<WordItem>('add_word', { item });
    }
}