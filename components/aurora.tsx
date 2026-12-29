"use client";

import { useEffect, useRef } from "react";

const VERTEX = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

// Bends the coordinates through a few sine folds, then reads one colour ramp, from smoke to flame.
const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 size;
uniform vec2 pointer;
uniform float time;
out vec4 color;

const vec3 RAMP[5] = vec3[5](
  vec3(0.06, 0.015, 0.012),
  vec3(0.17, 0.03, 0.02),
  vec3(0.45, 0.06, 0.03),
  vec3(0.76, 0.18, 0.04),
  vec3(0.95, 0.45, 0.08)
);

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  vec2 p = (uv - 0.5) * vec2(min(size.x / size.y, 1.8), 1.0) * 1.5;
  vec2 pull = uv - pointer;
  p += pull * 0.5 * exp(-dot(pull, pull) * 9.0);
  for (float i = 1.0; i < 4.0; i++) {
    p.x += 0.55 / i * sin(i * 1.7 * p.y + time * 0.35 + i * 1.3);
    p.y += 0.50 / i * cos(i * 1.4 * p.x + time * 0.28 + i * 2.1);
  }
  float heat = 0.5 + 0.5 * sin(p.x * 1.3 + p.y * 1.7);
  // Cooler on the left, where the text sits, and on tall screens, where it runs edge to edge.
  float calm = mix(0.45, 1.0, smoothstep(0.1, 0.9, uv.x)) * mix(0.58, 1.0, smoothstep(0.7, 1.4, size.x / size.y));
  float t = pow(heat, 1.6) * calm * 4.0;
  int i = int(min(t, 3.0));
  vec3 c = mix(RAMP[i], RAMP[i + 1], smoothstep(0.0, 1.0, t - float(i)));
  color = vec4(c * (1.0 + 0.2 * sin(p.x * 3.0 - p.y * 2.0)), 1.0);
}`;

/** The moving gradient behind every page. Until WebGL draws, or without it, the CSS gradient shows. */
export function Aurora() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;

    // Glass lights up where the pointer is.
    const glare = (event: PointerEvent) => {
      const glass = (event.target as Element).closest?.<HTMLElement>(".glass");
      if (!glass) return;
      const box = glass.getBoundingClientRect();
      glass.style.setProperty("--x", `${event.clientX - box.left}px`);
      glass.style.setProperty("--y", `${event.clientY - box.top}px`);
    };
    window.addEventListener("pointermove", glare, { passive: true });
    const stopDrawing = draw(canvas);
    return () => {
      window.removeEventListener("pointermove", glare);
      stopDrawing?.();
    };
  }, []);

  return (
    <div className="aurora fixed inset-0 -z-20" aria-hidden="true">
      <canvas ref={ref} className="size-full opacity-0 transition-opacity duration-700" />
    </div>
  );
}

function draw(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false, powerPreference: "low-power" });
  if (!gl) return;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  // One triangle that covers the screen.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const size = gl.getUniformLocation(program, "size");
  const pointer = gl.getUniformLocation(program, "pointer");
  const time = gl.getUniformLocation(program, "time");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const target = [0.5, 0.5];
  const eased = [0.5, 0.5];
  let frame = 0;
  let last = -Infinity;

  const paint = (now: number) => {
    eased.forEach((value, i) => (eased[i] = value + (target[i] - value) * 0.06));
    gl.uniform2f(size, canvas.width, canvas.height);
    gl.uniform2f(pointer, eased[0], eased[1]);
    gl.uniform1f(time, still.matches ? 4 : 4 + now / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.style.opacity = "1";
  };
  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    // 30 frames a second is plenty for something this slow, and halves the work.
    if (now - last < 32) return;
    last = now;
    paint(now);
  };
  const start = () => {
    cancelAnimationFrame(frame);
    if (still.matches) paint(0);
    else frame = requestAnimationFrame(loop);
  };
  const resize = () => {
    // A soft gradient needs few pixels: draw it small and let the browser stretch it.
    canvas.width = Math.max(1, Math.round(window.innerWidth / 5));
    canvas.height = Math.max(1, Math.round(window.innerHeight / 5));
    gl.viewport(0, 0, canvas.width, canvas.height);
    paint(last > 0 ? last : 0);
  };
  const move = (event: PointerEvent) => {
    target[0] = event.clientX / window.innerWidth;
    target[1] = 1 - event.clientY / window.innerHeight;
  };

  resize();
  start();
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", move, { passive: true });
  still.addEventListener("change", start);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", move);
    still.removeEventListener("change", start);
  };
}
