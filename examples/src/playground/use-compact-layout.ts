import { useSyncExternalStore } from "react";

const phoneQuery = "(max-width: 640px)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(phoneQuery);

  query.addEventListener("change", onChange);

  return () => query.removeEventListener("change", onChange);
}

/** True on phones, where SVG charts need a smaller drawing and legends go below the chart. */
export function useCompactLayout() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(phoneQuery).matches);
}
