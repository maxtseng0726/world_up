<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getWordRepo } from "../word";
import { userStore } from "../scripts/store";
import { useTimer } from "../scripts/timer";
import type { WordItem } from "../types/word";

interface Question {
  word: WordItem;
  options: string[];
}

const route = useRoute();
const router = useRouter();

const questions = ref<Question[]>([]);
const index = ref(0);
const score = ref(0);
const selected = ref<string | null>(null);
const finished = ref(false);
const loading = ref(true);
const errorMsg = ref("");

const level = Number(route.params.level);
const letter = String(route.query.letter || "");

const { startTimer, stopTimer } = useTimer();

function shuffle<T>(items: T[]): T[] {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

const currentQuestion = computed(
    () => questions.value[index.value] ?? null
);

const isCorrect = computed(() =>
    selected.value === currentQuestion.value?.word.meaning
);

const isLastQuestion = computed(
    () => index.value === questions.value.length - 1
);

function answer(option: string) {
  if (selected.value !== null || !currentQuestion.value) return;

  selected.value = option;

  const correct = option === currentQuestion.value.word.meaning;

  if (correct) {
    score.value++;
  }

  userStore.setKnown(
      currentQuestion.value.word.word,
      correct
  );
}

function nextQuestion() {
  if (isLastQuestion.value) {
    userStore.setBest(
        level,
        score.value,
        questions.value.length
    );

    finished.value = true;
    stopTimer();
    return;
  }

  index.value++;
  selected.value = null;
}

function retry() {
  index.value = 0;
  score.value = 0;
  selected.value = null;
  finished.value = false;

  questions.value = shuffle(questions.value).map(q => ({
    word: q.word,
    options: shuffle(q.options),
  }));

  startTimer();
}

function backToCards() {
  router.push({
    name: "WordCard",
    params: { level: String(level) },
    query: letter ? { letter } : {},
  });
}

onMounted(async () => {
  try {
    const allWords = await getWordRepo().getWords();

    let selectedWords = allWords.filter(
        w => w.level === level
    );

    if (letter) {
      selectedWords = selectedWords.filter(
          w => w.word.toUpperCase().startsWith(letter.toUpperCase())
      );
    }

    const meanings = [...new Set(
        allWords.map(w => w.meaning)
    )];

    if (selectedWords.length === 0) {
      throw new Error("這個等級目前沒有可測驗的單字。");
    }

    questions.value = shuffle(selectedWords).map(word => {
      const distractors = shuffle(
          meanings.filter(m => m !== word.meaning)
      ).slice(0, 3);

      return {
        word,
        options: shuffle([
          word.meaning,
          ...distractors,
        ]),
      };
    });

    startTimer();
  } catch (error) {
    errorMsg.value =
        error instanceof Error ? error.message : String(error);
  } finally {
    loading.value = false;
  }
});

onUnmounted(stopTimer);
</script>

<template>
  <main class="page">
    <button class="back" @click="backToCards">
      ← 返回單字卡
    </button>

    <p v-if="loading">載入測驗中...</p>
    <p v-else-if="errorMsg" class="error">{{ errorMsg }}</p>

    <template v-else-if="finished">
      <section class="panel result">
        <div class="big">
          {{ score }} / {{ questions.length }}
        </div>

        <h2>
          {{ score === questions.length ? "全對！太棒了！" : "測驗完成！" }}
        </h2>

        <p class="hint">
          {{
            score === questions.length
                ? "你已經完全掌握這次的單字。"
                : "答錯的單字已標記為還不熟，繼續加油！"
          }}
        </p>

        <div class="row">
          <button class="btn primary" @click="retry">
            再測一次
          </button>

          <button class="btn" @click="backToCards">
            翻卡片
          </button>
        </div>
      </section>
    </template>

    <template v-else-if="currentQuestion">
      <div class="bar">
        <span>Level {{ level }} 測驗</span>
        <span>
          {{ index + 1 }} / {{ questions.length }}
        </span>
      </div>

      <div class="meter">
        <i
            :style="{
            width: `${(index + 1) / questions.length * 100}%`
          }"
        ></i>
      </div>

      <section class="card">
        <div class="word">
          {{ currentQuestion.word.word }}
        </div>

        <p class="hint">
          請選擇正確的中文意思
        </p>
      </section>

      <div class="options">
        <button
            v-for="(option, i) in currentQuestion.options"
            :key="`${index}-${i}`"
            class="option"
            :class="{
            right: selected !== null &&
              option === currentQuestion.word.meaning,
            wrong: selected === option &&
              option !== currentQuestion.word.meaning
          }"
            :disabled="selected !== null"
            @click="answer(option)"
        >
          {{ option }}
        </button>
      </div>

      <div v-if="selected !== null" class="feedback">
        <p :class="isCorrect ? 'correct' : 'incorrect'">
          {{ isCorrect ? "答對了！" : "答錯了！" }}
        </p>

        <button class="btn primary" @click="nextQuestion">
          {{ isLastQuestion ? "查看結果" : "下一題" }}
        </button>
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
  cursor: pointer;
  margin-bottom: 16px;
}

.bar {
  display: flex;
  justify-content: space-between;
  color: var(--muted);
  font-size: 14px;
}

.meter {
  height: 6px;
  background: var(--line);
  border-radius: 5px;
  margin: 8px 0 20px;
  overflow: hidden;
}

.meter i {
  display: block;
  height: 100%;
  background: var(--accent);
}

.card, .panel {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 18px;
  padding: 30px 20px;
  text-align: center;
}

.word {
  font-family: "DM Serif Display", serif;
  font-size: 42px;
  overflow-wrap: anywhere;
}

.hint {
  color: var(--muted);
  font-size: 14px;
}

.options {
  display: grid;
  gap: 10px;
  margin-top: 16px;
}

.option {
  padding: 15px;
  text-align: left;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  cursor: pointer;
  font-size: 16px;
}

.option.right {
  background: var(--okbg);
  color: var(--ok);
  border-color: var(--ok);
}

.option.wrong {
  background: var(--badbg);
  color: var(--bad);
  border-color: var(--bad);
}

.feedback {
  margin-top: 16px;
  text-align: center;
}

.correct {
  color: var(--ok);
  font-weight: bold;
}

.incorrect {
  color: var(--bad);
  font-weight: bold;
}

.btn {
  padding: 12px 18px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  cursor: pointer;
}

.primary {
  background: var(--accent);
  color: var(--accent-ink);
}

.result .big {
  font-family: "DM Serif Display", serif;
  font-size: 55px;
}

.row {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 24px;
}

.error {
  color: var(--bad);
}
</style>
