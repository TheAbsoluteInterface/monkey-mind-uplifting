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
const [network, cortex] = await Promise.all([
  fetch("assets/nodes.json").then((r) => r.json()),
  fetch("assets/cortex.bin")
    .then((r) => r.arrayBuffer())
    .then((a) => new Uint8Array(a)),
]);
const [nodes, edges] = network;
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

// Each group of four bytes is a cortical vertex: x, y, depth and lighting.
const particles = [];
for (let i = 0; i < cortex.length; i += 4) {
  const x = (cortex[i] - 128) / 86,
    y = (cortex[i + 1] - 128) / 86,
    z = cortex[i + 2] / 69;
  const angle = Math.atan2(y, x),
    d = Math.hypot(x, y);
  particles.push({
    x,
    y,
    z,
    light: cortex[i + 3] / 255,
    a: angle,
    d,
    noise: random(),
    phase: random() * Math.PI * 2,
  });
}
// Smooth radial bounds, sampled from the same mesh, keep the shell close to the folds.
const envelope = [
  0.995, 0.981, 0.963, 0.945, 0.927, 0.909, 0.89, 0.87, 0.851, 0.833, 0.819,
  0.807, 0.793, 0.777, 0.76, 0.744, 0.73, 0.717, 0.706, 0.697, 0.693, 0.693,
  0.696, 0.701, 0.705, 0.706, 0.705, 0.7, 0.695, 0.692, 0.694, 0.702, 0.711,
  0.719, 0.723, 0.727, 0.734, 0.746, 0.759, 0.771, 0.778, 0.781, 0.783, 0.784,
  0.786, 0.788, 0.793, 0.797, 0.8, 0.799, 0.795, 0.792, 0.793, 0.799, 0.808,
  0.82, 0.834, 0.847, 0.858, 0.869, 0.883, 0.902, 0.923, 0.943, 0.96, 0.976,
  0.991, 1.005, 1.015, 1.02, 1.019, 1.011, 0.989, 0.948, 0.89, 0.826, 0.768,
  0.723, 0.688, 0.659, 0.634, 0.613, 0.596, 0.586, 0.582, 0.58, 0.579, 0.578,
  0.576, 0.573, 0.57, 0.568, 0.57, 0.579, 0.596, 0.618, 0.642, 0.667, 0.692,
  0.715, 0.733, 0.745, 0.752, 0.756, 0.759, 0.762, 0.765, 0.765, 0.76, 0.747,
  0.731, 0.72, 0.721, 0.741, 0.776, 0.82, 0.865, 0.905, 0.938, 0.966, 0.987,
  1.004, 1.016, 1.022, 1.021, 1.016, 1.011, 1.004,
];
for (const o of particles) {
  const n = (o.a / Math.PI + 1) * 64,
    j = Math.floor(n);
  o.outline = mix(envelope[j % 128], envelope[(j + 1) % 128], n - j);
}
const layers = ["#bcc4c6", "#57eda5", "#5eabff"];
function drawBrains(canvas, t, p, isMonkey) {
  const c = canvas.getContext("2d"),
    w = canvas.width,
    h = canvas.height;
  c.clearRect(0, 0, w, h);
  const unit = Math.min(w * 0.174, h * 0.462),
    cy = h * 0.506;
  const grow = isMonkey ? ease((p - 0.29) / 0.56) : ease(p * 2.6);
  const core = isMonkey ? 0.51 + 0.24 * grow : 1;
  const turn = Math.sin(t * 0.32) * 0.082;
  // Gray and green stages share the same underlying surface.
  for (let side = 0; side < 2; side++) {
    const cx = w * (side ? 0.75 : 0.25),
      size = unit * (side ? core : 1);
    const scale = isMonkey && side ? 0.88 : 1;
    const tint = side ? ease((p - 0.13) / 0.47) : 0;
    const rgb = [188 - 101 * tint, 196 + 41 * tint, 198 - 33 * tint].map(
      Math.round,
    );
    c.fillStyle = `rgb(${rgb})`;
    const limit = side && isMonkey ? 1700 : particles.length;
    for (let j = 0; j < limit; j++) {
      const o = particles[j],
        f = 0.16 + 0.66 * o.light + 0.22 * o.z;
      const x = o.x + turn * (o.z - 0.5),
        y = o.y * scale;
      const r =
        unit *
        (0.0041 + 0.0059 * o.noise + 0.0027 * o.light) *
        (side && isMonkey ? 0.91 : 1);
      c.globalAlpha = clamp(f * f + 0.135);
      dot(c, cx + x * size, cy + y * size, r);
    }
    if (!side) continue;
    const limitBlue = isMonkey ? 3650 : 1460;
    c.fillStyle = layers[2];
    for (let j = 0; j < limitBlue; j++) {
      const o = particles[j];
      const opacity = ease(
        (p - (isMonkey ? 0.08 : 0.012) - o.noise * (isMonkey ? 0.42 : 0.28)) /
          0.25,
      );
      if (opacity === 0) continue;
      const a = o.a + (1 - opacity) * 1.55 + 0.012 * Math.cos(t + o.phase);
      const big = isMonkey
        ? core + 0.014 + (0.22 + 0.4 * grow) * o.noise
        : 1.005 + 0.18 * o.noise;
      // A loose envelope preserves the projected shape without obscuring the core.

      const outline = o.outline;
      const radius =
        unit *
        (big * outline +
          (1 - opacity) * (0.41 + 0.26 * o.noise) +
          0.017 * Math.sin(o.phase + 0.9 * t));
      const px = cx + Math.cos(a) * radius,
        py = cy + Math.sin(a) * radius * (isMonkey ? 0.912 : 1);
      if (py < 2 || py > h - 2 || px < w * 0.514 || px > w * 0.995) continue;
      c.globalAlpha = opacity * (0.72 + 0.265 * Math.cos(o.phase + t * 0.8));
      dot(c, px, py, unit * (0.005 + 0.007 * o.light));
    }
    c.globalAlpha = 1;
  }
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
