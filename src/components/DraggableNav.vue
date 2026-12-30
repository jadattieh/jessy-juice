<script setup>
import { ref, watch, onMounted, onUnmounted, nextTick } from 'vue';

const props = defineProps({
  tabs: {
    type: Array,
    required: true, // [{ id: 'home', label: 'Home' }, ...]
  },
  activeTab: {
    type: String,
    required: true,
  },
});

const emit = defineEmits(['select']);

const trackRef = ref(null);
const btnRefs = ref([]);

const pillX = ref(0);
const pillW = ref(0);
const isInitialized = ref(false);

// Drag state
const isDragging = ref(false);
const hasMoved = ref(false);
const hoveredTabId = ref(null);
const dragStartX = ref(0);
const pillStartX = ref(0);
const dragPointerId = ref(null);
let resizeObserver = null;

function setBtnRef(el, idx) {
  if (el) btnRefs.value[idx] = el;
}

function getSlotBounds(index) {
  const el = btnRefs.value[index];
  if (!el) return null;
  return {
    left: el.offsetLeft,
    width: el.offsetWidth,
    center: el.offsetLeft + el.offsetWidth / 2,
  };
}

function snapPillToTab(tabId) {
  const idx = props.tabs.findIndex((t) => t.id === tabId);
  if (idx === -1) return;
  const bounds = getSlotBounds(idx);
  if (!bounds) return;
  pillX.value = bounds.left;
  pillW.value = bounds.width;
  isInitialized.value = true;
}

function findNearestTabIndex(centerX) {
  let bestIdx = 0;
  let bestDist = Infinity;
  props.tabs.forEach((_, idx) => {
    const b = getSlotBounds(idx);
    if (!b) return;
    const dist = Math.abs(centerX - b.center);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = idx;
    }
  });
  return bestIdx;
}

function onPointerDown(e, tabId) {
  // Only primary mouse button or touch/pen
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const track = trackRef.value;
  if (!track) return;

  const isActive = tabId === props.activeTab;
  dragPointerId.value = e.pointerId;
  dragStartX.value = e.clientX;
  hasMoved.value = false;

  if (isActive) {
    isDragging.value = true;
    pillStartX.value = pillX.value;
    hoveredTabId.value = tabId;
    window.addEventListener('pointermove', onWindowPointerMove);
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerUp);
  }
}

function onWindowPointerMove(e) {
  if (!isDragging.value) return;
  const track = trackRef.value;
  if (!track) return;

  const dx = e.clientX - dragStartX.value;
  if (Math.abs(dx) > 4) {
    hasMoved.value = true;
  }

  const maxX = Math.max(4, track.clientWidth - pillW.value - 4);
  const clamped = Math.max(4, Math.min(maxX, pillStartX.value + dx));
  pillX.value = clamped;

  const pillCenter = clamped + pillW.value / 2;
  const nearestIdx = findNearestTabIndex(pillCenter);
  const nearestTab = props.tabs[nearestIdx];
  if (nearestTab) {
    hoveredTabId.value = nearestTab.id;
    const targetBounds = getSlotBounds(nearestIdx);
    if (targetBounds) {
      // Smoothly adapt pill width toward the tab under the pointer
      pillW.value = targetBounds.width;
    }
  }
}

function onWindowPointerUp() {
  window.removeEventListener('pointermove', onWindowPointerMove);
  window.removeEventListener('pointerup', onWindowPointerUp);
  window.removeEventListener('pointercancel', onWindowPointerUp);

  if (!isDragging.value) return;

  const targetId = hoveredTabId.value || props.activeTab;
  const moved = hasMoved.value;

  isDragging.value = false;
  hoveredTabId.value = null;
  dragPointerId.value = null;

  if (moved && targetId !== props.activeTab) {
    emit('select', targetId);
    nextTick(() => snapPillToTab(targetId));
  } else {
    snapPillToTab(props.activeTab);
  }
}

function onTabClick(tabId) {
  if (hasMoved.value) {
    hasMoved.value = false;
    return;
  }
  if (tabId !== props.activeTab) {
    emit('select', tabId);
  }
  snapPillToTab(tabId);
}

watch(
  () => props.activeTab,
  (newId) => {
    if (!isDragging.value) {
      nextTick(() => snapPillToTab(newId));
    }
  }
);

onMounted(() => {
  nextTick(() => {
    snapPillToTab(props.activeTab);
    if (trackRef.value && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        if (!isDragging.value) {
          snapPillToTab(props.activeTab);
        }
      });
      resizeObserver.observe(trackRef.value);
    }
  });
});

onUnmounted(() => {
  window.removeEventListener('pointermove', onWindowPointerMove);
  window.removeEventListener('pointerup', onWindowPointerUp);
  window.removeEventListener('pointercancel', onWindowPointerUp);
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
});
</script>

<template>
  <div
    ref="trackRef"
    class="relative inline-flex items-center bg-stone-100 dark:bg-white/10 rounded-full p-1 border border-stone-200 dark:border-white/10 select-none touch-none"
    role="tablist"
    aria-label="Primary navigation"
  >
    <!-- Flowing / Draggable Active Pill Indicator -->
    <div
      v-show="isInitialized"
      class="absolute top-1 bottom-1 left-0 rounded-full bg-secondary shadow-sm pointer-events-none"
      :class="[
        isDragging ? 'scale-[1.06] shadow-lg ring-2 ring-[#863d96]/25 z-0' : 'z-0'
      ]"
      :style="{
        width: `${pillW}px`,
        transform: `translate3d(${pillX}px, 0, 0)${isDragging ? ' scale(1.05)' : ''}`,
        transition: isDragging
          ? 'width 160ms ease, box-shadow 160ms ease'
          : 'transform 420ms cubic-bezier(0.22, 1.18, 0.36, 1), width 380ms cubic-bezier(0.22, 1.18, 0.36, 1), box-shadow 200ms ease',
        willChange: 'transform, width'
      }"
    ></div>

    <!-- Tab Buttons -->
    <button
      v-for="(tab, idx) in tabs"
      :key="tab.id"
      :ref="(el) => setBtnRef(el, idx)"
      type="button"
      role="tab"
      :aria-selected="activeTab === tab.id"
      @pointerdown="onPointerDown($event, tab.id)"
      @click="onTabClick(tab.id)"
      class="relative z-10 px-4 py-1.5 rounded-full type-meta font-heading tracking-tight transition-colors duration-200 whitespace-nowrap"
      :class="[
        activeTab === tab.id
          ? (isDragging ? 'cursor-grabbing' : 'cursor-grab')
          : 'cursor-pointer',
        (isDragging ? hoveredTabId === tab.id : activeTab === tab.id)
          ? 'text-primary font-extrabold'
          : 'text-stone-600 dark:text-stone-200 hover:text-primary dark:hover:text-[#fee33c] font-bold'
      ]"
    >
      {{ tab.label }}
    </button>
  </div>
</template>
