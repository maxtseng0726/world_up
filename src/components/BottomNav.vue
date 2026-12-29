<script setup lang="ts">
import { useRoute, useRouter } from "vue-router";

const router = useRouter();
const route = useRoute();

const tabs = [
  { path: "/home", icon: "🏠", label: "首頁" },
  { path: "/levels", icon: "📚", label: "學習" },
  { path: "/scores", icon: "🏆", label: "成績" },
];
</script>

<template>
  <nav class="bottom-nav">
    <div class="nav-inner">
      <button
          v-for="tab in tabs"
          :key="tab.path"
          :class="{ active: route.path === tab.path }"
          @click="router.push(tab.path)"
      >
        <span>{{ tab.icon }}</span>
        {{ tab.label }}
      </button>
    </div>
  </nav>
</template>

<style scoped>
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background: var(--surface);
  border-top: 1px solid var(--line);
  padding-bottom: env(safe-area-inset-bottom, 0);
}

.nav-inner {
  display: flex;
  max-width: 520px;
  margin: auto;
}

button {
  flex: 1;
  border: 0;
  background: none;
  color: var(--muted);
  padding: 10px 4px 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  cursor: pointer;
  font-size: 13px;
}

button span {
  font-size: 20px;
}

button.active {
  color: var(--accent);
  font-weight: bold;
}
</style>
