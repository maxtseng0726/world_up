<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from "vue-router";
import { getWordRepo } from '../word';
import type { WordItem } from '../types/word';

const router = useRouter();
const goToLevels = () => {
  router.push("/levels");
};

const wordProps = defineProps<{
  level?: string | number;
}>();
const allWords = ref<WordItem[]>([]);
const currentIndex = ref(0);
const flipped = ref(false);
const loading = ref(true);
const errorMsg = ref('');
const route = useRoute();

const selectedLevel = computed<number|null>(()=>{
  const raw = wordProps.level ?? route.params.level;
  if (raw === undefined || raw === null || raw === "") return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
});
const words = computed<WordItem[]>(() => {
  if (selectedLevel.value === null) return allWords.value;
  return allWords.value.filter((item) => item.level === selectedLevel.value);
});
const currentWord = computed<WordItem | null>(() => {
  return words.value[currentIndex.value] ?? null;
});

function flipCard() {
  if (!currentWord.value) return;
  flipped.value = !flipped.value;
}

function speakWord() {
  if (!currentWord.value) return;

  if (!('speechSynthesis' in window)) {
    errorMsg.value = '目前瀏覽器不支援語音播放。';
    return;
  }

  const speech = new SpeechSynthesisUtterance(
      currentWord.value.word
  );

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

watch(selectedLevel, () => {
  currentIndex.value = 0;
  flipped.value = false;
});

onMounted(async () => {
  const repo = getWordRepo();
  loading.value = true;
  errorMsg.value = "";
  try {
    allWords.value = await repo.resetSeedWords();
    currentIndex.value = 0;
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : String(err);
  } finally {
    loading.value = false;
  }
});
onUnmounted(() => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
});
</script>

<template>
  <main>
    <div class="nav-bar-top">
      <button type="button" @click="goToLevels" class="back-btn">← Back</button>
    </div>
    <!-- 載入中 -->
    <p v-if="loading" class="status-message">
      載入單字中...
    </p>

    <!-- 載入失敗 -->
    <p v-else-if="errorMsg" class="status-message error">
      讀取失敗：{{ errorMsg }}
    </p>

    <!-- 載入完成 -->
    <template v-else>

      <!-- 有單字資料 -->
      <template v-if="currentWord">

        <div class="card" @click="flipCard">

          <!-- Level 標籤 -->
          <span class="level-tag">
            Lv. {{ currentWord.level }}
          </span>

          <!-- 英文單字 -->
          <h1 class="word" v-show="!flipped">
            {{ currentWord.word }}
          </h1>

          <!-- 音標 -->
          <p
              class="phonetic"
              v-show="!flipped && currentWord.phonetic"
          >
            {{ currentWord.phonetic }}
          </p>

          <!-- 中文意思 -->
          <p class="meaning" v-show="flipped">
            <span v-if="currentWord.pos">
              {{ currentWord.pos }}
            </span>

            {{ currentWord.meaning }}
          </p>

          <!-- 語音按鈕 -->
          <button
              type="button"
              class="sound-btn"
              @click.stop="speakWord"
              aria-label="播放英文發音"
          >
            🔊
          </button>

        </div>

        <!-- 上一張、下一張 -->
        <div class="controls">

          <button
              type="button"
              class="nav-btn"
              @click="prevCard"
          >
            上一張
          </button>

          <span class="counter">
            {{ currentIndex + 1 }} / {{ words.length }}
          </span>

          <button
              type="button"
              class="nav-btn"
              @click="nextCard"
          >
            下一張
          </button>

        </div>

        <!-- 操作提示 -->
        <p class="hint">
          點擊卡片查看中文意思
        </p>

      </template>

      <!-- 沒有單字資料 -->
      <div v-else class="empty-state">
        <h2>目前沒有單字資料</h2>

        <p>
          目前 Level {{ selectedLevel ?? '全部' }}
          沒有單字資料。
        </p>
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