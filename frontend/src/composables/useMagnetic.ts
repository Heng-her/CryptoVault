import { onMounted, onUnmounted, type Ref } from "vue";
import gsap from "gsap";
import { prefersReducedMotion, hasHoverCapability } from "./useGsap";

export interface MagneticOptions {
  strength?: number; // Distance multiplier (default: 0.25)
  duration?: number; // Tween duration (default: 0.3)
  disabled?: boolean;
}

/**
 * Apply magnetic cursor attraction effect to an element on desktop hover
 */
export function useMagnetic(
  targetRef: Ref<HTMLElement | null | undefined>,
  options: MagneticOptions = {}
) {
  const { strength = 0.25, duration = 0.3 } = options;

  let isHovered = false;

  const handleMouseMove = (e: MouseEvent) => {
    const el = targetRef.value;
    if (!el || options.disabled || prefersReducedMotion() || !hasHoverCapability()) {
      return;
    }

    const rect = el.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const deltaX = (e.clientX - centerX) * strength;
    const deltaY = (e.clientY - centerY) * strength;

    gsap.to(el, {
      x: deltaX,
      y: deltaY,
      duration,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const handleMouseEnter = () => {
    isHovered = true;
  };

  const handleMouseLeave = () => {
    isHovered = false;
    const el = targetRef.value;
    if (!el || prefersReducedMotion()) return;

    gsap.to(el, {
      x: 0,
      y: 0,
      duration: 0.45,
      ease: "elastic.out(1.1, 0.4)",
      overwrite: "auto",
    });
  };

  onMounted(() => {
    const el = targetRef.value;
    if (!el || !hasHoverCapability()) return;

    el.addEventListener("mouseenter", handleMouseEnter);
    el.addEventListener("mousemove", handleMouseMove);
    el.addEventListener("mouseleave", handleMouseLeave);
  });

  onUnmounted(() => {
    const el = targetRef.value;
    if (!el) return;

    el.removeEventListener("mouseenter", handleMouseEnter);
    el.removeEventListener("mousemove", handleMouseMove);
    el.removeEventListener("mouseleave", handleMouseLeave);
  });

  return {
    isHovered,
  };
}

