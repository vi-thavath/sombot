// Each occasion's falling (or rising, or bursting) effect: snowflakes, petals and hearts,
// mimosa, confetti, fireworks. It sits behind the envelope, then in front of the letter.
// Speeds are in px per second so the motion is the same at 60 Hz and 120 Hz.

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function heart(c, s) {
  c.beginPath();
  c.moveTo(0, -s * 0.15);
  c.bezierCurveTo(0, -s * 0.5, -s * 0.5, -s * 0.5, -s * 0.5, -s * 0.15);
  c.bezierCurveTo(-s * 0.5, s * 0.1, 0, s * 0.3, 0, s * 0.5);
  c.bezierCurveTo(0, s * 0.3, s * 0.5, s * 0.1, s * 0.5, -s * 0.15);
  c.bezierCurveTo(s * 0.5, -s * 0.5, 0, -s * 0.5, 0, -s * 0.15);
  c.fill();
}

function star(c, s) {
  c.beginPath();
  c.moveTo(0, -s);
  c.quadraticCurveTo(0, 0, s, 0);
  c.quadraticCurveTo(0, 0, 0, s);
  c.quadraticCurveTo(0, 0, -s, 0);
  c.quadraticCurveTo(0, 0, 0, -s);
  c.fill();
}

// A six-armed snowflake, stroked, with a pair of twigs on each arm.
function snowflake(c, s, color) {
  c.strokeStyle = color;
  c.lineWidth = Math.max(1, s * 0.16);
  c.lineCap = "round";
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3, ca = Math.cos(a), sa = Math.sin(a);
    c.moveTo(0, 0);
    c.lineTo(ca * s, sa * s);
    const bx = ca * s * 0.55, by = sa * s * 0.55, tw = s * 0.32;
    for (const side of [-1, 1]) {
      const b = a + side * 0.75;
      c.moveTo(bx, by);
      c.lineTo(bx + Math.cos(b) * tw, by + Math.sin(b) * tw);
    }
  }
  c.stroke();
}

