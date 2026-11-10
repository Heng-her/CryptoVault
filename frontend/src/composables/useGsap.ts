import { onUnmounted, type Ref } from "vue";
import gsap from "gsap";

/**
 * Check if the user has requested reduced motion in their OS
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Check if the device supports precise mouse hover (non-touch primary)
 */
export function hasHoverCapability(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

/**
 * Create a scoped GSAP context with automatic cleanup on component unmount
 */
export function useGsapContext(scopeRef?: Ref<HTMLElement | null | undefined>) {
  let ctx: gsap.Context | null = null;

  const initContext = (fn: (context: gsap.Context) => void) => {
    if (prefersReducedMotion()) return;

    // Clean up any existing context first
    ctx?.revert();

    ctx = gsap.context(fn, scopeRef?.value || undefined);
  };

  onUnmounted(() => {
    ctx?.revert();
    ctx = null;
  });

  return {
    ctx,
    initContext,
    gsap,
  };
}

export { gsap };

