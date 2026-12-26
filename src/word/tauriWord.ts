import { invoke } from '@tauri-apps/api/core';
import type { WordItem, WordRepository } from '../types/word';

export class TauriWordRepo implements WordRepository {
    async getWords(): Promise<WordItem[]> {
        const { invoke } = await import('@tauri-apps/api/core');
        return await invoke<WordItem[]>('get_words');
    }
    async resetSeedWords(): Promise<WordItem[]> {
        return invoke<WordItem[]>('reset_seed_words');
    }
}