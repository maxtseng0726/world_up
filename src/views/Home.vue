<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { userStore } from "../scripts/store";

const router = useRouter();
const progress = computed(() => userStore.getProgress());
const minutes = computed(() => Math.floor(userStore.todaySeconds / 60));
const seconds = computed(() => userStore.todaySeconds % 60);
function changeGoal(amount: number) {
  userStore.setGoal(userStore.dailyGoal + amount);
}
function goToLevels() {
  router.push("/levels");
}
function goToGoals() {
  router.push("/goals");
}
</script>

<template>
  <main class="page">
    <div class="brand">World Up!</div>

    <h1>今天讀了嗎？</h1>

    <p class="sub">
      設定每日目標，一天一點點。
      <span v-if="userStore.getStreak() > 0" class="streak">
        連續 {{ userStore.getStreak() }} 天
      </span>
    </p>

    <section class="panel">
      <h2>今日進度</h2>

      <div class="big">
        {{ minutes }}
        <small>/ {{ userStore.dailyGoal }} 分鐘</small>
      </div>

      <div class="meter" :class="{ done: progress >= 100 }">
        <i :style="{ width: `${progress}%` }"></i>
      </div>

      <p class="hint">
        {{
          progress >= 100
              ? "今日目標達成，太棒了！"
              : `還差 ${userStore.getRemainingMinutes()} 分鐘達成目標`
        }}
      </p>

      <p class="time">
        今日已讀 {{ String(minutes).padStart(2, "0") }}:
        {{ String(seconds).padStart(2, "0") }}
      </p>
    </section>

    <section class="panel">
      <div class="heading">
        <h2>每日讀書目標</h2>
        <button class="edit" @click="goToGoals">
          編輯
        </button>
      </div>

      <div class="goal">
        <button class="step" @click="changeGoal(-5)">−</button>

        <div class="goal-value">
          {{ userStore.dailyGoal }} 分鐘
        </div>

        <button class="step" @click="changeGoal(5)">+</button>
      </div>

      <div class="chips">
        <button
            v-for="n in [15, 30, 45, 60, 90]"
            :key="n"
            class="chip"
            :class="{ active: userStore.dailyGoal === n }"
            @click="userStore.setGoal(n)"
        >
          {{ n }} 分
        </button>
      </div>
    </section>

    <button class="start" @click="goToLevels">
      Start Learning !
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

.brand {
  color: var(--accent);
  font-family: "DM Serif Display", serif;
  font-size: 38px;
  margin: 8px 0 14px;
}

h1 {
  font-family: "DM Serif Display", serif;
  font-size: 30px;
  font-weight: 400;
  margin: 8px 0 2px;
}

.sub {
  color: var(--muted);
  font-size: 14px;
  margin: 0 0 20px;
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
  margin: 0 0 4px;
}

.big {
  font-family: "DM Serif Display", serif;
  font-size: 48px;
  line-height: 1.2;
}

.big small {
  font-family: inherit;
  font-size: 16px;
  color: var(--muted);
}

.meter {
  height: 14px;
  background: var(--line);
  border-radius: 8px;
  overflow: hidden;
  margin: 12px 0 8px;
}

.meter i {
  display: block;
  height: 100%;
  background: var(--accent);
  transition: width .3s;
}

.meter.done i {
  background: var(--ok);
}

.hint, .time {
  color: var(--muted);
  font-size: 14px;
}

.time {
  margin-bottom: 0;
}

.streak {
  color: var(--ok);
  background: var(--okbg);
  border-radius: 20px;
  padding: 3px 10px;
  margin-left: 5px;
}

.heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.edit {
  background: none;
  border: 0;
  color: var(--accent);
  cursor: pointer;
}

.goal {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin: 14px 0;
}

.step {
  width: 44px;
  height: 44px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--bg);
  font-size: 22px;
  cursor: pointer;
}

.goal-value {
  font-size: 22px;
  font-weight: bold;
}

.chips {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.chip {
  background: var(--bg);
  border: 1px solid var(--line);
  border-radius: 20px;
  padding: 6px 14px;
  cursor: pointer;
}

.chip.active {
  background: var(--accent);
  color: var(--accent-ink);
}

.start {
  width: 100%;
  background: var(--accent);
  color: var(--accent-ink);
  border: 0;
  border-radius: 16px;
  padding: 18px;
  font-size: 20px;
  font-weight: bold;
  cursor: pointer;
}
</style>