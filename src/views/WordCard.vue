<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getWordRepo } from "../word";
import { userStore } from "../scripts/store";
import { useTimer } from "../scripts/timer";
import type { WordItem } from "../types/word";

const router = useRouter();
const route = useRoute();

const props = defineProps<{
  level?: string | number;
}>();

const allWords = ref<WordItem[]>([]);
const loading = ref(true);
const errorMsg = ref("");
const currentIndex = ref(0);
const flipped = ref(false);
const selectedLetter = ref("");

const { startTimer, stopTimer } = useTimer();

const selectedLevel = computed(() => {
  const raw = props.level ?? route.params.level;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
});

const levelWords = computed(() => {
  if (selectedLevel.value === null) return allWords.value;

  return allWords.value.filter(
      word => word.level === selectedLevel.value
  );
});

const availableLetters = computed(() => {
  return [
    ...new Set(
        levelWords.value.map(w => w.word[0]?.toUpperCase())
    ),
  ].sort();
});

const words = computed(() => {
  if (!selectedLetter.value) return levelWords.value;

  return levelWords.value.filter(
      w => w.word.toUpperCase().startsWith(selectedLetter.value)
  );
});

const currentWord = computed(
    () => words.value[currentIndex.value] ?? null
);

const knownCount = computed(() =>
    levelWords.value.filter(w => userStore.isKnown(w.word)).length
);

const todayTime = computed(() => {
  const s = userStore.todaySeconds;

  return `${Math.floor(s / 60)} 分 ${String(s % 60).padStart(2, "0")} 秒`;
});

function selectLetter(letter: string) {
  selectedLetter.value = letter;
  currentIndex.value = 0;
  flipped.value = false;
}

function flipCard() {
  if (!currentWord.value) return;
  flipped.value = !flipped.value;
}

function speakWord() {
  if (!currentWord.value) return;

  if (!("speechSynthesis" in window)) {
    errorMsg.value = "目前瀏覽器不支援語音播放。";
    return;
  }

  const speech = new SpeechSynthesisUtterance(
      currentWord.value.word
  );

  speech.lang = "en-US";
  speech.rate = 0.85;

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(speech);
}

function nextCard() {
  if (!words.value.length) return;

  flipped.value = false;
  currentIndex.value =
      (currentIndex.value + 1) % words.value.length;
}

function prevCard() {
  if (!words.value.length) return;

  flipped.value = false;
  currentIndex.value =
      (currentIndex.value - 1 + words.value.length) %
      words.value.length;
}

function markKnown(known: boolean) {
  if (!currentWord.value) return;

  userStore.setKnown(currentWord.value.word, known);

  if (currentIndex.value + 1 < words.value.length) {
    nextCard();
  } else {
    flipped.value = false;
  }
}

function startQuiz() {
  if (!words.value.length) return;

  router.push({
    name: "Quiz",
    params: {
      level: String(selectedLevel.value),
    },
    query: selectedLetter.value
        ? { letter: selectedLetter.value }
        : {},
  });
}

watch(selectedLevel, () => {
  currentIndex.value = 0;
  selectedLetter.value = "";
  flipped.value = false;
});

watch(selectedLetter, () => {
  currentIndex.value = 0;
  flipped.value = false;
});

onMounted(async () => {
  try {
    // 只讀取現有資料，不重設資料庫
    allWords.value = await getWordRepo().getWords();
    startTimer();
  } catch (error) {
    errorMsg.value =
        error instanceof Error ? error.message : String(error);
  } finally {
    loading.value = false;
  }
});

onUnmounted(() => {
  stopTimer();

  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
});
</script>

