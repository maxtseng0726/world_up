<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { getWordRepo } from "../word";
import { userStore } from "../scripts/store";
import type { WordItem } from "../types/word";

const router = useRouter();

const words = ref<WordItem[]>([]);
const loading = ref(true);
const errorMsg = ref("");

const levels = [1, 2, 3, 4, 5, 6];

const colors = [
  "#3BA776",
  "#4C9BD6",
  "#6B7BE8",
  "#B06BD6",
  "#E0884A",
  "#D65A6E",
];

function getLevelWords(level: number) {
  return words.value.filter(w => w.level === level);
}

function getKnownCount(level: number) {
  return getLevelWords(level).filter(
      w => userStore.isKnown(w.word)
  ).length;
}

function goToWordCard(level: number) {
  router.push({
    name: "WordCard",
    params: { level: String(level) },
  });
}

onMounted(async () => {
  try {
    words.value = await getWordRepo().getWords();
  } catch (error) {
    errorMsg.value =
        error instanceof Error ? error.message : String(error);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <main class="page">
    <button class="back" @click="router.push('/home')">
      ← 回首頁
    </button>

    <h1>選擇等級</h1>
    <p class="sub">選擇適合你的英文單字程度。</p>

    <p v-if="loading">載入單字中...</p>
    <p v-else-if="errorMsg" class="error">{{ errorMsg }}</p>

    <div v-else class="levels">
      <button
          v-for="(level, index) in levels"
          :key="level"
          class="level-card"
          :style="{ '--level-color': colors[index] }"
          @click="goToWordCard(level)"
      >
        <b>Level {{ level }}</b>

        <span>
          已記得 {{ getKnownCount(level) }} /
          {{ getLevelWords(level).length }}
        </span>

        <div class="meter">
          <i
              :style="{
              width: `${
                getLevelWords(level).length
                  ? getKnownCount(level) / getLevelWords(level).length * 100
                  : 0
              }%`
            }"
          ></i>
        </div>
      </button>
    </div>
  </main>
</template>

<style scoped>
.page {
  max-width: 520px;
  min-height: 100vh;
  margin: auto;
  padding: 24px 16px 100px;
}

.back {
  border: 0;
  background: none;
  color: var(--muted);
  font-size: 15px;
  cursor: pointer;
}

h1 {
  font-family: "DM Serif Display", serif;
  font-weight: 400;
  font-size: 30px;
}

.sub {
  color: var(--muted);
  font-size: 14px;
  margin-bottom: 24px;
}

.levels {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.level-card {
  text-align: left;
  background: var(--surface);
  border: 1px solid var(--line);
  border-top: 4px solid var(--level-color);
  border-radius: 16px;
  padding: 18px 14px;
  cursor: pointer;
}

.level-card b {
  display: block;
  font-family: "DM Serif Display", serif;
  font-size: 25px;
  font-weight: 400;
  margin-bottom: 8px;
}

.level-card span {
  color: var(--muted);
  font-size: 13px;
}

.meter {
  height: 5px;
  background: var(--line);
  border-radius: 5px;
  margin-top: 12px;
  overflow: hidden;
}

.meter i {
  display: block;
  height: 100%;
  background: var(--ok);
}

.error {
  color: var(--bad);
}
</style>
