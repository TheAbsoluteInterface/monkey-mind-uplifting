const $ = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (n) => Math.max(0, Math.min(1, n));
const mix = (a, b, t) => a + (b - a) * t;
function ease(t) {
  t = clamp(t);
  return t * t * (3 - 2 * t);
}
let seed = 19;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const menu = $(".menu"),
  nav = $("nav");
function toggleMenu(open) {
  menu.setAttribute("aria-expanded", open);
  nav.classList.toggle("open", open);
}
menu.onclick = () => toggleMenu(!nav.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    toggleMenu(false);
    menu.focus();
  }
});

// A quiet, slowly beating chord. No audio context exists until a user opts in.
let audio, gain;
const sound = $(".sound");
sound.onclick = () => {
  const play = sound.getAttribute("aria-pressed") !== "true";
  if (!audio) {
    audio = new AudioContext();
    gain = audio.createGain();
    gain.gain.value = 0;
    gain.connect(audio.destination);
    for (const f of [110, 164.81, 220, 220.18, 277.18, 329.63, 493.88]) {
      const osc = audio.createOscillator(),
        amp = audio.createGain();
      osc.frequency.value = f;
      amp.gain.value = 5 / f;
      osc.connect(amp).connect(gain);
      osc.start();
    }
  }
  audio.resume();
  gain.gain.setTargetAtTime(play ? 0.65 : 0, audio.currentTime, 0.16);
  sound.setAttribute("aria-pressed", play);
  sound.title = play ? "Turn sound off" : "Turn sound on";
};

const hero = $("#hero"),
  concept = $("#concept"),
  model = $("#model"),
  support = $("#support");
const [mesh, human, monkey, waves] = all("canvas");
const links = all("nav a"),
  chapters = links.map((a) => $(a.hash)),
  stages = all(".steps button");
const captions = [
  $(".caption").textContent,
  "Blue dots represent a tool that compares a monkey’s observations with patterns in a much larger record.",
  "The model now has access to more information. Could the monkey use it to find fruit when a familiar tree is bare?",
];
const shortScreen = matchMedia("(max-height:600px) and (min-width:711px)");
let selected = 0;
function distance(section) {
  return Math.max(
    1,
    section.offsetHeight - section.firstElementChild.offsetHeight,
  );
}
stages.forEach(
  (btn, i) =>
    (btn.onclick = () => {
      if (shortScreen.matches) {
        selected = i;
        dirty = true;
        return;
      }
      window.scrollTo({
        top: model.offsetTop + distance(model) * [0, 0.485, 0.91][i],
        behavior: reduced.matches ? "instant" : "smooth",
      });
    }),
);
let scene = -1,
  stage = -1,
  dirty = true;
function updateStage(p) {
  const i = p < 0.24 ? 0 : p < 0.7 ? 1 : 2;
  if (i === stage) return;
  stage = i;
  stages.forEach((b, k) => b.setAttribute("aria-pressed", i === k));
  $("#monkeyLabel").textContent = i ? "Monkey brain + AI" : "Monkey brain";
  $(".caption").textContent = captions[i];
}
const [nodes, edges] = await fetch("assets/nodes.json").then((r) => r.json());
const specks = Array.from({ length: 650 }, () => [
  random() * 850 - 155,
  random() * 640 - 50,
  random(),
  random() * 6.28,
]);
const pulse = new Set([
  1, 4, 7, 9, 13, 16, 20, 22, 24, 26, 30, 32, 35, 38, 39, 52, 54,
]);
const route = [
  39, 38, 37, 36, 35, 34, 33, 32, 31, 4, 13, 12, 11, 10, 9, 24, 53,
];
const halo = document.createElement("canvas");
halo.width = halo.height = 100;
const gl = halo.getContext("2d"),
  rad = gl.createRadialGradient(50, 50, 0, 50, 50, 50);
for (const [offset, color] of [
  [0, "#eaffff"],
  [0.086, "#66ffdfba"],
  [0.3, "#18fac67a"],
  [1, "#03e7ba00"],
])
  rad.addColorStop(offset, color);
