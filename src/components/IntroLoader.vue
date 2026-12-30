<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { LABELS_SINCE_1991 } from '../data';

const emit = defineEmits(['finish', 'toast']);

const labelIndex = ref(0);
const currentLabel = ref('Opening the boutique doors...');
const isVisible = ref(true);
const isOpening = ref(false);

let textInterval = null;
let holdTimer = null;
let finishTimer = null;

function openDoors() {
  if (isOpening.value || !isVisible.value) return;
  if (textInterval) clearInterval(textInterval);
  if (holdTimer) clearTimeout(holdTimer);
  if (finishTimer) clearTimeout(finishTimer);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      isOpening.value = true;
    });
  });

  finishTimer = setTimeout(() => {
    isVisible.value = false;
    emit('finish');
  }, 2600);
}

onMounted(() => {
  textInterval = setInterval(() => {
    currentLabel.value = LABELS_SINCE_1991[labelIndex.value % LABELS_SINCE_1991.length];
    labelIndex.value++;
  }, 220);

  // Show the closed double doors clearly for 1s, then slowly slide them open left & right
  holdTimer = setTimeout(() => {
    openDoors();
  }, 1000);
});

onUnmounted(() => {
  if (textInterval) clearInterval(textInterval);
  if (holdTimer) clearTimeout(holdTimer);
  if (finishTimer) clearTimeout(finishTimer);
});
</script>

<template>
  <div
    v-if="isVisible"
    id="intro-loader"
    @click="openDoors"
    class="fixed inset-0 z-[9999] overflow-hidden cursor-pointer select-none"
    :class="isOpening ? 'pointer-events-none' : 'pointer-events-auto'"
  >
    <!-- LEFT DOOR PANEL -->
    <div
      class="door-panel door-left absolute inset-y-0 left-0 w-1/2 bg-[#fffdeb] dark:bg-[#140d1a] border-r-2 border-amber-300/90 dark:border-amber-400/45 shadow-[8px_0_40px_rgba(41,24,48,0.18)] dark:shadow-[8px_0_40px_rgba(0,0,0,0.55)] flex items-center justify-end"
      :class="{ 'is-open': isOpening }"
    >
      <div class="hidden sm:block absolute inset-6 md:inset-10 right-8 md:right-12 border border-[#863d96]/12 dark:border-[#fee33c]/15 rounded-2xl pointer-events-none"></div>
      <div class="mr-3 sm:mr-5 md:mr-7 w-2 sm:w-2.5 h-20 sm:h-24 rounded-full bg-gradient-to-b from-[#fee33c] via-amber-400 to-amber-500 shadow-lg"></div>
    </div>

    <!-- RIGHT DOOR PANEL -->
    <div
      class="door-panel door-right absolute inset-y-0 right-0 w-1/2 bg-[#fffdeb] dark:bg-[#140d1a] border-l-2 border-amber-300/90 dark:border-amber-400/45 shadow-[-8px_0_40px_rgba(41,24,48,0.18)] dark:shadow-[-8px_0_40px_rgba(0,0,0,0.55)] flex items-center justify-start"
      :class="{ 'is-open': isOpening }"
    >
      <div class="hidden sm:block absolute inset-6 md:inset-10 left-8 md:left-12 border border-[#863d96]/12 dark:border-[#fee33c]/15 rounded-2xl pointer-events-none"></div>
      <div class="ml-3 sm:ml-5 md:ml-7 w-2 sm:w-2.5 h-20 sm:h-24 rounded-full bg-gradient-to-b from-[#fee33c] via-amber-400 to-amber-500 shadow-lg"></div>
    </div>

    <!-- CENTER EMBLEM & SEAL (fades gently as the doors start parting) -->
    <div
      class="door-seal absolute inset-0 flex flex-col items-center justify-center px-6 text-center pointer-events-none"
      :class="{ 'is-open': isOpening }"
    >
      <div class="w-24 h-24 md:w-32 md:h-32 rounded-full bg-[#fee33c] flex items-center justify-center shadow-[0_12px_40px_rgba(254,227,60,0.45)] border-4 border-amber-300 overflow-hidden animate-springZoom relative">
        <div class="absolute inset-0 bg-white/20 animate-ping opacity-40 rounded-full"></div>
        <svg viewBox="5 15 300 175" class="w-[85%] h-[85%] select-none z-10" xmlns="http://www.w3.org/2000/svg">
          <path d="M 23 25 H 77 V 43 H 59 V 115 C 59 145, 12 145, 10 120 H 28 C 28 132, 41 132, 41 115 V 43 H 23 Z" fill="#863d96" />
          <text x="80" y="86" font-family="'Montserrat', 'Arial Black', sans-serif" font-weight="900" font-size="64" fill="#863d96" letter-spacing="-1">ESSY</text>
          <text x="80" y="146" font-family="'Montserrat', 'Arial Black', sans-serif" font-weight="900" font-size="64" fill="#863d96" letter-spacing="-1">UICE</text>
          <text x="145" y="180" font-family="'Montserrat', sans-serif" font-weight="800" font-size="14" fill="#863d96" letter-spacing="1">SINCE 1991</text>
        </svg>
      </div>

      <div class="mt-5 space-y-1.5 bg-[#fffdeb]/95 dark:bg-[#140d1a]/95 px-5 py-2.5 rounded-2xl border border-amber-300/40 dark:border-white/10 shadow-sm animate-stagger-2">
        <h2 class="font-heading font-black text-[#863d96] dark:text-[#fee33c] text-lg md:text-xl tracking-widest uppercase">Jessy Juice</h2>
        <p class="text-[10px] text-stone-500 dark:text-stone-300 font-semibold font-mono flex items-center justify-center gap-2">
          <span class="inline-block w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
          <span>{{ currentLabel }}</span>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Use explicit transform rules so Tailwind v4's standalone `translate` property never skips transition */
.door-panel {
  transform: translate3d(0, 0, 0);
  transition: transform 2400ms cubic-bezier(0.65, 0, 0.35, 1);
  will-change: transform;
}

.door-left.is-open {
  transform: translate3d(-100%, 0, 0);
}

.door-right.is-open {
  transform: translate3d(100%, 0, 0);
}

.door-seal {
  opacity: 1;
  transform: scale(1);
  transition:
    opacity 650ms ease-out,
    transform 800ms cubic-bezier(0.22, 1, 0.36, 1);
  will-change: opacity, transform;
}

.door-seal.is-open {
  opacity: 0;
  transform: scale(1.12);
}

@keyframes springZoom {
  0% { transform: scale(0.82); opacity: 0; }
  70% { transform: scale(1.04); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
}

@keyframes staggerFadeUp {
  0% { transform: translateY(10px); opacity: 0; }
  100% { transform: translateY(0); opacity: 1; }
}

.animate-springZoom {
  animation: springZoom 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

.animate-stagger-2 {
  opacity: 0;
  animation: staggerFadeUp 0.28s cubic-bezier(0.16, 1, 0.3, 1) 0.06s forwards;
}
</style>
