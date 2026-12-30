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
  isOpening.value = true;
  finishTimer = setTimeout(() => {
    isVisible.value = false;
    emit('finish');
  }, 820);
}

onMounted(() => {
  textInterval = setInterval(() => {
    currentLabel.value = LABELS_SINCE_1991[labelIndex.value % LABELS_SINCE_1991.length];
    labelIndex.value++;
  }, 150);

  // Brief hold so the closed doors & logo register, then smoothly part left & right
  holdTimer = setTimeout(() => {
    openDoors();
  }, 380);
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
      class="door-panel absolute inset-y-0 left-0 w-1/2 bg-[#fffdeb] dark:bg-[#140d1a] border-r border-amber-300/80 dark:border-amber-400/35 shadow-[6px_0_32px_rgba(41,24,48,0.12)] dark:shadow-[6px_0_32px_rgba(0,0,0,0.45)] flex items-center justify-end"
      :class="isOpening ? '-translate-x-full' : 'translate-x-0'"
    >
      <!-- Subtle architectural door frame detail -->
      <div class="hidden sm:block absolute inset-6 md:inset-10 right-8 md:right-12 border border-[#863d96]/10 dark:border-[#fee33c]/12 rounded-2xl pointer-events-none"></div>
      <!-- Left door handle -->
      <div class="mr-3 sm:mr-5 md:mr-7 w-1.5 sm:w-2 h-16 sm:h-20 rounded-full bg-gradient-to-b from-[#fee33c] via-amber-400 to-amber-500 shadow-md"></div>
    </div>

    <!-- RIGHT DOOR PANEL -->
    <div
      class="door-panel absolute inset-y-0 right-0 w-1/2 bg-[#fffdeb] dark:bg-[#140d1a] border-l border-amber-300/80 dark:border-amber-400/35 shadow-[-6px_0_32px_rgba(41,24,48,0.12)] dark:shadow-[-6px_0_32px_rgba(0,0,0,0.45)] flex items-center justify-start"
      :class="isOpening ? 'translate-x-full' : 'translate-x-0'"
    >
      <!-- Subtle architectural door frame detail -->
      <div class="hidden sm:block absolute inset-6 md:inset-10 left-8 md:left-12 border border-[#863d96]/10 dark:border-[#fee33c]/12 rounded-2xl pointer-events-none"></div>
      <!-- Right door handle -->
      <div class="ml-3 sm:ml-5 md:ml-7 w-1.5 sm:w-2 h-16 sm:h-20 rounded-full bg-gradient-to-b from-[#fee33c] via-amber-400 to-amber-500 shadow-md"></div>
    </div>

    <!-- CENTER EMBLEM & SEAL (sits over the seam, gently releases as doors open) -->
    <div
      class="door-seal absolute inset-0 flex flex-col items-center justify-center px-6 text-center pointer-events-none"
      :class="isOpening ? 'opacity-0 scale-110' : 'opacity-100 scale-100'"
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
.door-panel {
  transition: transform 780ms cubic-bezier(0.76, 0, 0.24, 1);
  will-change: transform;
}

.door-seal {
  transition:
    opacity 280ms ease-out,
    transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
  will-change: opacity, transform;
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
  animation: springZoom 0.32s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

.animate-stagger-2 {
  opacity: 0;
  animation: staggerFadeUp 0.26s cubic-bezier(0.16, 1, 0.3, 1) 0.05s forwards;
}
</style>
