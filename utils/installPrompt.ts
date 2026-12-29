/** Sent by Chrome, Edge and other Chromium browsers when the app can be installed. */
interface InstallPromptEvent extends Event {
  prompt(): Promise<unknown>;
}

let promptEvent: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function setPromptEvent(event: InstallPromptEvent | null) {
  promptEvent = event;
  listeners.forEach((listener) => listener());
}

// The event fires once, early, on whichever page loads first, so listen from the start and keep it.
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    setPromptEvent(event as InstallPromptEvent);
  });
  window.addEventListener("appinstalled", () => setPromptEvent(null));
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** How this browser can install the app, or null when it can't or already has. */
export function getInstallMethod() {
  if (promptEvent) return "prompt";
  // iPads report themselves as Macs, but Macs have no touch screen.
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  return ios && !window.matchMedia("(display-mode: standalone)").matches ? "ios" : null;
}

/** Opens the browser's own install dialog. Each event works once; the browser sends another if it's dismissed. */
export function promptInstall() {
  const event = promptEvent;
  setPromptEvent(null);
  return event?.prompt();
}
