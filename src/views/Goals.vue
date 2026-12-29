<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { userStore } from "../scripts/store";

const router = useRouter();

const selectedMinutes = ref(userStore.dailyGoal);

function saveGoalAndNavigate() {
  userStore.setGoal(selectedMinutes.value);
  router.push("/home");
}
</script>

<template>
  <main class="page">
    <button class="back" @click="router.push('/home')">
      ← 回首頁
    </button>

    <div class="brand">World Up!</div>

    <h1>Nice to meet you!</h1>
    <p class="sub">設定你的每日英文學習目標。</p>

    <section class="panel">
      <h2>Daily Learning Goal</h2>

      <div class="goal">
        <button
            class="step"
            @click="selectedMinutes = Math.max(5, selectedMinutes - 5)"
        >
          −
        </button>

        <strong>{{ selectedMinutes }} 分鐘</strong>

        <button
            class="step"
            @click="selectedMinutes = Math.min(180, selectedMinutes + 5)"
        >
          +
        </button>
      </div>

      <div class="chips">
        <button
            v-for="n in [15, 30, 45, 60, 90]"
            :key="n"
            class="chip"
            :class="{ active: selectedMinutes === n }"
            @click="selectedMinutes = n"
        >
          {{ n }} 分鐘
        </button>
      </div>

      <button class="confirm" @click="saveGoalAndNavigate">
        Confirm
      </button>
    </section>
  </main>
</template>

<style scoped>
.page {
  max-width: 520px;
  min-height: 100vh;
  margin: auto;
  padding: 24px 16px 100px;
}

.brand {
  color: var(--accent);
  font-family: "DM Serif Display", serif;
  font-size: 38px;
  margin: 20px 0;
}

h1 {
  font-family: "DM Serif Display", serif;
  font-weight: 400;
  font-size: 30px;
}

.sub, .back {
  color: var(--muted);
}

.back {
  background: none;
  border: 0;
  cursor: pointer;
  font-size: 15px;
}

.panel {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 18px;
  padding: 24px;
  margin-top: 30px;
}

.goal {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 24px 0;
  font-size: 22px;
}

.step {
  width: 44px;
  height: 44px;
  border: 1px solid var(--line);
  background: var(--bg);
  border-radius: 12px;
  font-size: 22px;
}

.chips {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.chip {
  padding: 8px 12px;
  background: var(--bg);
  border: 1px solid var(--line);
  border-radius: 20px;
}

.chip.active {
  background: var(--accent);
  color: var(--accent-ink);
}

.confirm {
  width: 100%;
  padding: 15px;
  border: 0;
  border-radius: 12px;
  background: var(--accent);
  color: white;
  font-size: 17px;
  margin-top: 30px;
  cursor: pointer;
}
</style>
