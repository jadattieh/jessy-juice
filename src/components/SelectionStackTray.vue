<script setup>
import { ref, computed, onUnmounted } from 'vue';

const props = defineProps({
  selectedItems: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['remove', 'clear', 'commit-stack']);

const isDragging = ref(false);
const isOverDropZone = ref(false);
const dragOffset = ref({ x: 0, y: 0 });
const startPt = ref({ x: 0, y: 0 });
const dropZoneRef = ref(null);

const count = computed(() => props.selectedItems.length);
const totalPrice = computed(() =>
  props.selectedItems
    .reduce((sum, item) => sum + Number(item.basePrice ?? item.price ?? 0), 0)
    .toFixed(2)
);

const stackStyle = (idx) => {
  const total = props.selectedItems.length;
  const reverse = total - 1 - idx;
  if (isDragging.value) {
    // Tightly fan & stack directly under the pointer as you drag
    const fanAngle = (idx - (total - 1) / 2) * 5.5;
    const tx = dragOffset.value.x + (idx - (total - 1) / 2) * 4;
    const ty = dragOffset.value.y - reverse * 3;
    return {
      transform: `translate3d(${tx}px, ${ty}px, 0) rotate(${fanAngle}deg) scale(0.96)`,
      zIndex: 50 + idx,
      transition: 'none',
    };
  }
  const restRotate = (idx - (total - 1) / 2) * 4.5;
  const restX = idx * 14;
  return {
    transform: `translate3d(${restX}px, ${reverse * -2}px, 0) rotate(${restRotate}deg)`,
    zIndex: 10 + idx,
    transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
  };
};

const onPointerDown = (e) => {
  if (count.value === 0) return;
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  isDragging.value = true;
  startPt.value = { x: e.clientX, y: e.clientY };
  dragOffset.value = { x: 0, y: 0 };
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
};

const onPointerMove = (e) => {
  if (!isDragging.value) return;
  dragOffset.value = {
    x: e.clientX - startPt.value.x,
    y: e.clientY - startPt.value.y,
  };
  if (dropZoneRef.value) {
    const r = dropZoneRef.value.getBoundingClientRect();
    isOverDropZone.value =
      e.clientX >= r.left - 18 &&
      e.clientX <= r.right + 18 &&
      e.clientY >= r.top - 18 &&
      e.clientY <= r.bottom + 18;
  }
};

const onPointerUp = () => {
  window.removeEventListener('pointermove', onPointerMove);
  window.removeEventListener('pointerup', onPointerUp);
  if (isOverDropZone.value && count.value > 0) {
    emit('commit-stack');
  }
  isDragging.value = false;
  isOverDropZone.value = false;
  dragOffset.value = { x: 0, y: 0 };
};

onUnmounted(() => {
  window.removeEventListener('pointermove', onPointerMove);
  window.removeEventListener('pointerup', onPointerUp);
});
</script>

<template>
  <transition name="stack-dock">
    <div
      v-if="count > 0"
      class="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl"
    >
      <div
        class="rounded-2xl border border-[#863d96]/30 dark:border-[#fee33c]/30 bg-white/95 dark:bg-[#1e1226]/95 backdrop-blur-md shadow-2xl p-3 sm:p-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
      >
        <!-- Draggable stacked card fan -->
        <div
          @pointerdown="onPointerDown"
          class="relative h-14 min-w-[140px] sm:min-w-[180px] flex items-center cursor-grab active:cursor-grabbing select-none touch-none"
          title="Drag stack to the plate drop zone"
        >
          <div
            v-for="(item, idx) in selectedItems.slice(0, 5)"
            :key="item.id"
            class="absolute left-0 w-12 h-12 rounded-xl overflow-hidden border-2 border-white dark:border-[#2e1a3a] shadow-lg bg-stone-100 dark:bg-stone-800 pointer-events-none"
            :style="stackStyle(idx)"
          >
            <img
              :src="item.image"
              :alt="item.name"
              class="w-full h-full object-cover"
              referrerpolicy="no-referrer"
            />
          </div>
          <div
            class="pl-[calc(min(var(--stack-n,1),5)*14px+42px)] text-left pointer-events-none"
            :style="{ '--stack-n': count }"
          >
            <p class="type-body font-heading font-extrabold text-[#291830] dark:text-white leading-tight whitespace-nowrap">
              {{ count }} stacked
            </p>
            <p class="type-meta text-[#5e4d63] dark:text-stone-300 leading-tight whitespace-nowrap">
              Drag to plate · ${{ totalPrice }}
            </p>
          </div>
        </div>

        <!-- Drop target & actions -->
        <div class="flex items-center gap-2 ml-auto">
          <div
            ref="dropZoneRef"
            :class="[
              isOverDropZone
                ? 'border-[#863d96] bg-[#fee33c]/30 scale-105 text-[#291830] dark:text-[#fee33c]'
                : isDragging
                ? 'border-[#863d96] bg-[#863d96]/10 text-[#863d96] dark:text-[#fee33c] border-dashed'
                : 'border-stone-200 dark:border-white/15 text-stone-500 dark:text-stone-300 border-dashed'
            ]"
            class="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 type-meta font-heading font-bold transition-all duration-150"
          >
            <span class="material-symbols-outlined text-[15px]">move_to_inbox</span>
            <span>{{ isOverDropZone ? 'Release!' : 'Drop here' }}</span>
          </div>

          <button
            type="button"
            @click="emit('commit-stack')"
            class="btn-tactile px-4 py-2 rounded-xl bg-[#863d96] hover:bg-[#723281] text-white type-meta font-heading font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm whitespace-nowrap"
          >
            <span class="material-symbols-outlined text-[15px]">add_shopping_cart</span>
            <span>Add All</span>
          </button>

          <button
            type="button"
            @click="emit('clear')"
            class="btn-tactile w-9 h-9 rounded-xl bg-stone-100 dark:bg-white/10 hover:bg-rose-50 dark:hover:bg-rose-500/20 text-stone-500 dark:text-stone-300 hover:text-rose-600 flex items-center justify-center cursor-pointer"
            title="Clear stack"
            aria-label="Clear selected stack"
          >
            <span class="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<style scoped>
.stack-dock-enter-active,
.stack-dock-leave-active {
  transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease;
}
.stack-dock-enter-from,
.stack-dock-leave-to {
  opacity: 0;
  transform: translate3d(-50%, 24px, 0) scale(0.96);
}
</style>
