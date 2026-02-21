'use strict';

// ─── Utility ──────────────────────────────────────────────────────────────────
function rand(min, max) { return min + Math.random() * (max - min); }
function randInt(min, max) { return Math.floor(rand(min, max + 1)); }

// ─── Canvas ───────────────────────────────────────────────────────────────────
const canvas = document.getElementById('canvas');
const ctx    = canvas.getContext('2d');

function resize() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

// ─── Effects config ───────────────────────────────────────────────────────────
const EFFECTS = [
  'Water Ripples',
  'Rainbow Trail',
  'Floating Numbers',
  'Sparkles',
  'Emoji Explosion',
  'Gravity Particles',
  'Confetti',
  'Fireworks Burst',
  'Neon Pulse',
  'Smoke Puffs',
  'Ink Splatter',
  'Crystal Polygons',
  'Orbital Rings',
];

// Per-effect fill alpha for the "clear" step.
// Values < 1 create a ghost trail (old frames bleed through).
// 1 = full clear each frame (crisp, no trail).
const TRAIL_ALPHA = [1, 0.15, 1, 0.2, 1, 1, 1, 0.12, 1, 0.06, 1, 1, 0.18];

let effectIndex = 0;

const effectNameEl = document.getElementById('effect-name');
const hintEl       = document.getElementById('hint');

hintEl.textContent = ('ontouchstart' in window) ? 'tap to switch' : 'click to switch';

// ─── Particle pool ────────────────────────────────────────────────────────────
const MAX_P   = 30;
let particles = [];

function addParticle(p) {
  if (particles.length >= MAX_P) particles.shift(); // evict oldest
  particles.push(p);
}

// ─── Shared state ─────────────────────────────────────────────────────────────
let hue = 0; // rolling hue for rainbow / gravity

// ─── Spawn: Rainbow Trail ─────────────────────────────────────────────────────
function spawnRainbow(x, y) {
  hue = (hue + 5) % 360;
  for (let i = 0; i < 2; i++) {
    addParticle({
      kind:     'circle',
      x:        x + rand(-6, 6),
      y:        y + rand(-6, 6),
      vx:       rand(-1, 1),
      vy:       rand(-1, 1),
      radius:   rand(5, 9),
      color:    `hsl(${(hue + i * 30) % 360}, 100%, 60%)`,
      frame:    0,
      maxFrame: rand(40, 60),
    });
  }
}

// ─── Spawn: Floating Numbers ──────────────────────────────────────────────────
function spawnNumbers(x, y) {
  addParticle({
    kind:     'text',
    x,
    y,
    vx:       rand(-0.5, 0.5),
    vy:       rand(-2, -1),
    text:     String(randInt(0, 9)),
    fontSize: randInt(14, 26),
    color:    `hsl(${rand(0, 360)}, 80%, 70%)`,
    frame:    0,
    maxFrame: rand(50, 70),
  });
}

// ─── Spawn: Sparkles ──────────────────────────────────────────────────────────
function spawnSparkles(x, y) {
  for (let i = 0; i < 2; i++) {
    const angle = rand(0, Math.PI * 2);
    const speed = rand(0.5, 2);
    addParticle({
      kind:     'sparkle',
      x:        x + rand(-8, 8),
      y:        y + rand(-8, 8),
      vx:       Math.cos(angle) * speed,
      vy:       Math.sin(angle) * speed,
      size:     rand(4, 8),
      color:    `hsl(${rand(40, 80)}, 100%, 80%)`,
      frame:    0,
      maxFrame: rand(30, 50),
    });
  }
}

// ─── Spawn: Emoji Explosion ───────────────────────────────────────────────────
const EMOJIS = ['🌟', '✨', '💥', '🎉', '🔥', '🌈', '⚡', '🍀'];

function spawnEmoji(x, y) {
  for (let i = 0; i < 3; i++) {
    const angle = rand(0, Math.PI * 2);
    const speed = rand(1, 3);
    addParticle({
      kind:     'emoji',
      x,
      y,
      vx:       Math.cos(angle) * speed,
      vy:       Math.sin(angle) * speed - rand(0.5, 1.5),
      emoji:    EMOJIS[randInt(0, EMOJIS.length - 1)],
      fontSize: randInt(28, 44),
      frame:    0,
      maxFrame: rand(50, 80),
    });
  }
}

