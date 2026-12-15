import { THEME } from "../theme";

export function highlightTarget(element: Element): void {
  if (!element || !element.isConnected) return;

  const el = element as HTMLElement;

  el.scrollIntoView({ behavior: "smooth", block: "center" });

  const rect = el.getBoundingClientRect();
  const startScale = 1.15;

  const ripple = document.createElement("div");
  ripple.style.cssText = `
    position: fixed;
    left: ${rect.left - (rect.width * (startScale - 1)) / 2}px;
    top: ${rect.top - (rect.height * (startScale - 1)) / 2}px;
    width: ${rect.width * startScale}px;
    height: ${rect.height * startScale}px;
    border: 3px solid ${THEME.accentOrange};
    border-radius: 6px;
    pointer-events: none;
    user-select: none;
    z-index: 99999;
    opacity: 1;
  `;
  document.body.appendChild(ripple);

  const startTime = performance.now();
  const duration = 400;

  const animate = (currentTime: number) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);

    const scale = startScale - (startScale - 1) * eased;
    const currentWidth = rect.width * scale;
    const currentHeight = rect.height * scale;

    ripple.style.width = `${currentWidth}px`;
    ripple.style.height = `${currentHeight}px`;
    ripple.style.left = `${rect.left - (currentWidth - rect.width) / 2}px`;
    ripple.style.top = `${rect.top - (currentHeight - rect.height) / 2}px`;
    ripple.style.opacity =
      progress > 0.6 ? String(1 - (progress - 0.6) / 0.4) : "1";

    if (progress >= 1) {
      ripple.style.opacity = "0";
      ripple.style.transition = "opacity 0.2s ease-out";
      setTimeout(() => ripple.remove(), 200);
      return;
    }

    requestAnimationFrame(animate);
  };

  requestAnimationFrame(animate);
}