// A small sunflower: a ring of yellow petals around a brown centre.
function sunflower(c, s) {
  c.fillStyle = "#ffc21a";
  for (let i = 0; i < 10; i++) {
    c.save();
    c.rotate((i * Math.PI) / 5);
    c.beginPath();
    c.ellipse(0, -s * 0.62, s * 0.2, s * 0.42, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  c.fillStyle = "#6b3e1e";
  c.beginPath(); c.arc(0, 0, s * 0.36, 0, Math.PI * 2); c.fill();
}

// A strawberry: bright red body with a thin light outline (so it shows on a red background
// as well as on the white letter), green crown, a few seeds.
function strawberry(c, s) {
  c.fillStyle = "#ff3d52";
  c.strokeStyle = "rgba(255, 255, 255, 0.7)";
  c.lineWidth = Math.max(1, s * 0.08);
  c.beginPath();
  c.moveTo(0, s);
  c.bezierCurveTo(-s * 1.1, s * 0.3, -s * 0.85, -s * 0.7, 0, -s * 0.5);
  c.bezierCurveTo(s * 0.85, -s * 0.7, s * 1.1, s * 0.3, 0, s);
  c.fill();
  c.stroke();
  c.fillStyle = "#4caf50";
  for (const a of [-0.9, 0, 0.9]) {
    c.save(); c.translate(0, -s * 0.55); c.rotate(a);
    c.beginPath(); c.ellipse(0, -s * 0.22, s * 0.13, s * 0.3, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  c.fillStyle = "#ffe08a";
  for (const [x, y] of [[-0.3, 0], [0.3, 0], [0, 0.35], [-0.18, 0.6], [0.18, 0.6], [0, -0.2]]) {
    c.beginPath(); c.arc(x * s, y * s, Math.max(0.7, s * 0.06), 0, Math.PI * 2); c.fill();
  }
}

// amount scales how many of each kind fill the screen.
const KINDS = {
  snow: {
    amount: 2.2,
    spawn: (w, h, top) => ({ x: rand(0, w), y: top ? -16 : rand(0, h), vy: rand(24, 60), size: rand(3, 13), alpha: rand(0.7, 1), spin: rand(-0.6, 0.6) }),
    draw(c, p) {
      if (p.size > 5) return snowflake(c, p.size, p.color); // the bigger ones are real flakes
      c.beginPath(); c.arc(0, 0, p.size * 0.6, 0, Math.PI * 2); c.fill();
    },
  },
  // Wedding anniversary: rose petals fluttering down, with small gold hearts and sparkles.
  wedding: {
    amount: 1.1,
    spawn: (w, h, top) => {
      const shape = pick(["petal", "petal", "petal", "heart", "spark"]);
      return { x: rand(0, w), y: top ? -18 : rand(0, h), vy: rand(20, 46), shape,
        size: shape === "petal" ? rand(7, 12) : shape === "heart" ? rand(10, 16) : rand(4, 8), alpha: rand(0.7, 1),
        ...(shape === "heart" ? { rot: rand(-0.3, 0.3), spin: 0 } : {}) };
    },
    draw(c, p, t) {
      if (p.shape === "heart") return heart(c, p.size);
      if (p.shape === "spark") { c.globalAlpha *= 0.55 + 0.45 * Math.sin(t * 2.4 + p.phase); return star(c, p.size); }
      c.scale(Math.cos(t * 2 + p.phase), 1); // a petal turning as it falls
      c.beginPath(); c.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2); c.fill();
    },
  },
  // Birthday (her favourites): sunflower petals turning as they fall, little sunflowers, strawberries.
  sunflowers: {
    amount: 1.2, // fewer, because each one is big
    spawn: (w, h, top) => {
      const shape = pick(["flower", "flower", "berry", "berry", "petal"]);
      return { x: rand(0, w), y: top ? -26 : rand(0, h), vy: rand(26, 54), shape, alpha: rand(0.85, 1),
        size: shape === "petal" ? rand(6, 10) : shape === "flower" ? rand(12, 20) : rand(10, 16),
        ...(shape === "berry" ? { rot: rand(-0.4, 0.4), spin: rand(-0.3, 0.3) } : {}) };
    },
    draw(c, p, t) {
      if (p.shape === "flower") return sunflower(c, p.size);
      if (p.shape === "berry") return strawberry(c, p.size);
      c.scale(Math.cos(t * 2 + p.phase), 1); // a petal turning as it falls
      c.beginPath(); c.ellipse(0, 0, p.size * 0.45, p.size, 0, 0, Math.PI * 2); c.fill();
    },
  },
  hearts: {
    amount: 1,
    spawn: (w, h, top) => ({ x: rand(0, w), y: top ? h + 26 : rand(0, h), vy: -rand(18, 45), size: rand(12, 24), alpha: rand(0.45, 0.9), rot: rand(-0.3, 0.3), spin: 0 }),
    draw(c, p) { heart(c, p.size); },
  },
  sparkles: {
    spawn: (w, h, top) => ({ x: rand(0, w), y: top ? h + 10 : rand(0, h), vy: -rand(6, 16), size: rand(2, 6), alpha: rand(0.4, 1) }),
    draw(c, p, t) { c.globalAlpha *= 0.55 + 0.45 * Math.sin(t * 2.2 + p.phase); star(c, p.size); },
  },
  petals: {
    amount: 1.1,
    spawn: (w, h, top) => ({ x: rand(0, w), y: top ? -14 : rand(0, h), vy: rand(22, 48), size: rand(4.5, 9), alpha: rand(0.7, 1), round: Math.random() < 0.65 }),
    draw(c, p) {
      c.beginPath();
      if (p.round) c.arc(0, 0, p.size, 0, Math.PI * 2); // mimosa puff
      else c.ellipse(0, 0, p.size * 1.6, p.size * 0.7, 0, 0, Math.PI * 2); // petal
      c.fill();
    },
  },
  // New Year: gold and silver stars and confetti falling, and a firework bursting every half
  // second or so (a show while the letter opens).
  fireworks: {
    amount: 1,
    show: true,
    showEvery: [0.35, 0.8],
    gravity: 55,
    burstCount: 72,
    burstSpeed: [90, 290],
    burstSize: [2.4, 4],
    burstShape: "spark",
    spawn: (w, h, top) => {
      const shape = pick(["star", "star", "confetti"]);
      return { x: rand(0, w), y: top ? -16 : rand(0, h), vy: rand(26, 56), shape, alpha: rand(0.75, 1),
        size: shape === "star" ? rand(6, 11) : rand(6, 10) };
    },
    draw(c, p, t) {
      if (p.shape === "spark") { c.beginPath(); c.arc(0, 0, p.size, 0, Math.PI * 2); return c.fill(); }
      if (p.shape === "star") { c.globalAlpha *= 0.65 + 0.35 * Math.sin(t * 3 + p.phase); return star(c, p.size); }
      c.scale(1, Math.cos(t * 3 + p.phase)); c.fillRect(-p.size / 2, -p.size, p.size, p.size * 2);
    },
  },
  // Celebration: big multicolour confetti with gold stars.
  confetti: {
    amount: 1.5,
    spawn: (w, h, top) => ({ x: rand(0, w), y: top ? -18 : rand(0, h), vy: rand(40, 90), size: rand(7, 13), alpha: rand(0.8, 1), star: Math.random() < 0.2 }),
    draw(c, p, t) {
      if (p.star) { c.fillStyle = "#ffd23f"; return star(c, p.size * 0.8); }
      c.scale(1, Math.cos(t * 3 + p.phase)); c.fillRect(-p.size / 2, -p.size, p.size, p.size * 2);
    },
  },
};

export function startParticles(canvas, kindName, colors) {
  const kind = KINDS[kindName] || KINDS.confetti;
  const c = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 0, h = 0, raf = 0, last = performance.now();
  let flakes = [];
  let bursts = [];
  // base: the ambient count for this screen size. density scales it (lower while she reads);
  // a rush fills the screen for a few seconds as the letter opens.
  let base = 0, density = 1, rushUntil = 0, front = false;
  const rushing = () => performance.now() < rushUntil;
  const amount = kind.amount ?? 1;
  const want = () => (rushing() ? Math.max(120, base * 4) * amount : Math.round(base * amount * density * (reduced ? 0.6 : 1)));
  // With "reduce motion" on, the effect still drifts, just slowly; flurry, bursts and fireworks are skipped.
  const speed = reduced ? 0.45 : 1;

  // A kind's spawn() may override the defaults (hearts stay upright).
  const make = (top) => Object.assign({
    color: pick(colors), phase: rand(0, Math.PI * 2), sway: rand(8, 26), rot: rand(0, Math.PI * 2), spin: rand(-1.5, 1.5),
    born: performance.now() / 1000,
  }, kind.spawn(w, h, top));

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth;
    h = innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    base = Math.min(110, Math.round((w * h) / 8000)); // ~36 on a phone: plenty, still not a blizzard
    flakes = Array.from({ length: want() }, () => make(false));
  }

  function drawOne(p, t, x, y) {
    c.save();
    c.translate(x, y);
    c.rotate(p.rot);
    c.globalAlpha = p.alpha * 0.8 * Math.min(1, (t - p.born) / 0.6) * (p.fade ?? 1); // fade in and out, never pop
    c.fillStyle = p.color;
    if (front) { // over the white letter, a faint shadow keeps white snow and confetti visible
      c.shadowColor = "rgba(0, 0, 0, 0.22)";
      c.shadowBlur = 3;
      c.shadowOffsetY = 1;
    }
    kind.draw(c, p, t);
    c.restore();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;
    c.clearRect(0, 0, w, h);
    for (let i = flakes.length - 1; i >= 0; i--) {
      const p = flakes[i];
      p.y += p.vy * dt * speed;
      p.rot += p.spin * dt * speed;
      if (p.y > h + 20 || p.y < -30) {
        if (flakes.length > want()) { flakes.splice(i, 1); continue; } // thinning out after a rush
        flakes[i] = make(true);
      }
      const q = flakes[i];
      drawOne(q, t, q.x + Math.sin(t * 0.8 * speed + q.phase) * q.sway, q.y);
    }
    if (flakes.length < want()) flakes.push(make(true)); // trickle in from the edge
    // After a rush, the surplus fades out over ~1.5 s instead of lingering until it drifts away.
    const surplus = flakes.length - want();
    for (let i = flakes.length - 1, n = 0; n < surplus; i--, n++) {
      const p = flakes[i];
      p.fade = (p.fade ?? 1) - dt / 1.5;
      if (p.fade <= 0) flakes.splice(i, 1);
    }
    if (kind.show && !reduced && (nextShow -= dt) <= 0) {
      const [lo, hi] = kind.showEvery || [1.4, 2.6];
      nextShow = rushing() ? rand(0.12, 0.3) : rand(lo, hi);
      spray(rand(w * 0.15, w * 0.85), rand(h * 0.08, h * 0.45));
    }
    bursts = bursts.filter((p) => (p.life -= dt) > 0);
    for (const p of bursts) {
      p.vy += (kind.gravity ?? 260) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * 4 * dt;
      p.alpha = Math.min(1, p.life);
      drawOne(p, t, p.x, p.y);
    }
    raf = requestAnimationFrame(frame);
  }

  function spray(x, y) {
    const [lo, hi] = kind.burstSpeed || [140, 420];
    const lift = kind.show ? 0 : 160;
    for (let i = 0, n = kind.burstCount || 46; i < n; i++) {
      const a = rand(0, Math.PI * 2), v = rand(lo, hi);
      const extra = kind.burstSize ? { size: rand(...kind.burstSize), shape: kind.burstShape } : {};
      bursts.push(Object.assign(make(false), { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - lift, life: rand(1.1, 2) }, extra));
    }
  }

  let nextShow = 0.6;
  resize();
  addEventListener("resize", resize);
  raf = requestAnimationFrame(frame);

  return {
    burst(x, y) { // part of the opening, so it plays even with reduce motion on
      spray(x, y);
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    // The opening moment: a flurry (or a fireworks show) for `seconds`, then back to ambient.
    rush(seconds) {
      if (reduced) return;
      rushUntil = performance.now() + seconds * 1000;
      nextShow = 0;
      const extra = want() - flakes.length;
      for (let i = 0; i < extra * 0.7; i++) flakes.push(make(false)); // most appear at once, the rest drift in
    },
    setDensity(f) { density = f; },
    setFront(on) { front = on; },
    stop() { cancelAnimationFrame(raf); removeEventListener("resize", resize); },
  };
}
