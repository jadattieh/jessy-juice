<script setup>
import { ref, onUnmounted, computed } from 'vue';

const props = defineProps({
  label: {
    type: String,
    default: 'Hold to Confirm',
  },
  holdingLabel: {
    type: String,
    default: 'Keep holding...',
  },
  confirmedLabel: {
    type: String,
    default: 'Confirmed!',
  },
  duration: {
    type: Number,
    default: 1150,
  },
  variant: {
    type: String,
    default: 'primary', // 'primary' | 'danger'
  },
  icon: {
    type: String,
    default: 'lock',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  fullWidth: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['confirm']);

const progress = ref(0);
const isHolding = ref(false);
const isConfirmed = ref(false);

let rafId = null;
let startTime = 0;
let resetTimer = null;

const activeLabel = computed(() => {
  if (isConfirmed.value) return props.confirmedLabel;
  if (isHolding.value) return props.holdingLabel;
  return props.label;
});

const buttonClasses = computed(() => {
  if (props.variant === 'danger') {
    return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-500/15';
  }
  return 'bg-[#863d96] text-white border border-[#863d96] shadow-md hover:shadow-lg';
});

const fillClasses = computed(() => {
  if (props.variant === 'danger') {
    return 'bg-rose-600';
  }
  return 'bg-[#fee33c]';
});

const tick = (now) => {
  if (!isHolding.value) return;
  const elapsed = now - startTime;
  const ratio = Math.min(1, elapsed / props.duration);
  progress.value = ratio;

  if (ratio >= 1) {
    isHolding.value = false;
    isConfirmed.value = true;
    progress.value = 1;
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(25);
      } catch {
        // ignore unsupported vibrate
      }
    }
    emit('confirm');
    resetTimer = setTimeout(() => {
      isConfirmed.value = false;
      progress.value = 0;
    }, 1100);
    return;
  }

  rafId = requestAnimationFrame(tick);
};

const startHold = (e) => {
  if (props.disabled || isConfirmed.value) return;
  if (e && e.type === 'pointerdown' && e.button !== 0 && e.pointerType === 'mouse') return;
  if (isHolding.value) return;
  if (resetTimer) {
    clearTimeout(resetTimer);
    resetTimer = null;
  }
  isHolding.value = true;
  startTime = performance.now();
  rafId = requestAnimationFrame(tick);
};

const cancelHold = () => {
  if (!isHolding.value) return;
  isHolding.value = false;
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  progress.value = 0;
};

const onKeyDown = (e) => {
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    startHold();
  }
};

const onKeyUp = (e) => {
  if (e.key === ' ' || e.key === 'Enter') {
    cancelHold();
  }
};

onUnmounted(() => {
  if (rafId !== null) cancelAnimationFrame(rafId);
  if (resetTimer !== null) clearTimeout(resetTimer);
});
</script>

<template>
  <button
    type="button"
    :disabled="disabled"
    @pointerdown="startHold"
    @pointerup="cancelHold"
    @pointerleave="cancelHold"
    @pointercancel="cancelHold"
    @keydown="onKeyDown"
    @keyup="onKeyUp"
    @contextmenu.prevent
    :class="[
      buttonClasses,
      fullWidth ? 'w-full' : '',
      isHolding ? 'scale-[0.97]' : 'hover:scale-[1.02]',
      isConfirmed ? 'ring-2 ring-[#fee33c]/80 scale-[1.02]' : '',
      'relative overflow-hidden select-none touch-none rounded-xl px-5 py-2.5 font-heading font-extrabold type-meta uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-transform duration-150 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed'
    ]"
    :aria-label="label"
  >
    <!-- Progress fill bar (compositor-only scaleX) -->
    <span
      class="absolute inset-0 origin-left pointer-events-none transition-opacity duration-150"
      :class="[fillClasses, isHolding || isConfirmed ? 'opacity-100' : 'opacity-0']"
      :style="{
        transform: `scaleX(${progress})`,
        transition: isHolding ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease'
      }"
    ></span>

    <!-- Subtle highlight ring while holding -->
    <span
      class="relative z-10 inline-flex items-center gap-1.5 transition-colors duration-150"
      :class="[
        variant === 'danger' && (progress > 0.45 || isConfirmed) ? 'text-white' : '',
        variant === 'primary' && (progress > 0.45 || isConfirmed) ? 'text-[#291830]' : ''
      ]"
    >
      <span class="material-symbols-outlined text-[15px] leading-none">
        {{ isConfirmed ? 'check_circle' : icon }}
      </span>
      <span>{{ activeLabel }}</span>
      <span
        v-if="!isConfirmed && !isHolding"
        class="opacity-70 text-[10px] font-sans font-semibold normal-case tracking-normal ml-0.5 hidden sm:inline"
      >
        (hold)
      </span>
      <span
        v-else-if="isHolding"
        class="font-mono text-[10px] tabular-nums ml-0.5"
      >
        {{ Math.round(progress * 100) }}%
      </span>
    </span>
  </button>
</template>
