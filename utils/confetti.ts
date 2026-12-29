const COLORS = ["--color-haldi", "--color-ember", "--color-mirchi", "--primary", "--foreground"];

/** One burst of paper triangles, cut like the logo. Does nothing for people who prefer reduced motion. */
export function confetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:fixed;inset:0;z-index:100;overflow:hidden;pointer-events:none";
  document.body.append(layer);

  const falls = Array.from({ length: 70 }, (_, i) => {
    const piece = document.createElement("i");
    const size = 10 + Math.random() * 14;
    piece.style.cssText = `position:absolute;left:50%;top:55%;width:${size}px;height:${size}px;background:var(${COLORS[i % COLORS.length]});clip-path:polygon(50% 0,100% 100%,0 100%)`;
    layer.append(piece);

    const x = (Math.random() - 0.5) * Math.min(window.innerWidth, 1100);
    const up = -(0.15 + Math.random() * 0.4) * window.innerHeight;
    const spin = (Math.random() - 0.5) * 1080;
    return piece.animate(
      [
        { transform: "translate(0, 0) scale(0.3)", easing: "cubic-bezier(0.1, 0.8, 0.4, 1)" },
        { transform: `translate(${x * 0.8}px, ${up}px) rotate(${spin / 2}deg)`, offset: 0.35, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)" },
        { transform: `translate(${x}px, 60vh) rotate(${spin}deg)` },
      ],
      { duration: 1600 + Math.random() * 900, fill: "forwards" },
    ).finished;
  });
  Promise.allSettled(falls).then(() => layer.remove());
}
