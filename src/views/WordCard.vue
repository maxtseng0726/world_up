<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { getWordRepo } from '../word';
import type { WordItem } from '../types/word';

const words = ref<WordItem[]>([]);
const currentIndex = ref(0);
const flipped = ref(false);
const loading = ref(true);
const errorMsg = ref('');

const currentWord = computed<WordItem | null>(() => {
  return words.value[currentIndex.value] ?? null;
});

function flipCard() {
  flipped.value = !flipped.value;
}

function speakWord() {
  if (!currentWord.value) return;
  const speech = new SpeechSynthesisUtterance(currentWord.value.word);
   speech.lang = 'en-US';
  speech.rate = 0.85;

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(speech);
}

function nextCard() {
  if (words.value.length === 0) return;
  flipped.value = false;
  currentIndex.value = (currentIndex.value + 1) % words.value.length;
}

function prevCard() {
  if (words.value.length === 0) return;
  flipped.value = false;
  currentIndex.value =
      (currentIndex.value - 1 + words.value.length) % words.value.length;
}

onMounted(async () => {
  const repo = getWordRepo();
  loading.value = true;
  errorMsg.value = '';
  try {
    words.value = await repo.resetSeedWords();
    currentIndex.value = 0;
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : String(err);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <main>
    <p v-if="loading">載入單字中...</p>
    <p v-else-if="errorMsg">讀取失敗：{{ errorMsg }}</p>
    <template v-else-if="currentWord">
      <div class="card" @click="flipCard()">
        <span class="level-tag">Lv. {{ currentWord.level }}</span>
        <h1 class="word" v-show="!flipped">{{ currentWord.word }}</h1>
        <p class="phonetic" v-show="!flipped && currentWord.phonetic">
          {{ currentWord.phonetic }}
        </p>
        <p class="meaning" v-show="flipped">
          <span v-if="currentWord.pos">{{ currentWord.pos }} </span>{{ currentWord.meaning }}
        </p>

        <button type="button" @click.stop="speakWord()">🔊</button>
      </div>

      <div class="controls">
        <button type="button" class="nav-btn" @click="prevCard()">上一張</button>
        <span class="counter">{{ currentIndex + 1 }} / {{ words.length }}</span>
        <button type="button" class="nav-btn" @click="nextCard()">下一張</button>
      </div>
    </template>
  </main>
</template>

<style scoped>
main {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 16px;
  background: #eaf3f5;
  font-family: Arial, sans-serif;
}

.card {
  position: relative;
  width: 300px;
  height: 350px;
  background: white;
  border-radius: 24px;
  box-shadow: 0 10px 30px #0002;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.level-tag {
  position: absolute;
  top: 16px;
  right: 18px;
  font-size: 13px;
  color: #4a6b70;
}

h1 {
  font-size: 42px;
  margin: 0;
}

.phonetic {
  color: #555;
  margin: 0;
}

.meaning {
  font-size: 26px;
  margin: 0 16px;
  text-align: center;
}

button {
  border: none;
  cursor: pointer;
}

.card button {
  margin-top: 12px;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  font-size: 24px;
  background: #d8f3ef;
}

.controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.nav-btn {
  padding: 8px 14px;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 4px 12px #0001;
}

.counter {
  font-size: 14px;
  color: #334;
}
</style>