// ─── Spawn: Gravity Particles ─────────────────────────────────────────────────
function spawnGravity(x, y) {
  hue = (hue + 8) % 360;
  for (let i = 0; i < 2; i++) {
    addParticle({
      kind:     'square',
      x:        x + rand(-4, 4),
      y,
      vx:       rand(-2, 2),
      vy:       rand(-5, -2),
      gravity:  0.15,
      size:     5,
      color:    `hsl(${(hue + i * 50) % 360}, 100%, 60%)`,
      frame:    0,
      maxFrame: 100,
    });
  }
}

// ─── Spawn: Water Ripples ─────────────────────────────────────────────────────
function spawnRipple(x, y) {
  addParticle({
    kind:         'ripple',
    x, y,
    vx:           0,
    vy:           0,
    radius:       4,
    radiusGrowth: 1.5,
    color:        `hsl(${rand(180, 240)}, 80%, 70%)`,
    frame:        0,
    maxFrame:     rand(40, 60),
  });
}

// ─── Spawn: Confetti ──────────────────────────────────────────────────────────
function spawnConfetti(x, y) {
  for (let i = 0; i < 3; i++) {
    const angle = rand(0, Math.PI * 2);
    const speed = rand(1, 3);
    addParticle({
      kind:     'confetti',
      x, y,
      vx:       Math.cos(angle) * speed,
      vy:       Math.sin(angle) * speed - rand(1, 2),
      angle:    rand(0, Math.PI * 2),
      spin:     rand(0.05, 0.2) * (Math.random() < 0.5 ? 1 : -1),
      w:        rand(8, 16),
      h:        rand(4, 8),
      gravity:  0.12,
      color:    `hsl(${rand(0, 360)}, 100%, 65%)`,
      frame:    0,
      maxFrame: rand(60, 100),
    });
  }
}

// ─── Spawn: Fireworks Burst ───────────────────────────────────────────────────
function spawnFireworks(x, y) {
  hue = (hue + 15) % 360;
  const count = 12;
  const step  = (Math.PI * 2) / count;
  for (let i = 0; i < count; i++) {
    const a     = step * i;
    const speed = rand(2, 5);
    addParticle({
      kind:     'circle',
      x, y,
      vx:       Math.cos(a) * speed * (1 + rand(-0.15, 0.15)),
      vy:       Math.sin(a) * speed * (1 + rand(-0.15, 0.15)),
      radius:   rand(3, 6),
      color:    `hsl(${(hue + i * 15) % 360}, 100%, 65%)`,
      frame:    0,
      maxFrame: rand(40, 70),
    });
  }
}

// ─── Spawn: Neon Pulse ────────────────────────────────────────────────────────
function spawnPulse(x, y) {
  const baseHue = rand(0, 360);
  [0, 15].forEach(startRadius => {
    addParticle({
      kind:         'pulse',
      x, y,
      vx:           0,
      vy:           0,
      radius:       startRadius,
      radiusGrowth: 3,
      color:        `hsl(${baseHue}, 100%, 70%)`,
      frame:        0,
      maxFrame:     rand(30, 50),
    });
  });
}

// ─── Spawn: Smoke Puffs ───────────────────────────────────────────────────────
function spawnSmoke(x, y) {
  addParticle({
    kind:         'smoke',
    x:            x + rand(-10, 10),
    y,
    vx:           rand(-0.5, 0.5),
    vy:           rand(-1, -0.3),
    radius:       rand(10, 18),
    radiusGrowth: 0.4,
    color:        'hsl(0, 0%, 90%)',
    frame:        0,
    maxFrame:     rand(60, 100),
  });
}

// ─── Spawn: Ink Splatter ──────────────────────────────────────────────────────
function spawnSplat(x, y) {
  for (let i = 0; i < 3; i++) {
    const angle = rand(0, Math.PI * 2);
    const speed = rand(1, 4);
    addParticle({
      kind:     'splat',
      x, y,
      vx:       Math.cos(angle) * speed,
      vy:       Math.sin(angle) * speed,
      angle,
      longR:    rand(8, 16),
      shortR:   rand(3, 6),
      color:    `hsl(${rand(0, 360)}, 80%, 50%)`,
      frame:    0,
      maxFrame: rand(30, 60),
    });
  }
}

// ─── Spawn: Crystal Polygons ──────────────────────────────────────────────────
function spawnPolygon(x, y) {
  for (let i = 0; i < 2; i++) {
    const angle = rand(0, Math.PI * 2);
    const speed = rand(0.5, 2);
    addParticle({
      kind:     'polygon',
      x:        x + rand(-10, 10),
      y:        y + rand(-10, 10),
      vx:       Math.cos(angle) * speed,
      vy:       Math.sin(angle) * speed,
      sides:    Math.random() < 0.5 ? 3 : 6,
      rotation: rand(0, Math.PI * 2),
      spin:     rand(0.02, 0.05) * (Math.random() < 0.5 ? 1 : -1),
      size:     rand(6, 14),
      color:    `hsl(${rand(0, 360)}, 90%, 65%)`,
      frame:    0,
      maxFrame: rand(40, 70),
    });
  }
}

