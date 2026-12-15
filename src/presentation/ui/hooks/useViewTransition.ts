import { useEffect, useState } from "react";

/**
 * Delays the "visible" flag so a view can animate in on mount.
 */
export function useViewTransition(delay = 50): boolean {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return visible;
}
