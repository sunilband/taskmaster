// Milliseconds of vibration, pause, vibration…
const PATTERNS = {
  tap: 8,
  success: [12, 60, 24],
  remove: 40,
  error: [40, 50, 40, 50, 40],
  complete: [15, 40, 25, 40, 60],
};

/** Buzzes the phone. Does nothing where the browser can't vibrate: iPhones, Firefox and computers. */
export function haptic(kind: keyof typeof PATTERNS) {
  navigator.vibrate?.(PATTERNS[kind]);
}

const TAPPABLE = "a, button, label, [role^=menuitem], [role=option]";

/** A light tick for every tap on a control, wherever it is. Returns the way to stop it. */
export function hapticTaps() {
  const tap = (event: PointerEvent) => {
    if (event.pointerType === "touch" && (event.target as Element).closest?.(TAPPABLE)) haptic("tap");
  };
  // pointerup never fires for a scroll. Capture, because menus stop the event on its way up.
  document.addEventListener("pointerup", tap, { capture: true, passive: true });
  return () => document.removeEventListener("pointerup", tap, { capture: true });
}