// ─── Spawn: Orbital Rings ─────────────────────────────────────────────────────
function spawnOrbit(x, y) {
  const baseHue = rand(0, 360);
  for (let i = 0; i < 3; i++) {
    const orbitAngle  = rand(0, Math.PI * 2);
    const orbitRadius = rand(20, 50);
    const angularSpeed = rand(0.04, 0.1) * (Math.random() < 0.5 ? 1 : -1);
    addParticle({
      kind:         'orbit',
      x:            x + Math.cos(orbitAngle) * orbitRadius,
      y:            y + Math.sin(orbitAngle) * orbitRadius,
      vx:           0,
      vy:           0,
      orbitX:       x,
      orbitY:       y,
      orbitAngle,
      orbitRadius,
      angularSpeed,
      dotRadius:    rand(3, 5),
      color:        `hsl(${(baseHue + i * 40) % 360}, 100%, 70%)`,
      frame:        0,
      maxFrame:     rand(80, 140),
    });
  }
}

const SPAWNERS = [
  spawnRainbow,
  spawnNumbers,
  spawnSparkles,
  spawnEmoji,
  spawnGravity,
  spawnRipple,
  spawnConfetti,
  spawnFireworks,
  spawnPulse,
  spawnSmoke,
  spawnSplat,
  spawnPolygon,
  spawnOrbit,
];

// ─── Throttled spawn entry-point ──────────────────────────────────────────────
let lastSpawnMs = 0;

function spawnAt(x, y) {
  const now = performance.now();
  if (now - lastSpawnMs < 16) return; // ~1 spawn per frame
  lastSpawnMs = now;
  SPAWNERS[effectIndex](x, y);
}

// ─── Particle update ──────────────────────────────────────────────────────────
function updateParticle(p) {
  if (p.orbitAngle !== undefined) {
    p.orbitAngle += p.angularSpeed;
    p.x = p.orbitX + Math.cos(p.orbitAngle) * p.orbitRadius;
    p.y = p.orbitY + Math.sin(p.orbitAngle) * p.orbitRadius;
  } else {
    p.x += p.vx;
    p.y += p.vy;
  }
  if (p.gravity)      p.vy += p.gravity;
  if (p.radiusGrowth) p.radius += p.radiusGrowth;
  if (p.spin) {
    if (p.rotation !== undefined) p.rotation += p.spin;
    else                          p.angle = (p.angle || 0) + p.spin;
  }
  p.frame++;
}

// ─── Particle draw ────────────────────────────────────────────────────────────
function drawParticle(p) {
  const t = p.frame / p.maxFrame; // 0 → 1
  ctx.save();
  ctx.globalAlpha = 1 - t;

  switch (p.kind) {
    case 'circle':
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * (1 - t * 0.4), 0, Math.PI * 2);
      ctx.fillStyle   = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur  = 12;
      ctx.fill();
      break;

    case 'text':
      ctx.font         = `${p.fontSize}px SpaceMono, monospace`;
      ctx.fillStyle    = p.color;
      ctx.shadowColor  = p.color;
      ctx.shadowBlur   = 10;
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.text, p.x, p.y);
      break;

    case 'sparkle': {
      const s = p.size * (1 - t * 0.4);
      const d = s * 0.65;
      ctx.strokeStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur  = 14;
      ctx.lineWidth   = 1.5;
      ctx.beginPath();
      // horizontal + vertical arms
      ctx.moveTo(p.x - s, p.y); ctx.lineTo(p.x + s, p.y);
      ctx.moveTo(p.x, p.y - s); ctx.lineTo(p.x, p.y + s);
      // diagonal arms
      ctx.moveTo(p.x - d, p.y - d); ctx.lineTo(p.x + d, p.y + d);
      ctx.moveTo(p.x + d, p.y - d); ctx.lineTo(p.x - d, p.y + d);
      ctx.stroke();
      break;
    }

    case 'emoji':
      ctx.font         = `${p.fontSize}px serif`;
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor  = 'rgba(255, 255, 255, 0.8)';
      ctx.shadowBlur   = 16;
      ctx.globalAlpha  = t < 0.4 ? 1 : Math.pow(1 - (t - 0.4) / 0.6, 2);
      ctx.fillText(p.emoji, p.x, p.y);
      break;

    case 'square':
      ctx.fillStyle   = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur  = 8;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      break;

    case 'ripple':
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.strokeStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur  = 10;
      ctx.lineWidth   = 2;
      ctx.stroke();
      break;

    case 'confetti':
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle || 0);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      break;

    case 'pulse':
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.strokeStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur  = 20;
      ctx.lineWidth   = 4;
      ctx.stroke();
      break;

    case 'smoke':
      ctx.globalAlpha = 0.3 * (1 - t);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
      break;

    case 'splat':
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.longR, p.shortR, p.angle, 0, Math.PI * 2);
      ctx.fillStyle   = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur  = 8;
      ctx.fill();
      break;

    case 'polygon': {
      ctx.beginPath();
      for (let i = 0; i < p.sides; i++) {
        const a  = p.rotation + (i / p.sides) * Math.PI * 2;
        const px = p.x + Math.cos(a) * p.size;
        const py = p.y + Math.sin(a) * p.size;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.shadowColor = p.color;
      ctx.shadowBlur  = 15;
      ctx.lineWidth   = 1.5;
      ctx.globalAlpha = (1 - t) * 0.4;
      ctx.fillStyle   = p.color;
      ctx.fill();
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = p.color;
      ctx.stroke();
      break;
    }

    case 'orbit':
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.dotRadius, 0, Math.PI * 2);
      ctx.fillStyle   = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur  = 15;
      ctx.fill();
      break;
  }

  ctx.restore();
}

