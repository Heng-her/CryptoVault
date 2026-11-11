import { ref, watch, onUnmounted } from "vue";
import gsap from "gsap";
import { prefersReducedMotion } from "./useGsap";

export interface CounterOptions {
  duration?: number;
  decimals?: number;
  ease?: string;
}

/**
 * Animate a numeric value smoothly from its previous value to the next target.
 */
export function useAnimatedCounter(
  targetValue: () => number,
  options: CounterOptions = {}
) {
  const { duration = 0.7, decimals = 4, ease = "power2.out" } = options;

  const displayValue = ref<string>("0");
  const tweenObj = { val: 0 };
  let tween: gsap.core.Tween | null = null;

  const updateDisplay = () => {
    displayValue.value = tweenObj.val.toLocaleString("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: decimals,
    });
  };

  const animateTo = (newVal: number) => {
    const safeVal = Number.isFinite(newVal) ? newVal : 0;
    if (prefersReducedMotion()) {
      tweenObj.val = safeVal;
      updateDisplay();
      return;
    }

    tween?.kill();
    tween = gsap.to(tweenObj, {
      val: safeVal,
      duration,
      ease,
      onUpdate: updateDisplay,
    });
  };

  watch(
    targetValue,
    (val) => {
      animateTo(Number(val) || 0);
    },
    { immediate: true }
  );

  onUnmounted(() => {
    tween?.kill();
    tween = null;
  });

  return {
    displayValue,
  };
}
