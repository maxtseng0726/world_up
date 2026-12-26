export interface WordItem {
    id?: number;
    word: string;
    phonetic?: string | null;
    pos?: string | null;
    meaning: string;
    level: number;
}

export interface WordRepository {
    getWords(): Promise<WordItem[]>;
    addWord(item: WordItem): Promise<WordItem>;
}