gl.fillStyle = rad;
gl.fillRect(0, 0, 100, 100);
function dot(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
function line(ctx, x, y, a, b) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(a, b);
  ctx.stroke();
}
function drawMesh(t, scroll) {
  const ctx = mesh.getContext("2d");
  const k = mesh.width / 875;
  ctx.setTransform(k, 0, 0, k, k * 175, k * 70);
  ctx.clearRect(-175, -70, 875, 770);
  ctx.fillStyle = "#96ffe3";
  for (const [x, y, r, phase] of specks) {
    const light = clamp((x + 70) / 180) * clamp((630 - y) / 290);
    ctx.globalAlpha = (0.45 + 0.35 * Math.sin(t * 0.71 + phase)) * light * r;
    dot(
      ctx,
      x + 6 * Math.sin(t * 0.25 + phase),
      y + 8 * Math.sin(phase + t * 0.4) - scroll * 66 * r,
      0.37 + r * 0.94,
    );
  }
  // Fine registration arcs behind the neural mesh.
  ctx.save();
  ctx.translate(339, 183);
  ctx.rotate(0.046 * Math.sin(t * 0.25));
  ctx.strokeStyle = "#8ffce7";
  ctx.lineWidth = 0.7;
  for (const [r, a, b, opacity] of [
    [197, 3.05, 6.51, 0.28],
    [201, 3.95, 4.59, 0.6],
    [211, 4.98, 5.73, 0.36],
    [167, 2.62, 5.87, 0.23],
    [252, 5.65, 6.83, 0.2],
  ]) {
    ctx.globalAlpha = opacity;
    ctx.beginPath();
    ctx.arc(0, 0, r, a, b);
    ctx.stroke();
  }
  for (let i = 0; i < 103; i++) {
    let a = 3.21 + i * 0.029;
    ctx.globalAlpha = i % 6 === 0 ? 0.83 : 0.45;
    let r = i % 6 === 0 ? 211 : 206;
    line(
      ctx,
      201 * Math.cos(a),
      201 * Math.sin(a),
      r * Math.cos(a),
      r * Math.sin(a),
    );
  }
  ctx.restore();
  ctx.strokeStyle = "#91fce4";
  ctx.lineWidth = 0.78;
  for (const [x, y] of [
    [96, 90],
    [539, 8],
    [603, 350],
    [55, 515],
    [55, 245],
    [640, 101],
  ]) {
    ctx.globalAlpha = 0.7;
    line(ctx, x - 4, y, x + 4, y);
    line(ctx, x, y - 4, x, y + 4);
  }
  const pts = nodes.map(([x, y], i) => {
    const sway = i === 39 ? 0 : (i < 24 ? 2 : 6) + scroll * 12;
    return [
      x + Math.sin(t * 0.34 + i) * sway,
      y + sway * Math.cos(t * 0.47 + i * 1.1),
    ];
  });
  ctx.strokeStyle = "#6effd8";
  ctx.lineWidth = 0.72;
  for (const [i, j] of edges) {
    ctx.globalAlpha =
      (i < 23 ? 0.43 : i < 42 ? 0.29 : 0.12) *
      (1 + 0.32 * Math.sin(i + t * 0.74));
    line(ctx, ...pts[i], ...pts[j]);
  }
  pts.forEach(([x, y], i) => {
    const beat = 0.79 + Math.sin(i + t * 1.6) * 0.21;
    const r = pulse.has(i) ? 2.8 : 1.35;
    ctx.globalAlpha = beat * (i > 41 ? 0.55 : 1);
    let radius = r * 6.8;
    ctx.drawImage(halo, x - radius, y - radius, radius * 2, radius * 2);
    ctx.fillStyle = "#a2ffe8";
    dot(ctx, x, y, r * beat);
    if ([4, 13, 24, 39].includes(i)) {
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.arc(x, y, r * 3.3, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  ctx.globalAlpha = 1;
  for (let i = 0; i < 3; i++) {
    const offset = (t * 1.95 + i * 5.2) % (route.length - 1);
    let q = Math.floor(offset),
      f = offset - q;
    const a = pts[route[q]],
      b = pts[route[q + 1]],
      x = mix(a[0], b[0], f),
      y = mix(a[1], b[1], f);
    ctx.drawImage(halo, x - 22, y - 22, 44, 44);
    dot(ctx, x, y, 1.95);
  }
}

// Each row is an inclusive range of dots on the right. Reflect the rows
// across an empty center column to show the two hemispheres from the front.
const humanRows = [
  [1, 3],
  [1, 5],
  [1, 7],
  [1, 8],
  [1, 9],
  [1, 9],
  [1, 10],
  [1, 10],
  [1, 10],
  [1, 10],
  [1, 10],
  [1, 9],
  [1, 9],
  [3, 8],
  [4, 7],
  [5, 6],
];
const macaqueRows = [
  [1, 2],
  [1, 4],
  [1, 5],
  [1, 6],
  [1, 7],
  [1, 7],
  [1, 7],
  [3, 7],
  [4, 6],
  [4, 5],
];
// Use a separate contour for the thick macaque shell. A simple expansion
// would close the central gap and erase its characteristic lower arch.
const augmentedMacaqueRows = [
  [2, 4],
  [1, 6],
  [1, 8],
  [1, 9],
  [1, 10],
  [1, 10],
  [1, 11],
  [1, 11],
  [1, 11],
  [1, 11],
  [1, 11],
  [1, 11],
  [2, 10],
  [3, 10],
  [4, 9],
  [4, 8],
  [5, 7],
  [6, 7],
];
function silhouette(rows, pitch, outer) {
  const layers = Array.from({ length: outer ? 5 : 2 }, () => []);
  const extent = outer ? 4 : 1;
  const center = (rows.length - 1) / 2;
  for (let row = -extent; row < rows.length + extent; row++) {
    const [start, end] = outer ? outer[row + extent] : [1, 11];
    for (let col = start; col <= end; col++) {
      // Distance to the nearest biological dot determines the arrival wave.
      const distance = Math.min(
        ...rows.map(([lo, hi], i) =>
          Math.hypot(row - i, Math.max(0, lo - col, col - hi)),
        ),
      );
      if (!outer && distance > 1) continue;
      const layer = Math.min(extent, Math.round(distance));
      const y = (row - center) * pitch;
      // Slightly taper the central cleft away from the crown.
      const x = (col - (row > 0 && row < rows.length - 2 ? 0.14 : 0)) * pitch;
      layers[layer].push([-x, y], [x, y]);
    }
  }
  return { layers, pitch };
}
const humanShape = silhouette(humanRows, 18);
const macaqueShape = silhouette(macaqueRows, 23, augmentedMacaqueRows);
const aiColor = getComputedStyle(document.documentElement)
  .getPropertyValue("--blue")
  .trim();
const pointer = $(".pointer");
function drawBrains(canvas, t, p, isMonkey) {
  const c = canvas.getContext("2d"),
    w = canvas.width,
    h = canvas.height;
  c.clearRect(0, 0, w, h);
  const unit = Math.min(w / 1280, h / 438);
  const growth = ease((p - 0.18) / 0.68);
  const breathe = 1 + 0.006 * Math.sin(t * 1.5);
  for (const side of [0, 1]) {
    const small = side && isMonkey;
    const { layers, pitch } = small ? macaqueShape : humanShape;
    const cx = w * (side ? 0.75 : 0.25),
      cy = h / 2;
    const size = unit * breathe * (small ? mix(0.58, 0.965, growth) : 1);
    const radius = pitch * 0.338 * size;
    for (const [x, y] of layers[0]) {
      const tint = side
        ? ease((p - 0.13 - ((y + 130) / 260) * 0.17) / 0.27)
        : 0;
      c.fillStyle = `rgb(${Math.round(mix(180, 87, tint))},${Math.round(mix(189, 237, tint))},${Math.round(mix(191, 165, tint))})`;
      dot(c, cx + x * size, cy + y * size, radius);
    }
    if (!side) continue;
    c.fillStyle = aiColor;
    for (let i = 1; i < layers.length; i++) {
      const start = small ? 0.075 + (i - 1) * 0.16 : 0.015;
      for (const [x, y] of layers[i]) {
        const delay = 0.15 * clamp((y + 185) / 370);
        const arrival = ease((p - start - delay) / 0.19);
        if (!arrival) continue;
        const drift = 1 - arrival;
        c.globalAlpha = arrival;
        dot(
          c,
          cx + (x * (1 + 0.18 * drift) + Math.sign(x) * 20 * drift) * size,
          cy + y * (1 + 0.22 * drift) * size,
          radius * (0.6 + 0.4 * arrival),
        );
      }
    }
    c.globalAlpha = 1;
  }
  if (!isMonkey) pointer.style.opacity = ease((p - 0.19) / 0.15);
}
function drawWaves(t) {
  const c = waves.getContext("2d"),
    w = waves.width,
    h = waves.height;
  c.clearRect(0, 0, w, h);
  c.fillStyle = "#5df9cb";
  for (let i = 0; i < 24; i++)
    for (let j = 0; j <= 220; j++) {
      const x = j / 220,
        h1 =
          0.85 +
          0.098 * Math.sin(x * 6 + t * 0.25 + i * 0.045) -
          0.21 * Math.cos(x * 6.28 + i * 0.032) +
          0.004 * i;
      c.globalAlpha =
        (0.23 + 0.16 * Math.sin(i * 0.45 + t * 0.5)) * Math.abs(1 - 2 * x);
      dot(c, x * w, h1 * h, Math.max(1, w / 1480));
    }
}
function resize() {
  for (const canvas of [mesh, human, monkey, waves]) {
    const ratio = Math.min(
      devicePixelRatio * 1.3,
      2.5,
      2300 / canvas.clientWidth,
    );
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
  }
  // Point to the upper-right AI dot at all canvas aspect ratios.
  const unit = Math.min(human.clientWidth / 1280, human.clientHeight / 438);
  pointer.style.left = `${human.clientWidth * 0.75 + 165 * unit}px`;
  pointer.style.top = `${human.offsetTop + human.clientHeight / 2 - 102 * unit}px`;
  dirty = true;
}
new ResizeObserver(resize).observe(document.body);
resize();
window.addEventListener("resize", resize);
window.addEventListener("scroll", () => (dirty = true), { passive: true });
reduced.addEventListener("change", () => (dirty = true));
let last = -100;
function frame(time) {
  requestAnimationFrame(frame);
  if (!dirty && (reduced.matches || time - last < 32)) return;
  dirty = false;
  last = time;
  const t = reduced.matches ? 0 : time / 1000;
  const active = chapters.findLastIndex(
    (a) => a.getBoundingClientRect().top < innerHeight * 0.33,
  );
  if (active !== scene) {
    scene = active;
    links.forEach((a, i) =>
      i === scene
        ? a.setAttribute("aria-current", "location")
        : a.removeAttribute("aria-current"),
    );
  }
  const visible = (a) =>
    a.getBoundingClientRect().bottom > 0 &&
    a.getBoundingClientRect().top < innerHeight;
  if (visible(hero))
    drawMesh(t, reduced.matches ? 0 : clamp(scrollY / innerHeight));
  if (visible(concept)) {
    const p = clamp(
      (scrollY - concept.offsetTop + innerHeight * 0.38) /
        (distance(concept) + innerHeight * 0.38),
    );
    drawBrains(
      human,
      t,
      reduced.matches || shortScreen.matches ? 1 : clamp(p * 1.6),
      false,
    );
  }
  if (visible(model)) {
    const p = shortScreen.matches
      ? selected / 2
      : clamp((scrollY - model.offsetTop) / distance(model));
    updateStage(p);
    drawBrains(monkey, t, reduced.matches ? [0, 0.5, 1][stage] : p, true);
  }
  if (visible(support)) drawWaves(t);
}
requestAnimationFrame(frame);
