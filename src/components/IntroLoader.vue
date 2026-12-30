<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { LABELS_SINCE_1991 } from '../data';

const emit = defineEmits(['finish', 'toast']);

const labelIndex = ref(0);
const currentLabel = ref("Pre-heating crepe plates...");
const isVisible = ref(true);
const isSweeping = ref(false);

let textInterval = null;
let holdTimer = null;
let sweepTimer = null;

function dismissIntro() {
  if (isSweeping.value || !isVisible.value) return;
  if (textInterval) clearInterval(textInterval);
  if (holdTimer) clearTimeout(holdTimer);
  isSweeping.value = true;
  sweepTimer = setTimeout(() => {
    isVisible.value = false;
    emit('finish');
  }, 360);
}

onMounted(() => {
  try {
    if (sessionStorage.getItem('jessy_intro_seen') === '1') {
      isVisible.value = false;
      emit('finish');
      return;
    }
    sessionStorage.setItem('jessy_intro_seen', '1');
  } catch {
    // Ignore storage access errors in restricted contexts
  }

  textInterval = setInterval(() => {
    currentLabel.value = LABELS_SINCE_1991[labelIndex.value % LABELS_SINCE_1991.length];
    labelIndex.value++;
  }, 120);

  // Quick crisp reveal on very first visit (~0.66s total including sweep)
  holdTimer = setTimeout(() => {
    dismissIntro();
  }, 300);
});

onUnmounted(() => {
  if (textInterval) clearInterval(textInterval);
  if (holdTimer) clearTimeout(holdTimer);
  if (sweepTimer) clearTimeout(sweepTimer);
});
</script>

<template>
  <div 
    v-if="isVisible"
    id="intro-loader" 
    @click="dismissIntro"
    class="fixed inset-0 z-[9999] bg-[#fffdeb] dark:bg-[#140d1a] flex flex-col items-center justify-center transition-all duration-[350ms] ease-[cubic-bezier(0.85,0,0.15,1)] cursor-pointer"
    :class="[
      isSweeping ? 'translate-y-[-100%] opacity-0 pointer-events-none' : 'pointer-events-auto translate-y-0 opacity-100'
    ]"
  >
    <div class="flex flex-col items-center max-w-sm px-6 text-center">
      <!-- Circular Trademark Emblem pulsing in with subtle rotation & gorgeous glow -->
      <div class="w-28 h-28 md:w-32 md:h-32 rounded-full bg-[#fee33c] flex items-center justify-center shadow-[0_12px_40px_rgba(254,227,60,0.4)] border-4 border-amber-300 overflow-hidden select-none animate-springZoom relative">
        <div class="absolute inset-0 bg-white/20 animate-ping opacity-45 rounded-full"></div>
        <svg viewBox="5 15 300 175" class="w-[85%] h-[85%] select-none z-10" xmlns="http://www.w3.org/2000/svg">
          <path d="M 23 25 H 77 V 43 H 59 V 115 C 59 145, 12 145, 10 120 H 28 C 28 132, 41 132, 41 115 V 43 H 23 Z" fill="#863d96" />
          <text x="80" y="86" font-family="'Montserrat', 'Arial Black', sans-serif" font-weight="900" font-size="64" fill="#863d96" letter-spacing="-1">ESSY</text>
          <text x="80" y="146" font-family="'Montserrat', 'Arial Black', sans-serif" font-weight="900" font-size="64" fill="#863d96" letter-spacing="-1">UICE</text>
          <text x="145" y="180" font-family="'Montserrat', sans-serif" font-weight="800" font-size="14" fill="#863d96" letter-spacing="1">SINCE 1991</text>
        </svg>
      </div>

      <!-- Custom Brand Info subtitle -->
      <div class="mt-6 space-y-2 shrink-0 animate-stagger-2">
        <h2 class="font-heading font-black text-[#863d96] dark:text-[#fee33c] text-xl tracking-widest uppercase">Jessy Juice</h2>
        <span class="text-[10px] bg-[#863d96]/10 dark:bg-white/10 text-[#863d96] dark:text-[#fee33c] font-heading font-extrabold px-3 py-1 rounded-full uppercase tracking-wider block mx-auto w-max">
          Batroun • Lebanon
        </span>
        
        <!-- Cycling progress indicator -->
        <div class="flex items-center justify-center gap-2 pt-2 text-stone-500 dark:text-stone-300 font-semibold font-mono text-[10px]">
          <span class="inline-block w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
          <span>{{ currentLabel }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes springZoom {
  0% { transform: scale(0.8); opacity: 0; }
  70% { transform: scale(1.04); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
}
@keyframes staggerFadeUp {
  0% { transform: translateY(12px); opacity: 0; }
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
