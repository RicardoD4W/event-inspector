import { getHighlightColor } from "../../../infrastructure/store/ConfigStore";
import {
  START_SCALE,
  insetRect,
  scaleBox,
} from "./highlightGeometry";

const SHRINK_DURATION = 400;
const HOLD_DURATION = 500;
const FADE_DURATION = 300;
const FADE_SCALE = 1.04;

export function highlightTarget(element: Element): void {
  if (!element || !element.isConnected) return;

  const el = element as HTMLElement;

  el.scrollIntoView({ behavior: "smooth", block: "center" });

  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const target = insetRect(rect);
  const startBox = scaleBox(target, START_SCALE);

  const ripple = document.createElement("div");
  ripple.style.cssText = `
    position: fixed;
    left: ${startBox.left}px;
    top: ${startBox.top}px;
    width: ${startBox.width}px;
    height: ${startBox.height}px;
    border: 3px solid ${getHighlightColor()};
    border-radius: 6px;
    pointer-events: none;
    user-select: none;
    z-index: 99999;
    opacity: 1;
  `;
  document.body.appendChild(ripple);

  const startTime = performance.now();

  const animate = (currentTime: number) => {
    const elapsed = currentTime - startTime;
    const live = el.getBoundingClientRect();
    const box = live.width > 0 && live.height > 0 ? insetRect(live) : target;

    let scale = 1;
    let opacity = 1;

    if (elapsed < SHRINK_DURATION) {
      const progress = elapsed / SHRINK_DURATION;
      const eased = 1 - Math.pow(1 - progress, 3);
      scale = START_SCALE - (START_SCALE - 1) * eased;
    } else if (elapsed < SHRINK_DURATION + HOLD_DURATION) {
      scale = 1;
    } else {
      const progress = Math.min(
        (elapsed - SHRINK_DURATION - HOLD_DURATION) / FADE_DURATION,
        1,
      );
      scale = 1 + (FADE_SCALE - 1) * progress;
      opacity = 1 - progress;
    }

    const current = scaleBox(box, scale);

    ripple.style.width = `${current.width}px`;
    ripple.style.height = `${current.height}px`;
    ripple.style.left = `${current.left}px`;
    ripple.style.top = `${current.top}px`;
    ripple.style.opacity = String(opacity);

    if (elapsed >= SHRINK_DURATION + HOLD_DURATION + FADE_DURATION) {
      ripple.remove();
      return;
    }

    requestAnimationFrame(animate);
  };

  requestAnimationFrame(animate);
}