// ─── Render loop ──────────────────────────────────────────────────────────────
let mouseX = null;
let mouseY = null;
let idleActive = true;

function loop() {
  // Clear or smear the previous frame
  const ta = TRAIL_ALPHA[effectIndex];
  if (ta >= 1) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  } else {
    ctx.fillStyle = `rgba(13, 13, 13, ${ta})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Update, cull off-screen / dead particles, then draw survivors
  particles = particles.filter(p => {
    updateParticle(p);
    const offScreen = p.x < -80 || p.x > canvas.width + 80
                   || p.y < -100 || p.y > canvas.height + 40;
    if (p.frame < p.maxFrame && !offScreen) {
      drawParticle(p);
      return true;
    }
    return false;
  });

  // Subtle cursor dot so users always know where they are
  if (mouseX !== null) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(mouseX, mouseY, 3, 0, Math.PI * 2);
    ctx.fillStyle   = 'rgba(255, 255, 255, 0.35)';
    ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
    ctx.shadowBlur  = 6;
    ctx.fill();
    ctx.restore();
  }

  // Always-on spawning: emit at last cursor position without needing mouse movement
  if (mouseX !== null) spawnAt(mouseX, mouseY);

  // Mobile idle drift: Lissajous path wanders organically until user touches
  if (idleActive) {
    const t  = Date.now();
    const cx = canvas.width  / 2;
    const cy = canvas.height / 2;
    const idleX = cx + Math.sin(t * 0.0007) * cx * 0.6;
    const idleY = cy + Math.sin(t * 0.0011) * cy * 0.6;
    spawnAt(idleX, idleY);
  }

  requestAnimationFrame(loop);
}

loop();

// ─── Effect cycling ───────────────────────────────────────────────────────────
function cycleEffect() {
  effectIndex = (effectIndex + 1) % EFFECTS.length;
  particles   = []; // clear current particles for a clean transition

  effectNameEl.style.opacity = '0';
  setTimeout(() => {
    effectNameEl.textContent   = EFFECTS[effectIndex];
    effectNameEl.style.opacity = '1';
  }, 150);
}

// ─── Input: mouse ─────────────────────────────────────────────────────────────
window.addEventListener('mousemove', e => {
  idleActive = false;
  mouseX = e.clientX;
  mouseY = e.clientY;
  spawnAt(mouseX, mouseY);
});

window.addEventListener('mouseleave', () => {
  idleActive = true;
  mouseX = null;
  mouseY = null;
});

window.addEventListener('click', cycleEffect);

// ─── Input: touch ─────────────────────────────────────────────────────────────
// Track whether the finger moved to distinguish a tap (cycle) from a drag (draw)
let touchMoved = false;

window.addEventListener('touchstart', () => {
  touchMoved  = false;
  idleActive  = false;
}, { passive: true });

window.addEventListener('touchmove', e => {
  e.preventDefault(); // prevent page scroll while drawing
  touchMoved = true;
  const t = e.touches[0];
  spawnAt(t.clientX, t.clientY);
}, { passive: false });

window.addEventListener('touchend', () => {
  if (!touchMoved) cycleEffect();
}, { passive: true });
