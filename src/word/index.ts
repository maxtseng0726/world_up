import { isTauriEnv } from '../scripts/runtime';
import type { WordRepository } from '../types/word';
import { TauriWordRepo } from './tauriWord';
import { BrowserWordRepo } from './browserWord';

let repo: WordRepository | null = null;

export function getWordRepo(): WordRepository {
    if (!repo) {
        repo = isTauriEnv() ? new TauriWordRepo() : new BrowserWordRepo();
    }
    return repo;
}