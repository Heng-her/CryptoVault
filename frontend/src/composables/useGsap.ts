import { onUnmounted, type Ref } from "vue";
import gsap from "gsap";

/**
 * Check if the user has requested reduced motion in their OS.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Create a scoped GSAP context with automatic cleanup on component unmount.
 */
export function useGsapContext(scopeRef?: Ref<HTMLElement | null | undefined>) {
  let ctx: gsap.Context | null = null;

  const initContext = (fn: (context: gsap.Context) => void) => {
    if (prefersReducedMotion()) return;

    ctx?.revert();
    ctx = gsap.context(fn, scopeRef?.value || undefined);
  };

  onUnmounted(() => {
    ctx?.revert();
    ctx = null;
  });

  return {
    initContext,
    gsap,
  };
}

/**
 * Animate page cards cleanly after Vue mounts or transitions a route view.
 */
export function animatePageEnter(el: Element, done?: () => void) {
  if (prefersReducedMotion()) {
    done?.();
    return;
  }

  const cards = el.querySelectorAll(".gsap-card");
  const targets = cards.length > 0 ? cards : el;

  gsap.fromTo(
    targets,
    { y: 10, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 0.3,
      stagger: 0.05,
      ease: "power2.out",
      clearProps: "transform,opacity",
      overwrite: "auto",
      onComplete: () => done?.(),
    }
  );
}

/**
 * Quick fade-out transition before swapping to the next route view.
 */
export function animatePageLeave(el: Element, done: () => void) {
  if (prefersReducedMotion()) {
    done();
    return;
  }

  gsap.to(el, {
    opacity: 0,
    duration: 0.12,
    ease: "power1.in",
    onComplete: done,
  });
}

export { gsap };
