import { ref, onMounted, onUnmounted } from 'vue';

export function useScrollDayNight() {
  const scrollProgress = ref(0);
  const rawScrollY = ref(0);
  let rafId: number | null = null;
  let ticking = false;

  const updateScrollVars = () => {
    const y = window.scrollY || 0;
    rawScrollY.value = y;
    // Map the first ~700px of scroll from Night (0) -> Day (1)
    const threshold = Math.max(480, Math.min(900, window.innerHeight * 0.95));
    const progress = Math.max(0, Math.min(1, y / threshold));
    scrollProgress.value = progress;

    const root = document.documentElement;
    root.style.setProperty('--scroll-day', progress.toFixed(4));
    root.style.setProperty('--scroll-y', `${Math.round(y)}px`);
    root.style.setProperty('--hero-parallax', `${(progress * 42).toFixed(1)}px`);
    ticking = false;
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      rafId = requestAnimationFrame(updateScrollVars);
    }
  };

  onMounted(() => {
    updateScrollVars();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  });

  onUnmounted(() => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    if (rafId !== null) cancelAnimationFrame(rafId);
  });

  return {
    scrollProgress,
    rawScrollY,
  };
}
