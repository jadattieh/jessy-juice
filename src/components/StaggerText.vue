<script setup>
import { computed, ref, watch, onMounted } from 'vue';

const props = defineProps({
  text: {
    type: String,
    required: true,
  },
  delayMs: {
    type: Number,
    default: 26,
  },
  baseDelayMs: {
    type: Number,
    default: 40,
  },
  tag: {
    type: String,
    default: 'span',
  },
});

const replayKey = ref(0);
const isReady = ref(false);

const words = computed(() => {
  const plain = String(props.text || '').replace(/<[^>]+>/g, '');
  const list = plain.split(/\s+/).filter(Boolean);
  let cursor = 0;
  return list.map((word) => {
    const chars = Array.from(word).map((ch) => {
      const idx = cursor++;
      return { ch, idx };
    });
    cursor += 1; // gentle pause between words
    return chars;
  });
});

watch(
  () => props.text,
  () => {
    isReady.value = false;
    replayKey.value += 1;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        isReady.value = true;
      });
    });
  }
);

onMounted(() => {
  requestAnimationFrame(() => {
    isReady.value = true;
  });
});
</script>

<template>
  <component
    :is="tag"
    :key="replayKey"
    class="stagger-text-root inline-flex flex-wrap justify-center"
    :aria-label="text.replace(/<[^>]+>/g, '')"
  >
    <span
      v-for="(word, wIdx) in words"
      :key="'w-' + wIdx"
      class="inline-flex whitespace-nowrap mr-[0.26em] last:mr-0"
      aria-hidden="true"
    >
      <span
        v-for="item in word"
        :key="'c-' + item.idx"
        class="stagger-char inline-block"
        :class="{ 'is-revealed': isReady }"
        :style="{ transitionDelay: `${baseDelayMs + item.idx * delayMs}ms` }"
      >{{ item.ch }}</span>
    </span>
  </component>
</template>

<style scoped>
.stagger-char {
  opacity: 0;
  transform: translate3d(0, 0.55em, 0) rotateX(-38deg) scale(0.96);
  filter: blur(4px);
  transform-origin: bottom center;
  transition:
    opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.62s cubic-bezier(0.22, 1, 0.36, 1),
    filter 0.5s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform, opacity;
}

.stagger-char.is-revealed {
  opacity: 1;
  transform: translate3d(0, 0, 0) rotateX(0deg) scale(1);
  filter: blur(0px);
}

@media (prefers-reduced-motion: reduce) {
  .stagger-char {
    opacity: 1 !important;
    transform: none !important;
    filter: none !important;
    transition: none !important;
  }
}
</style>
