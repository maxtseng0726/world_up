<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";

import { Analytics } from "@vercel/analytics/vue";
import { SpeedInsights } from "@vercel/speed-insights/vue";

import BottomNav from "./components/BottomNav.vue";

const route = useRoute();

const showBottomNav = computed(() =>
    ["/home", "/levels", "/scores"].includes(route.path)
);
</script>

<template>
  <router-view />

  <BottomNav v-if="showBottomNav" />

  <Analytics />
  <SpeedInsights />
</template>
