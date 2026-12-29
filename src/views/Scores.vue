<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { getWordRepo } from "../word";
import { userStore } from "../scripts/store";
import type { WordItem } from "../types/word";

const router = useRouter();

const words = ref<WordItem[]>([]);
const loading = ref(true);
const errorMsg = ref("");

const levels = [1, 2, 3, 4, 5, 6];

const minutes = computed(() =>
    Math.floor(userStore.todaySeconds / 60)
);

const seconds = computed(() =>
    userStore.todaySeconds % 60
);

function levelWords(level: number) {
  return words.value.filter(w => w.level === level);
}

function knownCount(level: number) {
  return levelWords(level).filter(
      w => userStore.isKnown(w.word)
  ).length;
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
    <h1>成績</h1>
    <p class="sub">你的學習紀錄與測驗成果。</p>

    <section class="panel">
      <h2>今日學習時間</h2>

      <div class="big">
        {{ minutes }}
        <small>分鐘</small>
      </div>

      <p class="hint">
        {{ String(seconds).padStart(2, "0") }} 秒
        / 目標 {{ userStore.dailyGoal }} 分鐘
      </p>

      <div class="meter">
        <i :style="{ width: `${userStore.getProgress()}%` }"></i>
      </div>
    </section>

    <section class="panel">
      <h2>連續學習</h2>

      <div class="big">
        🔥 {{ userStore.getStreak() }}
        <small>天</small>
      </div>

      <p class="hint">持續每天累積一點點進步！</p>
    </section>

    <section class="panel">
      <h2>各等級學習成績</h2>

      <p v-if="loading" class="hint">載入中...</p>
      <p v-else-if="errorMsg" class="error">{{ errorMsg }}</p>

      <table v-else class="table">
        <thead>
        <tr>
          <th>等級</th>
          <th>已記得</th>
          <th>測驗最佳</th>
        </tr>
        </thead>

        <tbody>
        <tr v-for="level in levels" :key="level">
          <td>Level {{ level }}</td>

          <td>
            {{ knownCount(level) }} /
            {{ levelWords(level).length }}
          </td>

          <td>
            {{
              userStore.getBest(level)
                  ? `${userStore.getBest(level)!.score} / ${userStore.getBest(level)!.total}`
                  : "—"
            }}
          </td>
        </tr>
        </tbody>
      </table>
    </section>

    <button class="start" @click="router.push('/levels')">
      繼續學習
    </button>
  </main>
</template>

<style scoped>
.page {
  max-width: 520px;
  min-height: 100vh;
  margin: auto;
  padding: 24px 16px 100px;
}

h1 {
  font-family: "DM Serif Display", serif;
  font-weight: 400;
  font-size: 30px;
}

.sub, .hint {
  color: var(--muted);
  font-size: 14px;
}

.panel {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 18px;
  padding: 20px;
  margin-bottom: 16px;
}

.panel h2 {
  font-size: 15px;
  margin: 0 0 10px;
}

.big {
  font-family: "DM Serif Display", serif;
  font-size: 42px;
}

.big small {
  font-family: inherit;
  font-size: 16px;
  color: var(--muted);
}

.meter {
  height: 8px;
  background: var(--line);
  border-radius: 5px;
  overflow: hidden;
  margin-top: 12px;
}

.meter i {
  display: block;
  height: 100%;
  background: var(--accent);
}

.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.table th, .table td {
  padding: 12px 4px;
  border-top: 1px solid var(--line);
  text-align: left;
}

.table th {
  color: var(--muted);
  font-weight: 500;
}

.start {
  width: 100%;
  padding: 16px;
  border: 0;
  border-radius: 14px;
  background: var(--accent);
  color: var(--accent-ink);
  font-size: 17px;
  cursor: pointer;
}

.error {
  color: var(--bad);
}
</style>
