import { ref, watch, onUnmounted } from "vue";
import gsap from "gsap";
import { prefersReducedMotion } from "./useGsap";

export interface CounterOptions {
  duration?: number;
  decimals?: number;
  ease?: string;
}

/**
 * Animate a numeric value rolling up from previous to next target
 */
export function useAnimatedCounter(
  targetValue: () => number,
  options: CounterOptions = {}
) {
  const { duration = 1.0, decimals = 4, ease = "power2.out" } = options;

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
    if (prefersReducedMotion()) {
      tweenObj.val = newVal;
      updateDisplay();
      return;
    }

    tween?.kill();

    tween = gsap.to(tweenObj, {
      val: newVal,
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