<template>
  <main class="page">
    <button class="back" @click="router.push('/levels')">
      ← 回到等級選擇
    </button>

    <div v-if="loading" class="hint">
      載入單字中...
    </div>

    <div v-else-if="errorMsg" class="error">
      {{ errorMsg }}
    </div>

    <template v-else>
      <section class="panel">
        <div class="heading">
          <h1>Level {{ selectedLevel }}</h1>
          <span class="hint">
            {{ knownCount }} / {{ levelWords.length }} 已記得
          </span>
        </div>

        <div class="meter">
          <i
              :style="{
              width: `${
                levelWords.length
                  ? knownCount / levelWords.length * 100
                  : 0
              }%`
            }"
          ></i>
        </div>

        <div class="hint">
          今日已讀 {{ todayTime }}
        </div>
      </section>

      <section class="panel">
        <h2>依字母挑選</h2>

        <div class="alphabet">
          <button
              class="letter all"
              :class="{ active: !selectedLetter }"
              @click="selectLetter('')"
          >
            全部
          </button>

          <button
              v-for="letter in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'"
              :key="letter"
              class="letter"
              :disabled="!availableLetters.includes(letter)"
              :class="{ active: selectedLetter === letter }"
              @click="selectLetter(letter)"
          >
            {{ letter }}
            <small>
              {{
                levelWords.filter(
                    w => w.word.toUpperCase().startsWith(letter)
                ).length || "·"
              }}
            </small>
          </button>
        </div>
      </section>

      <template v-if="currentWord">
        <div class="card" @click="flipCard">
          <span class="level-tag">
            Level {{ currentWord.level }}
          </span>

          <template v-if="!flipped">
            <div class="word">{{ currentWord.word }}</div>

            <p v-if="currentWord.phonetic" class="phonetic">
              {{ currentWord.phonetic }}
            </p>

            <p class="hint">點一下看中文解釋</p>
          </template>

          <template v-else>
            <div class="meaning">
              {{ currentWord.meaning }}
            </div>

            <p v-if="currentWord.pos" class="phonetic">
              {{ currentWord.pos }}
            </p>
          </template>

          <button
              class="sound"
              aria-label="播放發音"
              @click.stop="speakWord"
          >
            🔊
          </button>
        </div>

        <div class="counter">
          第 {{ currentIndex + 1 }} / {{ words.length }} 張
        </div>

        <div class="controls">
          <button class="btn" @click="prevCard">
            上一張
          </button>

          <button class="btn primary" @click="nextCard">
            下一張
          </button>
        </div>

        <div class="controls">
          <button class="btn bad" @click="markKnown(false)">
            還不熟
          </button>

          <button class="btn ok" @click="markKnown(true)">
            記得了
          </button>
        </div>

        <button class="quiz-btn" @click="startQuiz">
          開始四選一小測驗
        </button>
      </template>

      <div v-else class="panel">
        這個字母目前沒有單字。
      </div>
    </template>
  </main>
</template>

<style scoped>
.page {
  max-width: 520px;
  min-height: 100vh;
  margin: auto;
  padding: 20px 16px 40px;
}

.back {
  border: 0;
  background: none;
  color: var(--muted);
  font-size: 15px;
  cursor: pointer;
  margin-bottom: 14px;
}

.panel {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 18px;
  padding: 18px;
  margin-bottom: 14px;
}

.heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

h1 {
  font-family: "DM Serif Display", serif;
  font-weight: 400;
  font-size: 28px;
  margin: 0;
}

h2 {
  font-size: 15px;
  margin: 0 0 12px;
}

.hint {
  color: var(--muted);
  font-size: 13px;
}

.meter {
  height: 7px;
  background: var(--line);
  border-radius: 5px;
  margin: 12px 0;
  overflow: hidden;
}

.meter i {
  display: block;
  height: 100%;
  background: var(--ok);
}

.alphabet {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;
}

.letter {
  min-width: 0;
  border: 1px solid var(--line);
  background: var(--bg);
  border-radius: 9px;
  padding: 5px 0;
  font-family: "DM Serif Display", serif;
  font-size: 19px;
  cursor: pointer;
}

.letter small {
  display: block;
  font-family: sans-serif;
  font-size: 10px;
  color: var(--muted);
}

.letter:disabled {
  opacity: .25;
  cursor: default;
}

.letter.active {
  background: var(--accent);
  color: var(--accent-ink);
}

.letter.active small {
  color: inherit;
}

.letter.all {
  grid-column: span 2;
  font-family: inherit;
  font-size: 14px;
}

.card {
  position: relative;
  min-height: 260px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 18px;
  padding: 50px 20px 30px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  margin-top: 18px;
  text-align: center;
}

.level-tag {
  position: absolute;
  top: 15px;
  right: 18px;
  color: var(--muted);
  font-size: 13px;
}

.word {
  font-family: "DM Serif Display", serif;
  font-size: 42px;
  overflow-wrap: anywhere;
}

.meaning {
  font-size: 28px;
  font-weight: bold;
}

.phonetic {
  color: var(--muted);
}

.sound {
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 50%;
  background: var(--bg);
  font-size: 22px;
  cursor: pointer;
}

.counter {
  text-align: center;
  color: var(--muted);
  font-size: 14px;
  margin: 12px;
}

.controls {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.btn {
  flex: 1;
  padding: 12px;
  border-radius: 12px;
  background: var(--surface);
  border: 1px solid var(--line);
  cursor: pointer;
}

.primary {
  background: var(--accent);
  color: var(--accent-ink);
}

.ok {
  background: var(--okbg);
  color: var(--ok);
}

.bad {
  background: var(--badbg);
  color: var(--bad);
}

.quiz-btn {
  width: 100%;
  margin-top: 14px;
  padding: 14px;
  border: 0;
  border-radius: 12px;
  background: var(--accent);
  color: var(--accent-ink);
  cursor: pointer;
  font-weight: bold;
}

.error {
  color: var(--bad);
}
</style>
