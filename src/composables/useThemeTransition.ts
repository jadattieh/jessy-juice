import { ref, onMounted } from 'vue';

export function useThemeTransition() {
  const isDark = ref(false);
  const isTransitioning = ref(false);

  const applyThemeClass = (dark: boolean) => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('jessy_theme', dark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  };

  onMounted(() => {
    let initialDark = false;
    try {
      const saved = localStorage.getItem('jessy_theme');
      if (saved === 'dark') {
        initialDark = true;
      } else if (saved === 'light') {
        initialDark = false;
      }
    } catch {
      // ignore
    }
    isDark.value = initialDark;
    applyThemeClass(initialDark);
  });

  const toggleTheme = async (event?: MouseEvent) => {
    if (isTransitioning.value) return;
    const nextDark = !isDark.value;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const x = event ? event.clientX : window.innerWidth - 48;
    const y = event ? event.clientY : 36;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => {
        ready: Promise<void>;
        finished: Promise<void>;
      };
    };

    if (!doc.startViewTransition || prefersReduced) {
      isDark.value = nextDark;
      applyThemeClass(nextDark);
      return;
    }

    isTransitioning.value = true;
    const root = document.documentElement;
    root.style.setProperty('--theme-x', `${x}px`);
    root.style.setProperty('--theme-y', `${y}px`);
    root.style.setProperty('--theme-r', `${maxRadius}px`);
    root.classList.add('theme-transitioning');

    try {
      const transition = doc.startViewTransition(() => {
        isDark.value = nextDark;
        applyThemeClass(nextDark);
      });

      await transition.ready;

      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 580,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );

      await transition.finished;
    } catch {
      isDark.value = nextDark;
      applyThemeClass(nextDark);
    } finally {
      root.classList.remove('theme-transitioning');
      isTransitioning.value = false;
    }
  };

  return {
    isDark,
    isTransitioning,
    toggleTheme,
  };
}
