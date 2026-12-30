import { createRouter, createWebHashHistory, type RouteRecordRaw } from "vue-router";
import Home from "../views/Home.vue";
import Goals from "../views/Goals.vue";
import Levels from "../views/Levels.vue";
import WordCard from "../views/WordCard.vue";
import Quiz from "../views/Quiz.vue";
import Scores from "../views/Scores.vue";

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    redirect: "/home",
  },
  {
    path: "/home",
    name: "Home",
    component: Home,
  },
  {
    path: "/goals",
    name: "Goals",
    component: Goals,
  },
  {
    path: "/levels",
    name: "Levels",
    component: Levels,
  },
  {
    path: "/cards/:level",
    name: "WordCard",
    component: WordCard,
    props: true,
  },
  {
    path: "/quiz/:level",
    name: "Quiz",
    component: Quiz,
  },
  {
    path: "/scores",
    name: "Scores",
    component: Scores,
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export default router;
