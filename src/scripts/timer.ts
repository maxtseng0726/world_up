import { ref } from "vue";
import { userStore } from "./store";

export function useTimer() {
    const isRunning = ref(false);

    let timerInterval: number | null = null;

    const tick = () => {
        // 切換到背景時不計算時間
        if (document.hidden) return;

        userStore.addStudySeconds(1);
    };

    const startTimer = () => {
        if (isRunning.value) return;

        isRunning.value = true;

        timerInterval = window.setInterval(tick, 1000);
    };

    const stopTimer = () => {
        if (timerInterval !== null) {
            window.clearInterval(timerInterval);
            timerInterval = null;
        }
        isRunning.value = false;
        userStore.save();
    };

    return {
        isRunning,
        startTimer,
        stopTimer,
    };
}