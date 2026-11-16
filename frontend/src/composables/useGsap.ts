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
    { y: 14, opacity: 0, scale: 0.99 },
    {
      y: 0,
      opacity: 1,
      scale: 1,
      duration: 0.35,
      stagger: 0.06,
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

/**
 * Spring bounce animation for transaction receipts and success states.
 */
export function animateSuccess(el: HTMLElement | null | undefined) {
  if (!el || prefersReducedMotion()) return;
  gsap.fromTo(
    el,
    { scale: 0.85, opacity: 0, y: 6 },
    {
      scale: 1,
      opacity: 1,
      y: 0,
      duration: 0.45,
      ease: "back.out(2)",
      clearProps: "transform,opacity",
    }
  );
}

/**
 * Flash pulse highlight animation when price data or reserves update.
 */
export function animateFlash(
  el: HTMLElement | null | undefined,
  startColor = "rgba(16, 185, 129, 0.2)",
  endColor = "transparent",
  duration = 0.6
) {
  if (!el || prefersReducedMotion()) return;
  gsap.fromTo(
    el,
    { backgroundColor: startColor },
    {
      backgroundColor: endColor,
      duration,
      ease: "power2.out",
      clearProps: "backgroundColor",
    }
  );
}

/**
 * Subtle pulse animation for updated numbers or live badges.
 */
export function animatePulse(el: HTMLElement | null | undefined) {
  if (!el || prefersReducedMotion()) return;
  gsap.fromTo(
    el,
    { scale: 1.06 },
    {
      scale: 1,
      duration: 0.3,
      ease: "power2.out",
      clearProps: "transform",
    }
  );
}

/**
 * Stagger entrance animation for lists, tables, or collections of items.
 */
export function animateStaggerList(
  targets: string | Element[] | NodeListOf<Element>,
  options: { x?: number; y?: number; stagger?: number; duration?: number } = {}
) {
  if (prefersReducedMotion()) return;
  const { x = 0, y = 8, stagger = 0.05, duration = 0.3 } = options;
  gsap.fromTo(
    targets,
    { opacity: 0, x, y },
    {
      opacity: 1,
      x: 0,
      y: 0,
      stagger,
      duration,
      ease: "power2.out",
      clearProps: "transform,opacity",
    }
  );
}

export { gsap };
