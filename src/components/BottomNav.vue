<script setup lang="ts">
import { useRoute, useRouter } from "vue-router";
import bookIcon from "../assets/book.svg";
import homeIcon from "../assets/home.svg";
import trophyIcon from "../assets/trophy.svg";

const router = useRouter();
const route = useRoute();

const tabs = [
  { path: "/home", icon: homeIcon , label: "首頁" },
  { path: "/levels", icon: bookIcon, label: "學習" },
  { path: "/scores", icon: trophyIcon, label: "成績" },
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
        <img
            class="nav-icon"
            :src="tab.icon"
        ></img>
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

.nav-icon {
  width: 20px;
  height: 20px;
  object-fit: contain;
  filter: brightness(0) invert(1); /* Turns any color into pure white */
  opacity: 0.6; /* Dimmed when inactive */
}

button.active .nav-icon {
  opacity: 1; /* Bright white when active */
}
</style>
