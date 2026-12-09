/* =========================================================================
   1. LOADING SCREEN: 1-by-1 Expanding Letters -> Firecracker Burst Reveal
   ========================================================================= */
(function initLoader() {
  const overlay = document.getElementById('birthday-loader');
  const mainSite = document.getElementById('main-site');
  const stage = document.getElementById('loader-stage');
  const burstCanvas = document.getElementById('loader-burst-canvas');
  const skipBtn = document.getElementById('loader-skip-btn');

  if (!overlay || !mainSite || !stage) return;

  const LETTERS = ['H', 'A', 'P', 'P', 'Y', 'B', 'I', 'R', 'T', 'H', 'D', 'A', 'Y'];
  const LETTER_INTERVAL_MS = 1000;
  let currentTimer = null;
  let finished = false;

  // Dedicated canvas for loader letter sparks & grand finale firecracker burst
  let ctx = null;
  let cw = 0;
  let ch = 0;
  const particles = [];
  const rings = [];
  let flashAlpha = 0;

  if (burstCanvas) {
    ctx = burstCanvas.getContext('2d');
    const resizeBurst = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = window.innerWidth;
      ch = window.innerHeight;
      burstCanvas.width = cw * dpr;
      burstCanvas.height = ch * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeBurst();
    window.addEventListener('resize', resizeBurst);
  }

  const BURST_COLORS = ['#E0112B', '#FF2A5F', '#D0BCFF', '#9B72FF', '#FFF8DC', '#FFFFFF'];

  function spawnLoaderSparks(count, speedMin, speedMax, withFlash, ringScale) {
    const cx = cw / 2;
    const cy = ch / 2;
    const now = performance.now();
    const scale = ringScale || 1;
    if (withFlash) {
      flashAlpha = 0.85;
      rings.push({ x: cx, y: cy, born: now, dur: 700, maxR: Math.max(cw, ch) * 0.72, color: '#E0112B' });
      rings.push({ x: cx, y: cy, born: now + 90, dur: 820, maxR: Math.max(cw, ch) * 0.85, color: '#9B72FF' });
    } else {
      rings.push({ x: cx, y: cy, born: now, dur: 650, maxR: Math.min(cw, ch) * 0.42 * scale, color: '#FF2A5F' });
    }
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (speedMin + Math.random() * (speedMax - speedMin)) * scale;
      particles.push({
        x: cx + (Math.random() - 0.5) * 40,
        y: cy + (Math.random() - 0.5) * 40,
        px: cx,
        py: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3.5 + Math.random() * 5.8,
        born: now,
        life: 880 + Math.random() * 620,
        color: BURST_COLORS[Math.floor(Math.random() * BURST_COLORS.length)]
      });
    }
  }

  function renderLoaderBurst(now) {
    if (!ctx || overlay.classList.contains('is-done')) return;
    ctx.clearRect(0, 0, cw, ch);

    if (flashAlpha > 0.01) {
      const g = ctx.createRadialGradient(cw / 2, ch / 2, 0, cw / 2, ch / 2, Math.max(cw, ch) * 0.55);
      g.addColorStop(0, `rgba(255, 248, 220, ${flashAlpha})`);
      g.addColorStop(0.35, `rgba(255, 209, 102, ${flashAlpha * 0.55})`);
      g.addColorStop(1, 'rgba(255, 42, 95, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cw, ch);
      flashAlpha *= 0.86;
    }

    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      const age = now - r.born;
      if (age < 0) continue;
      if (age >= r.dur) {
        rings.splice(i, 1);
        continue;
      }
      const t = age / r.dur;
      const rad = 12 + r.maxR * (1 - Math.pow(1 - t, 3));
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.75;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 4 * (1 - t);
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      const age = now - p.born;
      if (age >= p.life) {
        particles.splice(i, 1);
        continue;
      }
      const ratio = 1 - age / p.life;
      p.px = p.x;
      p.py = p.y;
      p.vx *= 0.96;
      p.vy = p.vy * 0.96 + 0.12;
      p.x += p.vx;
      p.y += p.vy;

      ctx.save();
      ctx.globalAlpha = ratio;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = Math.max(1.2, p.size * ratio);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.px, p.py);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.restore();
    }

    requestAnimationFrame(renderLoaderBurst);
  }
  requestAnimationFrame(renderLoaderBurst);

  function finishLoader() {
    if (finished) return;
    finished = true;
    if (currentTimer) clearTimeout(currentTimer);
    stage.innerHTML = '';

    // Massive firecracker explosion revealing the page beneath
    overlay.classList.add('is-bursting');
    spawnLoaderSparks(170, 5, 22, true, 1.25);
    setTimeout(() => spawnLoaderSparks(95, 4, 16, false, 1.15), 140);

    mainSite.classList.add('is-revealed');
    document.body.classList.remove('is-loading');

    // Also fire global cursor firecracker burst
    window.dispatchEvent(
      new CustomEvent('firecracker-burst', {
        detail: { x: window.innerWidth / 2, y: window.innerHeight / 2 }
      })
    );

    setTimeout(() => {
      overlay.classList.add('is-exiting');
      setTimeout(() => {
        overlay.classList.add('is-done');
        mainSite.classList.add('is-settled');
      }, 700);
    }, 520);
  }

  function renderPhrase(text) {
    const wrap = document.createElement('div');
    wrap.className = 'loader-phrase';
    const chars = [];
    text.split(' ').forEach((word) => {
      const wordEl = document.createElement('span');
      wordEl.className = 'loader-phrase-word';
      for (const ch of word) {
        const span = document.createElement('span');
        span.className = 'loader-phrase-char';
        span.textContent = ch;
        wordEl.appendChild(span);
        chars.push(span);
      }
      wrap.appendChild(wordEl);
    });
    return { wrap, chars };
  }

  function showFinalPhrases() {
    if (finished) return;
    stage.innerHTML = '';

    const first = renderPhrase('HAPPY BIRTHDAY');
    stage.appendChild(first.wrap);
    spawnLoaderSparks(70, 4, 16, false, 1.15);

    requestAnimationFrame(() => {
      first.chars.forEach((ch, idx) => {
        setTimeout(() => ch.classList.add('is-in'), idx * 28);
      });
    });

    // After 1 second, replace its letters with "MADHUSHREE GANGULY"
    currentTimer = setTimeout(() => {
      if (finished) return;
      first.chars.forEach((ch, idx) => {
        setTimeout(() => ch.classList.add('is-out'), idx * 18);
      });

      currentTimer = setTimeout(() => {
        if (finished) return;
        stage.innerHTML = '';
        const second = renderPhrase('MADHUSHREE GANGULY');
        stage.appendChild(second.wrap);
        spawnLoaderSparks(90, 5, 19, false, 1.3);

        requestAnimationFrame(() => {
          second.chars.forEach((ch, idx) => {
            setTimeout(() => ch.classList.add('is-in'), idx * 26);
          });
        });

        currentTimer = setTimeout(finishLoader, 1450);
      }, 360);
    }, 1050);
  }

  function showLetterAt(index) {
    if (finished) return;
    if (index >= LETTERS.length) {
      showFinalPhrases();
      return;
    }

    stage.innerHTML = '';
    const el = document.createElement('span');
    el.className = 'loader-big-letter';
    el.textContent = LETTERS[index];
    stage.appendChild(el);

    // Force reflow before adding animation class so 'H' expands identically to every other letter
    void el.offsetWidth;
    el.classList.add('is-animating');

    spawnLoaderSparks(65, 5, 18, false, 1.18);

    currentTimer = setTimeout(() => {
      showLetterAt(index + 1);
    }, LETTER_INTERVAL_MS);
  }

  if (skipBtn) {
    skipBtn.addEventListener('click', finishLoader);
  }

  // Wait briefly for initial paint & layout settle so the very first letter 'H' animates cleanly
  requestAnimationFrame(() => {
    setTimeout(() => showLetterAt(0), 140);
  });
})();

/* =========================================================================
   2. FIRECRACKER SPARKLE CURSOR (1000ms energetic sparkler & burst trail)
   ========================================================================= */
(function initFirecrackerCursor() {
  const canvas = document.getElementById('sparkle-cursor-canvas');
  const domCore = document.getElementById('cursor-core-dom');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;

  const LIFETIME_MS = 1000;
  const sparks = [];
  const shockwaves = [];
  let pointerX = -200;
  let pointerY = -200;
  let prevPointerX = -200;
  let prevPointerY = -200;
  let hasMoved = false;

  const isFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  if (isFinePointer) {
    document.body.classList.add('custom-cursor-active');
  }

  const FIRE_COLORS = [
    '#FFF8DC', // white-hot core
    '#FFD166', // bright gold
    '#FF9F1C', // fiery amber
    '#FF3366', // crimson-rose
    '#D0BCFF'  // electric lavender
  ];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('load', resize);

  function handlePointerUpdate(clientX, clientY) {
    pointerX = clientX;
    pointerY = clientY;
    if (domCore) {
      domCore.style.opacity = '1';
      domCore.style.transform = `translate3d(${clientX}px, ${clientY}px, 0)`;
    }
    if (!hasMoved) {
      prevPointerX = pointerX;
      prevPointerY = pointerY;
      hasMoved = true;
    }

    const dx = pointerX - prevPointerX;
    const dy = pointerY - prevPointerY;
    const dist = Math.hypot(dx, dy);

    if (dist > 3) {
      const count = Math.min(8, Math.max(3, Math.floor(dist / 6)));
      spawnFirecracker(pointerX, pointerY, count, dx, dy);
      prevPointerX = pointerX;
      prevPointerY = pointerY;
    }
  }

  window.addEventListener('pointermove', (e) => handlePointerUpdate(e.clientX, e.clientY), { capture: true, passive: true });
  window.addEventListener('mousemove', (e) => handlePointerUpdate(e.clientX, e.clientY), { capture: true, passive: true });

  function spawnFirecracker(x, y, intensity, vxBias, vyBias) {
    const now = performance.now();
    const isBurst = intensity >= 18;

    if (isBurst) {
      shockwaves.push({
        x,
        y,
        born: now,
        duration: 520,
        maxR: 68
      });
    }

    for (let i = 0; i < intensity; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = isBurst
        ? 2.2 + Math.random() * 5.6
        : 0.9 + Math.random() * 3.1;

      const color =
        Math.random() < 0.58
          ? FIRE_COLORS[Math.floor(Math.random() * 2)]
          : FIRE_COLORS[Math.floor(Math.random() * FIRE_COLORS.length)];

      sparks.push({
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        px: x,
        py: y,
        vx: Math.cos(angle) * speed + vxBias * 0.18,
        vy: Math.sin(angle) * speed + vyBias * 0.18,
        size: isBurst ? 2.4 + Math.random() * 4.2 : 1.8 + Math.random() * 3.4,
        rotation: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.22,
        born: now,
        life: LIFETIME_MS * (0.72 + Math.random() * 0.35),
        color,
        isStreak: Math.random() < 0.65,
        canCrackle: isBurst ? Math.random() < 0.35 : Math.random() < 0.14,
        crackled: false
      });
    }
  }

  window.addEventListener('pointerdown', (e) => {
    pointerX = e.clientX;
    pointerY = e.clientY;
    spawnFirecracker(pointerX, pointerY, 32, 0, 0);
  });

  window.addEventListener('firecracker-burst', (e) => {
    if (e.detail) {
      spawnFirecracker(e.detail.x, e.detail.y, 44, 0, -1.5);
    }
  });

  function drawStar(x, y, r, rot, alpha, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    const inner = r * 0.26;
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 === 0 ? r : inner;
      const a = (i * Math.PI) / 4;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function renderCursor(now) {
    ctx.clearRect(0, 0, width, height);

    // Expanding firecracker shockwave rings
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      const age = now - sw.born;
      if (age >= sw.duration) {
        shockwaves.splice(i, 1);
        continue;
      }
      const t = age / sw.duration;
      const r = 8 + sw.maxR * (1 - Math.pow(1 - t, 3));
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.55;
      ctx.strokeStyle = '#FFD166';
      ctx.lineWidth = 2 * (1 - t);
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Active firecracker sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      const age = now - s.born;
      if (age >= s.life) {
        sparks.splice(i, 1);
        continue;
      }

      const lifeRatio = 1 - age / s.life;

      // Secondary mid-air crackle pop
      if (s.canCrackle && !s.crackled && lifeRatio < 0.42) {
        s.crackled = true;
        for (let k = 0; k < 3; k++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 1.2 + Math.random() * 2.2;
          sparks.push({
            x: s.x,
            y: s.y,
            px: s.x,
            py: s.y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            size: 1.8 + Math.random() * 1.8,
            rotation: Math.random() * Math.PI,
            vr: 0.15,
            born: now,
            life: 320,
            color: '#FFF8DC',
            isStreak: false,
            canCrackle: false,
            crackled: true
          });
        }
      }

      s.px = s.x;
      s.py = s.y;
      s.vx *= 0.955; // air drag
      s.vy = s.vy * 0.955 + 0.085; // gravity pull
      s.x += s.vx;
      s.y += s.vy;
      s.rotation += s.vr;

      const flicker = 0.65 + 0.35 * Math.sin(age * 0.045 + i);
      const alpha = Math.max(0, lifeRatio * flicker);

      if (s.isStreak) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = Math.max(1, s.size * 0.48 * lifeRatio);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
        ctx.restore();
      }

      drawStar(s.x, s.y, s.size * (0.45 + 0.55 * lifeRatio), s.rotation, alpha, s.color);
    }

    // Live crackling sparkler tip at cursor
    if (hasMoved) {
      const pulse = 1 + 0.25 * Math.sin(now * 0.035);
      const glow = ctx.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, 18 * pulse);
      glow.addColorStop(0, 'rgba(255, 252, 225, 0.95)');
      glow.addColorStop(0.35, 'rgba(255, 209, 102, 0.55)');
      glow.addColorStop(0.7, 'rgba(255, 51, 102, 0.2)');
      glow.addColorStop(1, 'rgba(255, 51, 102, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(pointerX, pointerY, 18 * pulse, 0, Math.PI * 2);
      ctx.fill();

      drawStar(pointerX, pointerY, 9 * pulse, now * 0.008, 1, '#FFF8DC');
      drawStar(pointerX, pointerY, 5.5, -now * 0.012, 0.9, '#FFD166');
    }

    requestAnimationFrame(renderCursor);
  }

  requestAnimationFrame(renderCursor);
})();

/* =========================================================================
   4. SCULPTED 3D HAND + SEPARATELY ROTATABLE ORBITING TEXT RING (Three.js)
   ========================================================================= */
(function init3DStage() {
  const container = document.getElementById('stage-3d');
  const statusText = document.getElementById('drag-status-text');
  const resetBtn = document.getElementById('reset-3d-btn');
  if (!container || typeof THREE === 'undefined') return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (e) {
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    38,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );
  camera.position.set(0, 0.35, 7.6);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
  container.appendChild(renderer.domElement);

  // Dramatic Crimson + Lavender + Gold Lighting
  const ambient = new THREE.AmbientLight(0x2a103b, 1.25);
  scene.add(ambient);

  const topRedLight = new THREE.DirectionalLight(0xff1e38, 3.4);
  topRedLight.position.set(-2.2, 5.5, 3.2);
  scene.add(topRedLight);

  const bottomLavenderLight = new THREE.DirectionalLight(0x9b72ff, 3.0);
  bottomLavenderLight.position.set(2.5, -4.5, 2.8);
  scene.add(bottomLavenderLight);

  const rimMagentaLight = new THREE.PointLight(0xff4da6, 2.8, 16);
  rimMagentaLight.position.set(3.2, 1.5, -2.5);
  scene.add(rimMagentaLight);

  const frontFillLight = new THREE.DirectionalLight(0xffb8d9, 0.22);
  frontFillLight.position.set(0, 0.5, 5);
  scene.add(frontFillLight);

  const goldTipLight = new THREE.PointLight(0xffc94d, 2.6, 8);
  goldTipLight.position.set(0, 2.85, 0.7);
  scene.add(goldTipLight);

  // Dark glossy obsidian-plum material
  const handMat = new THREE.MeshStandardMaterial({
    color: 0x0d0713,
    roughness: 0.28,
    metalness: 0.35
  });

  // Glow sprite texture for candle flames
  function createGlowTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const gctx = c.getContext('2d');
    const grad = gctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255, 252, 220, 1)');
    grad.addColorStop(0.25, 'rgba(255, 200, 60, 0.85)');
    grad.addColorStop(0.6, 'rgba(255, 60, 110, 0.35)');
    grad.addColorStop(1, 'rgba(255, 50, 100, 0)');
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }
  const glowTex = createGlowTexture();

  // Build Organic Anatomical Phalanx Segment (LatheGeometry with subtle knuckle swell & taper)
  function makePhalanx(rBase, rTip, len, isDistal) {
    const pts = [];
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = t * len;
      // Linear taper + slight knuckle swell at base/tip + subtle waist in the middle
      let r = THREE.MathUtils.lerp(rBase, rTip, t);
      const waist = Math.sin(t * Math.PI) * -0.07 * r;
      const baseSwell = Math.exp(-t * 8) * 0.08 * rBase;
      const tipSwell = Math.exp(-(1 - t) * 8) * 0.07 * rTip;
      r = Math.max(0.004, r + waist + baseSwell + tipSwell);
      pts.push(new THREE.Vector2(r, y));
    }

    // Smooth dome cap at tip (and slightly rounder tip for distal phalanx)
    const capSteps = 6;
    const capH = isDistal ? rTip * 1.15 : rTip * 0.75;
    for (let i = 1; i <= capSteps; i++) {
      const a = (i / capSteps) * (Math.PI / 2);
      pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * rTip), len + Math.sin(a) * capH));
    }

    const g = new THREE.Group();
    const lathe = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), handMat);
    const baseCap = new THREE.Mesh(new THREE.SphereGeometry(rBase * 0.98, 22, 16), handMat);
    g.add(lathe, baseCap);
    return g;
  }

  // Build a 3-segment articulated finger chain
  function createFingerChain(segments, anglesX) {
    const root = new THREE.Group();
    let parent = root;
    let tipGroup = null;

    segments.forEach((seg, idx) => {
      const joint = new THREE.Group();
      joint.rotation.x = anglesX[idx] || 0;
      const isDistal = idx === segments.length - 1;
      const meshGroup = makePhalanx(seg.rBase, seg.rTip, seg.len, isDistal);
      joint.add(meshGroup);
      parent.add(joint);

      const nextAnchor = new THREE.Group();
      nextAnchor.position.y = seg.len;
      joint.add(nextAnchor);
      parent = nextAnchor;
      tipGroup = nextAnchor;
    });

    return { root, tipGroup };
  }

  // Sculpted 3D Hand Group
  const handGroup = new THREE.Group();
  handGroup.position.set(0, -0.45, 0);
  scene.add(handGroup);

  // 1. Forearm & Wrist (LatheGeometry for smooth organic taper into palm)
  const wristPoints = [
    new THREE.Vector2(0.54, -1.8),
    new THREE.Vector2(0.49, -1.35),
    new THREE.Vector2(0.43, -0.92),
    new THREE.Vector2(0.42, -0.62),
    new THREE.Vector2(0.47, -0.35),
    new THREE.Vector2(0.44, -0.15)
  ];
  const wristGeo = new THREE.LatheGeometry(wristPoints, 40);
  const wrist = new THREE.Mesh(wristGeo, handMat);
  wrist.scale.set(1.06, 1, 0.72);
  handGroup.add(wrist);

  // 2. Organically Sculpted Palm (vertex-deformed high-res sphere: no flat slab or bevel ledges)
  const palmGeo = new THREE.SphereGeometry(0.78, 56, 42);
  const posAttr = palmGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    let x = posAttr.getX(i);
    let y = posAttr.getY(i);
    let z = posAttr.getZ(i);

    // Normalize vertical [-0.78..0.78] -> [-1..1]
    const ny = y / 0.78;
    const nx = x / 0.78;

    // Flatten depth into realistic hand thickness
    z *= 0.43;

    // Taper smoothly toward wrist (ny < 0), widen slightly toward knuckles (ny > 0)
    const widthProfile = ny < 0 ? 1 + ny * 0.28 : 1 + ny * 0.14;
    x *= widthProfile;

    // Metacarpal knuckle arch at top (middle highest, pinky side slopes down)
    if (ny > 0.25) {
      const arch = Math.cos(nx * 1.15) * 0.12 * ((ny - 0.25) / 0.75);
      const pinkySlope = nx > 0 ? -nx * 0.1 * ((ny - 0.25) / 0.75) : 0;
      y += arch + pinkySlope;
    }

    // Gentle palmar cupping (front of palm slightly concave in center, fuller at outer pads)
    if (z > 0) {
      const centerDist = Math.hypot(nx * 0.9, ny * 0.85);
      const cup = Math.max(0, 1 - centerDist * 1.15) * -0.09;
      // Integrated thenar (thumb-side) muscular fullness on front-left
      const thenarPad = Math.exp(-((nx + 0.45) ** 2 * 3.8 + (ny + 0.22) ** 2 * 3.2)) * 0.18;
      // Subtle outer pinky-side ridge
      const outerPad = Math.exp(-((nx - 0.58) ** 2 * 4.5 + (ny + 0.12) ** 2 * 2.5)) * 0.08;
      z += cup + thenarPad + outerPad;
    }

    // Slight vertical elongation
    y *= 1.06;

    posAttr.setXYZ(i, x, y + 0.1, z);
  }
  palmGeo.computeVertexNormals();
  const palmMesh = new THREE.Mesh(palmGeo, handMat);
  handGroup.add(palmMesh);

  // 3. Three Extended Fingers (Index, Middle, Ring) with Candle Flames
  const flames = [];

  function addCandleFlame(tipAnchor) {
    const flameGroup = new THREE.Group();

    const outerMat = new THREE.MeshBasicMaterial({ color: 0xff8c1a });
    const outerCone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 20), outerMat);
    outerCone.position.y = 0.16;

    const innerMat = new THREE.MeshBasicMaterial({ color: 0xfff3b0 });
    const innerCone = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 16), innerMat);
    innerCone.position.y = 0.12;

    const haloMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffffff,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const halo = new THREE.Sprite(haloMat);
    halo.scale.set(0.92, 1.15, 1);
    halo.position.y = 0.22;

    flameGroup.add(outerCone, innerCone, halo);
    tipAnchor.add(flameGroup);
    flames.push({ flameGroup, halo, phase: Math.random() * Math.PI * 2 });
  }

  // Index Finger
  const indexFinger = createFingerChain(
    [
      { rBase: 0.155, rTip: 0.14, len: 0.66 },
      { rBase: 0.138, rTip: 0.122, len: 0.46 },
      { rBase: 0.12, rTip: 0.102, len: 0.36 }
    ],
    [0.02, 0.03, 0.02]
  );
  indexFinger.root.position.set(-0.42, 0.64, 0.02);
  indexFinger.root.rotation.z = 0.13;
  handGroup.add(indexFinger.root);
  addCandleFlame(indexFinger.tipGroup);

  // Middle Finger
  const middleFinger = createFingerChain(
    [
      { rBase: 0.16, rTip: 0.145, len: 0.72 },
      { rBase: 0.142, rTip: 0.125, len: 0.52 },
      { rBase: 0.122, rTip: 0.105, len: 0.38 }
    ],
    [0.01, 0.02, 0.01]
  );
  middleFinger.root.position.set(0.0, 0.69, 0.03);
  middleFinger.root.rotation.z = 0.0;
  handGroup.add(middleFinger.root);
  addCandleFlame(middleFinger.tipGroup);

  // Ring Finger
  const ringFinger = createFingerChain(
    [
      { rBase: 0.152, rTip: 0.136, len: 0.64 },
      { rBase: 0.134, rTip: 0.118, len: 0.45 },
      { rBase: 0.115, rTip: 0.098, len: 0.34 }
    ],
    [0.02, 0.03, 0.02]
  );
  ringFinger.root.position.set(0.41, 0.62, 0.01);
  ringFinger.root.rotation.z = -0.14;
  handGroup.add(ringFinger.root);
  addCandleFlame(ringFinger.tipGroup);

  // 4. Curled Pinky (3 articulated segments curving naturally into the palm)
  const pinkyFinger = createFingerChain(
    [
      { rBase: 0.135, rTip: 0.12, len: 0.44 },
      { rBase: 0.118, rTip: 0.105, len: 0.34 },
      { rBase: 0.102, rTip: 0.088, len: 0.28 }
    ],
    [0.85, 1.35, 1.15]
  );
  pinkyFinger.root.position.set(0.68, 0.42, 0.03);
  pinkyFinger.root.rotation.set(0, -0.25, -0.22);
  handGroup.add(pinkyFinger.root);

  // 5. Curled Thumb (3-bone chain anchored at thenar pad, bending inward toward the palm & pinky)
  const thumbFinger = createFingerChain(
    [
      { rBase: 0.18, rTip: 0.158, len: 0.5 },
      { rBase: 0.155, rTip: 0.135, len: 0.42 },
      { rBase: 0.133, rTip: 0.112, len: 0.34 }
    ],
    [0.14, -0.34, -0.48]
  );
  thumbFinger.root.position.set(-0.54, -0.14, 0.16);
  thumbFinger.root.rotation.set(0.24, -0.22, -0.86);
  handGroup.add(thumbFinger.root);

  // Rising 3D Sparkle Embers above fingertips
  const emberCount = 54;
  const emberPos = new Float32Array(emberCount * 3);
  const emberSpeed = [];
  for (let i = 0; i < emberCount; i++) {
    emberPos[i * 3] = (Math.random() - 0.5) * 1.4;
    emberPos[i * 3 + 1] = 2.1 + Math.random() * 1.3;
    emberPos[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
    emberSpeed.push(0.008 + Math.random() * 0.016);
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  const emberMat = new THREE.PointsMaterial({
    size: 0.11,
    map: glowTex,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    color: 0xffd166
  });
  const embers = new THREE.Points(emberGeo, emberMat);
  handGroup.add(embers);

  // 6. Separately Rotatable Orbiting 3D Text Ring
  function createRingTextTexture() {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 256;
    const tctx = c.getContext('2d');
    tctx.clearRect(0, 0, c.width, c.height);

    tctx.font = '900 94px "Alata", "Impact", "Arial Black", sans-serif';
    tctx.textAlign = 'center';
    tctx.textBaseline = 'middle';
    tctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
    tctx.shadowBlur = 14;
    tctx.fillStyle = '#FFFFFF';

    const phrase = '---   YOU TURN 30, DIDI !   ';
    const repeated = phrase + phrase;
    tctx.fillText(repeated, c.width / 2, c.height / 2);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }

  const textRingGroup = new THREE.Group();
  textRingGroup.position.set(0, -0.08, 0);
  textRingGroup.rotation.set(0.09, 0, -0.04);
  scene.add(textRingGroup);

  const ringGeo = new THREE.CylinderGeometry(2.2, 2.2, 0.56, 72, 1, true);
  const ringMat = new THREE.MeshBasicMaterial({
    map: createRingTextTexture(),
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  textRingGroup.add(ringMesh);

  // Invisible wider hit cylinder for easy text ring dragging
  const ringHitGeo = new THREE.CylinderGeometry(2.26, 2.26, 0.9, 32, 1, true);
  const ringHitMat = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide });
  const ringHitMesh = new THREE.Mesh(ringHitGeo, ringHitMat);
  textRingGroup.add(ringHitMesh);

  // Separate Drag State & Inertia
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let activeTarget = null; // 'ring' | 'hand' | null
  let prevX = 0;
  let prevY = 0;
  let handVelX = 0;
  let handVelY = 0;
  let ringVelY = 0.0035;

  function updatePointer(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  renderer.domElement.addEventListener('pointerdown', (e) => {
    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);

    const ringHits = raycaster.intersectObject(ringHitMesh, false);
    const handHits = raycaster.intersectObjects(handGroup.children, true);

    if (ringHits.length > 0 && (handHits.length === 0 || ringHits[0].distance < handHits[0].distance)) {
      activeTarget = 'ring';
      if (statusText) {
        statusText.innerHTML =
          'Rotating <strong class="text-dark-secondary font-normal">text ring</strong> independently';
      }
    } else {
      activeTarget = 'hand';
      if (statusText) {
        statusText.innerHTML =
          'Rotating <strong class="text-crimson-glow font-normal">3D hand</strong> independently';
      }
    }

    prevX = e.clientX;
    prevY = e.clientY;
    renderer.domElement.setPointerCapture(e.pointerId);
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
    if (!activeTarget) return;
    const dx = e.clientX - prevX;
    const dy = e.clientY - prevY;
    prevX = e.clientX;
    prevY = e.clientY;

    if (activeTarget === 'ring') {
      ringVelY = dx * 0.012;
      ringMesh.rotation.y += ringVelY;
      textRingGroup.rotation.x = THREE.MathUtils.clamp(
        textRingGroup.rotation.x + dy * 0.004,
        -0.45,
        0.45
      );
    } else if (activeTarget === 'hand') {
      handVelY = dx * 0.012;
      handVelX = dy * 0.008;
      handGroup.rotation.y += handVelY;
      handGroup.rotation.x = THREE.MathUtils.clamp(handGroup.rotation.x + handVelX, -0.65, 0.65);
    }
  });

  function endDrag() {
    activeTarget = null;
  }
  renderer.domElement.addEventListener('pointerup', endDrag);
  renderer.domElement.addEventListener('pointercancel', endDrag);

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      handGroup.rotation.set(0, 0, 0);
      textRingGroup.rotation.set(0.09, 0, -0.04);
      ringMesh.rotation.y = 0;
      handVelX = 0;
      handVelY = 0;
      ringVelY = 0.0035;
      if (statusText) {
        statusText.innerHTML =
          'Drag the <strong class="text-crimson-glow font-normal">3D hand</strong> or <strong class="text-dark-secondary font-normal">text ring</strong> separately to rotate';
      }
    });
  }

  window.addEventListener('resize', () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (w === 0 || h === 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  function animate(time) {
    requestAnimationFrame(animate);

    if (activeTarget !== 'ring') {
      ringMesh.rotation.y += ringVelY;
      ringVelY = THREE.MathUtils.lerp(ringVelY, 0.0035, 0.03);
    }
    if (activeTarget !== 'hand') {
      handGroup.rotation.y += handVelY;
      handGroup.rotation.x = THREE.MathUtils.clamp(handGroup.rotation.x + handVelX, -0.65, 0.65);
      handVelY *= 0.94;
      handVelX *= 0.94;
    }

    for (let i = 0; i < flames.length; i++) {
      const f = flames[i];
      const flicker = 0.88 + 0.18 * Math.sin(time * 0.014 + f.phase);
      const sway = 0.06 * Math.sin(time * 0.009 + f.phase);
      f.flameGroup.scale.set(1, flicker, 1);
      f.flameGroup.rotation.z = sway;
      f.halo.scale.set(0.92 * flicker, 1.15 * flicker, 1);
    }

    const posArr = emberGeo.attributes.position.array;
    for (let i = 0; i < emberCount; i++) {
      posArr[i * 3 + 1] += emberSpeed[i];
      if (posArr[i * 3 + 1] > 3.55) {
        posArr[i * 3 + 1] = 2.15;
        posArr[i * 3] = (Math.random() - 0.5) * 1.15;
      }
    }
    emberGeo.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
})();

/* =========================================================================
   5. NETFLIX-STYLE 19-PHOTO MEMORIES SHOWCASE
   ========================================================================= */
(function initCarousel() {
  /* =======================================================================
     HOW TO EDIT TEXT FOR EACH PICTURE:
     Edit title, subtitle, badge, meta, or description for any photo below.
     ======================================================================= */
  const SLIDES = [
    { src: 'images/1_adventures.jpg', title: 'Adventures 1', subtitle: 'River Rafting', badge: 'Adventure', meta: ['Episode 01', 'Thrill & Travel', 'Chapter 30'], description: 'A thrill and excitement to travel over the air or the water, carries you, so keep travelling, and keep filling your diary with more of your adventures!' },
    { src: 'images/2_adventures.JPG', title: 'Adventures 2', subtitle: 'Snow Hill', badge: 'Mountains', meta: ['Episode 02', 'Higher Skies', 'Chapter 30'], description: 'A love for mountains, we never stop moving higher, we love moving closer to the skies. Like the hills hope you keep climbing higher in your life!' },
    { src: 'images/3_travel.jpg', title: 'Scooty Rides', subtitle: 'Streets of Agra', badge: 'Agra', meta: ['Episode 03', 'Free Bird', 'Two Wheels'], description: 'Probably I have been sitting behind for greater distances than we have covered outside Agra, these little outings are something to miss. Keep this free bird alive, you gotta drive more!' },
    { src: 'images/4_horse.jpg', title: 'Horse Rides', subtitle: 'An alternative', badge: 'Ride', meta: ['Episode 04', 'All-Terrain', 'Throwback'], description: 'When life is moving downhill, think about this horse that you rode too, you were never limited in terms of modes of communication :D !' },
    { src: 'images/5_jeep.jpg', title: 'Jeep Rides', subtitle: 'Jungle Safari', badge: 'Safari', meta: ['Episode 05', 'Hunter Crew', 'Early Trips'], description: 'Why miss this 4 wheeler, it reminds us of how early on we travelled so much. And next time you bring Mishtu to visit a sanctuary and spot animals, do show her this picture of this hunter crew!' },
    { src: 'images/6_alwar.jpg', title: 'Alwar', subtitle: 'One last travel lesson', badge: 'Travel', meta: ['Episode 06', 'Alwar', 'Fearless'], description: 'Just be happy even if the door of a challenge is too small, you can pass it! Spread your arms and embrace every challenge just as happily as she looks!' },
    { src: 'images/7_Doctor.jpg', title: 'Doctor Visits', subtitle: 'The one girl to take me to a doctor', badge: 'Care', meta: ['Episode 07', 'Health Advisor', 'Always There'], description: 'For all my health issues, I got just one place to speak it out! Though I loved the perk of having your company for doctor visits but anyways! I am safe knowing I got a convincing advisor!' },
    { src: 'images/8_hardwork.jpg', title: 'Our Alpha Clinic', subtitle: 'An epitome of dedication', badge: 'Hustle', meta: ['Episode 08', 'Alpha Clinic', 'Skillful Hands'], description: 'I remember how you built this clinic with such passion, designing and building every bit, and then your struggle with waiting and facing stupid patients, and then rewarding appreciations from satisfied patients. I can still bet no one got such skillful hands as yours!' },
    { src: 'images/9_good doctor.webp', title: 'The Good Doctor', subtitle: 'Becoming one takes 4 years of experience', badge: 'Dr. Didi', meta: ['Episode 09', 'Dentist', '4 Years'], description: 'You went to a college, and I went to an empty room which promised the return of a skilled and honed doctor. Supportive friends during dengue or bitchy roommates, whatever the experience, what matters is that you got entitled as Dr. Madhushree Ganguly, a proud dentist in the world of jaw breakers!' },
    { src: 'images/10_youngbig.jpg', title: 'A Young Old Bro', subtitle: 'Grew up to return some caretaking I learnt from you', badge: 'Brother', meta: ['Episode 10', 'Side By Side', 'Trust'], description: "Well, my nature did complement yours well, I could support you with my calmness, sometimes choose a friend's side for jokes but could take side even against family when I trust your choice makes you happy. And yeah taking your weight on these shoulders does require a maturity that I had grown in myself by some time, and so you can trust me that I would definitely be of some use if you need! Ping me too if any lies are meant for me to keep!" },
    { src: 'images/11_pretty us.jpg', title: 'Pretty Us', subtitle: 'Beauty lies within us, damn the eyes of beholder', badge: 'Iconic', meta: ['Episode 11', 'Bengali Grace', 'Timeless'], description: 'My friends always called you pretty, and being old, or being a mom has not faded your beauty by even a single shade! Always be secure about this, rest you know you are a Bengali, you can not be defeated in beauty!' },
    { src: 'images/12_diwali.jpg', title: 'Festivals 1', subtitle: 'Diwali At Home', badge: 'Diwali', meta: ['Episode 12', 'Homecoming', 'Lights'], description: 'Home does not feel that lit without you lighting the candles and diyas around it! Thank you for deciding to go against odds and land at your homeland!' },
    { src: 'images/13_Durga Puja.PNG', title: 'Festivals 2', subtitle: 'Durga Puja', badge: 'Puja', meta: ['Episode 13', 'Festive Looks', 'Kolkata Next'], description: 'What a place to flaunt our festive looks! We ended a nostalgic yet toxic tradition, but nevermind, our Kolkata Puja visit is pending!' },
    { src: 'images/14_rakhi1.jpg', title: 'Festivals 3', subtitle: 'Rakhi and Bhai Dooj for a kid', badge: 'Rakhi', meta: ['Episode 14', 'Childhood', 'At Home'], description: 'As the younger sibling I enjoyed getting gifted myself, wonder if the kid ever knew how extraordinary was that day which might have felt an ordinary day at home with everyone!' },
    { src: 'images/15_rakhi2.jpg', title: 'Festivals 4', subtitle: 'Rakhi and Bhai Dooj for an older kid', badge: 'Tradition', meta: ['Episode 15', 'Video Call', 'Grown Up'], description: 'Same outfits? Same room, always the same until we spent one on a video call this time... Never mind... Good thing is I got a job, and for all next times I can bring you gifts as per the followed tradition!' },
    { src: 'images/16_family.jpg', title: 'The Change', subtitle: 'A bigger family', badge: 'Wedding', meta: ['Episode 16', 'New Chapter', 'Celebration'], description: 'This turned many festivals at home ordinary, and how quickly this change came into our lives... Still can not believe you got married! Well we celebrated with all the energy we had for all the next festivals, this was the festival worth celebrating!' },
    { src: 'images/17_protect.jpg', title: 'A shield for your family', subtitle: 'A Bro to save all pelts life throws', badge: 'Promise', meta: ['Episode 17', 'Rakhi Bond', 'Forever'], description: 'All the Rakhis I wore, as a promise to protect you, Jeeju, and Mishtu for as long as I exist! Hope this promise never expires, hope I get born again in every life you live.' },
    { src: 'images/18_home bye.jpg', title: 'Goodbye to the home you lived', subtitle: 'Yes you can return as many times as you want', badge: 'Emotional', meta: ['Episode 18', 'Home', 'Memories'], description: 'No tears shed means I did not express that I did feel my sister moving away. But any tough guy is a few songs away from tears! Yes, I did sleep that night with my phone turned on, last thing done was revisiting memories with you!' },
    { src: 'images/19_bye.jpg', title: 'Mum-Bye', subtitle: 'Once upon a time in Mumbai', badge: 'Mumbai', meta: ['Episode 19', 'Early Mornings', 'Journey'], description: 'What a difference in life, too busy roads, but rarely you need to travel here. Waking up so early to turn on the motor, I had no idea what your life will turn into, but I could only hope it would turn out to be best!' },
    { src: 'images/20_jeeju.jpg', title: 'G-ja-G', subtitle: 'A Jeeju Like Me', badge: 'Jeeju', meta: ['Episode 20', 'New Family', 'Bond'], description: 'Our interests and nature align a lot, and such a chill and caring partner I am happy that you have attained in life! I trust him, he would not let your birthdays feel empty without your prior family! You are now, a new *cute family!' },
    { src: 'images/21_tom and jerry.jpg', title: 'Baby 1', subtitle: 'And the Tom and Jerry Tales', badge: 'Parents', meta: ['Episode 21', 'Mumma & Mama', 'Throwback'], description: 'About to be Mumma and Mama, who were once caring and fighting like the Tom and Jerry, had no idea of caring for a baby, believing themselves to be babies to their mother!' },
    { src: 'images/22_baby.jpg', title: 'Baby 2', subtitle: 'An innocent family member', badge: 'Mishtu', meta: ['Episode 22', 'Newborn', 'Pure Love'], description: 'Never had seen such a small child so close, feet with pea like fingers, a little girl grown by a strong mother! We all are thankful for you to raise a life other than yours and for all the pain you have gone through!' },
    { src: 'images/23_big baby.jpg', title: 'Baby 3', subtitle: 'A quick growing kiddo', badge: 'Growing Up', meta: ['Episode 23', 'Mishtu', 'Little Steps'], description: "I really never want to miss even a single moment of growth in her life, I want to see her turn bigger, stronger and smarter! It feels good to be recognized by her, to have contributed to her learning, to take her to a walk and explaining her things knowing that's too much for her!" },
    { src: 'images/24_Present Day.JPG', title: 'At Present', subtitle: 'Missing you... A lot!', badge: 'Finale', meta: ['Episode 24', '30th Birthday', 'With Love'], description: 'I wish I never had to spend even a single day at college, but what can I say commitments, career, energy and feasibility limit me, wish I could be present physically to wish a Grand Happy Birthday to you, but take this token as a gift, hope you like it! We will meet again! And, never doubt over my trust on you! No doubts at all, Happy Birthday Didi!' }
  ];

  let currentIndex = 0;
  let isPlaying = true;
  let autoplayTimer = null;
  let touchStartX = 0;

  const bgLayers = [];
  const cardEls = [];

  const bgStage = document.getElementById('netflix-bg-stage');
  const titleEl = document.getElementById('netflix-title');
  const subtitleEl = document.getElementById('netflix-subtitle');
  const metaEl = document.getElementById('netflix-meta');
  const descEl = document.getElementById('netflix-desc');
  const thumbsContainer = document.getElementById('carousel-thumbs');
  const stripContainer = document.getElementById('netflix-strip-container');
  const scrollLeftBtn = document.getElementById('netflix-scroll-left');
  const scrollRightBtn = document.getElementById('netflix-scroll-right');
  const counterEl = document.getElementById('carousel-counter');
  const autoplayBtn = document.getElementById('autoplay-toggle-btn');
  const autoplayIcon = document.getElementById('autoplay-icon');

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function buildShowcase() {
    if (!bgStage || !thumbsContainer) return;
    bgStage.innerHTML = '';
    thumbsContainer.innerHTML = '';

    // Single lightweight hero image element (no 19 stacked blur-xl GPU filters)
    const heroImg = document.createElement('img');
    heroImg.id = 'netflix-active-img';
    heroImg.className =
      'w-full h-full object-contain md:object-right pr-0 md:pr-12 py-2 transition-opacity duration-300';
    bgStage.appendChild(heroImg);
    bgLayers.push(heroImg);

    SLIDES.forEach((item, idx) => {
      // Smaller Netflix Poster Card
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'netflix-card text-left';
      card.setAttribute('aria-label', `${item.title} (${idx + 1} of ${SLIDES.length})`);

      const cardImg = document.createElement('img');
      cardImg.src = item.src;
      cardImg.alt = '';
      cardImg.loading = 'lazy';
      cardImg.className = 'w-full h-full object-cover';

      const cardScrim = document.createElement('div');
      cardScrim.className =
        'netflix-card-overlay absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/95 via-black/65 to-transparent flex flex-col gap-1';

      const cardTitle = document.createElement('span');
      cardTitle.className = 'font-label text-[11px] leading-tight text-white line-clamp-1';
      cardTitle.textContent = item.title;

      const cardBadge = document.createElement('span');
      cardBadge.className =
        'inline-block self-start px-1.5 py-0.5 rounded bg-crimson-glow text-[9px] font-label uppercase tracking-wider text-white';
      cardBadge.textContent = item.badge || `#${pad2(idx + 1)}`;

      cardScrim.appendChild(cardTitle);
      cardScrim.appendChild(cardBadge);
      card.appendChild(cardImg);
      card.appendChild(cardScrim);

      card.addEventListener('click', () => {
        goTo(idx);
        startAutoplay();
      });

      thumbsContainer.appendChild(card);
      cardEls.push(card);
    });
  }

  function updateShowcaseUI() {
    const active = SLIDES[currentIndex];
    const heroImg = bgLayers[0];
    if (heroImg) {
      heroImg.style.opacity = '0.25';
      heroImg.src = active.src;
      heroImg.alt = active.title;
      requestAnimationFrame(() => {
        heroImg.style.opacity = '1';
      });
    }

    cardEls.forEach((card, idx) => {
      card.classList.toggle('is-active', idx === currentIndex);
    });

    if (titleEl) titleEl.textContent = active.title;
    if (subtitleEl) subtitleEl.textContent = active.subtitle;
    if (descEl) descEl.textContent = active.description;

    if (metaEl) {
      metaEl.innerHTML = '';
      (active.meta || []).forEach((tag, i) => {
        if (i > 0) {
          const sep = document.createElement('span');
          sep.className = 'text-white/40';
          sep.textContent = '•';
          metaEl.appendChild(sep);
        }
        const pill = document.createElement('span');
        pill.className = 'px-2 py-0.5 rounded bg-white/10 text-white/90';
        pill.textContent = tag;
        metaEl.appendChild(pill);
      });
    }

    // Scroll ONLY the horizontal strip (never scroll the page vertically)
    const activeCard = cardEls[currentIndex];
    if (activeCard && thumbsContainer) {
      const targetLeft =
        activeCard.offsetLeft - thumbsContainer.clientWidth / 2 + activeCard.clientWidth / 2;
      thumbsContainer.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }

    if (counterEl) {
      counterEl.textContent = `${pad2(currentIndex + 1)} / ${pad2(SLIDES.length)}`;
    }
  }

  function goTo(index) {
    currentIndex = (index + SLIDES.length) % SLIDES.length;
    updateShowcaseUI();
  }

  function startAutoplay() {
    stopAutoplay();
    if (!isPlaying || SLIDES.length <= 1) return;
    autoplayTimer = setInterval(() => goTo(currentIndex + 1), 5000);
  }

  function stopAutoplay() {
    if (autoplayTimer) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  }

  // Edge-hover detection for left/right horizontal scroll arrows
  if (stripContainer && scrollLeftBtn && scrollRightBtn) {
    stripContainer.addEventListener('pointermove', (e) => {
      const rect = stripContainer.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const edgeZone = Math.min(120, rect.width * 0.22);

      scrollLeftBtn.classList.toggle('is-visible', relX <= edgeZone);
      scrollRightBtn.classList.toggle('is-visible', relX >= rect.width - edgeZone);
    });

    stripContainer.addEventListener('pointerleave', () => {
      scrollLeftBtn.classList.remove('is-visible');
      scrollRightBtn.classList.remove('is-visible');
    });

    scrollLeftBtn.addEventListener('click', () => {
      thumbsContainer.scrollBy({ left: -460, behavior: 'smooth' });
    });

    scrollRightBtn.addEventListener('click', () => {
      thumbsContainer.scrollBy({ left: 460, behavior: 'smooth' });
    });
  }

  if (autoplayBtn) {
    autoplayBtn.addEventListener('click', () => {
      isPlaying = !isPlaying;
      if (autoplayIcon) autoplayIcon.textContent = isPlaying ? 'pause' : 'play_arrow';
      autoplayBtn.setAttribute('aria-label', isPlaying ? 'Pause slideshow' : 'Play slideshow');
      if (isPlaying) startAutoplay();
      else stopAutoplay();
    });
  }

  if (bgStage) {
    bgStage.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0].screenX;
      },
      { passive: true }
    );
    bgStage.addEventListener(
      'touchend',
      (e) => {
        const dx = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(dx) > 40) {
          goTo(dx < 0 ? currentIndex + 1 : currentIndex - 1);
          startAutoplay();
        }
      },
      { passive: true }
    );
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      goTo(currentIndex - 1);
      startAutoplay();
    }
    if (e.key === 'ArrowRight') {
      goTo(currentIndex + 1);
      startAutoplay();
    }
  });

  buildShowcase();
  updateShowcaseUI();
  startAutoplay();
})();

/* =========================================================================
   6. VINTAGE LETTER: WHITE -> YELLOW REVEAL + SMOKE + BURNT EDGES ON CLICK
   ========================================================================= */
(function initParchmentReveal() {
  const section = document.getElementById('letter-section');
  const coverCanvas = document.getElementById('paper-reveal-canvas');
  const burnCanvas = document.getElementById('paper-burn-canvas');
  const smokeCanvas = document.getElementById('paper-smoke-canvas');
  const revealAllBtn = document.getElementById('paper-reveal-all-btn');
  const resetBtn = document.getElementById('paper-reset-btn');
  const letterCard = document.getElementById('secret-letter-card');

  if (!section || !coverCanvas || !smokeCanvas || !letterCard) return;

  const coverCtx = coverCanvas.getContext('2d');
  const burnCtx = burnCanvas ? burnCanvas.getContext('2d') : null;
  const smokeCtx = smokeCanvas.getContext('2d');
  const metalStrip = document.getElementById('move-cursor-strip');
  const paragraphs = Array.from(letterCard.querySelectorAll('p'));
  const puffs = [];
  let width = 0;
  let height = 0;
  let isBurned = false;
  let burnAnimId = null;
  const BRUSH_R = 85;

  // Wrap each word in a span so we know exact letter positions and whether each word is already revealed
  const wordTokens = [];
  paragraphs.forEach((p) => {
    const words = p.textContent.trim().split(/\s+/);
    p.textContent = '';
    words.forEach((word, idx) => {
      const span = document.createElement('span');
      span.className = 'letter-word';
      span.dataset.revealed = '0';
      span.textContent = word;
      p.appendChild(span);
      wordTokens.push(span);
      if (idx < words.length - 1) {
        p.appendChild(document.createTextNode(' '));
      }
    });
  });

  function resetRevealedState() {
    wordTokens.forEach((el) => {
      el.dataset.revealed = '0';
    });
  }

  function getStripBottom() {
    if (!metalStrip) return 0;
    // Use offsetTop + offsetHeight - 2 so burn tucks seamlessly behind the red strip with zero yellow gap
    return Math.max(0, metalStrip.offsetTop + metalStrip.offsetHeight - 2);
  }

  function drawParchmentCover() {
    if (!width || !height) return;
    coverCtx.globalCompositeOperation = 'source-over';
    coverCtx.clearRect(0, 0, width, height);

    // Clean vintage white paper cover (turns yellow underneath as cursor reveals)
    const grad = coverCtx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#fcfaf4');
    grad.addColorStop(0.5, '#f7f4ea');
    grad.addColorStop(1, '#f2ede0');
    coverCtx.fillStyle = grad;
    coverCtx.fillRect(0, 0, width, height);

    // Subtle organic paper texture mottling (no straight lines/tiles)
    for (let i = 0; i < 12; i++) {
      const bx = Math.random() * width;
      const by = Math.random() * height;
      const br = 80 + Math.random() * 190;
      const stain = coverCtx.createRadialGradient(bx, by, 0, bx, by, br);
      stain.addColorStop(0, 'rgba(218, 206, 178, 0.16)');
      stain.addColorStop(1, 'rgba(218, 206, 178, 0)');
      coverCtx.fillStyle = stain;
      coverCtx.fillRect(0, 0, width, height);
    }

    // Fine organic paper fibers
    coverCtx.strokeStyle = 'rgba(170, 155, 125, 0.09)';
    coverCtx.lineWidth = 1;
    for (let i = 0; i < 110; i++) {
      const fx = Math.random() * width;
      const fy = Math.random() * height;
      const fl = 5 + Math.random() * 14;
      const fa = Math.random() * Math.PI * 2;
      coverCtx.beginPath();
      coverCtx.moveTo(fx, fy);
      coverCtx.lineTo(fx + Math.cos(fa) * fl, fy + Math.sin(fa) * fl);
      coverCtx.stroke();
    }

    // Leave the top red strip uncovered
    const stripBottom = getStripBottom();
    if (stripBottom > 0) {
      coverCtx.clearRect(0, 0, width, stripBottom);
    }
  }

  function fbmNoise(t, seedOffset) {
    return (
      0.5 * Math.sin(t * 0.028 + seedOffset) +
      0.28 * Math.sin(t * 0.073 + seedOffset * 1.7) +
      0.15 * Math.sin(t * 0.17 + seedOffset * 2.9) +
      0.07 * Math.sin(t * 0.39 + seedOffset * 4.1)
    );
  }

  function renderBurntEdges(progress) {
    if (!burnCtx || !width || !height) return;
    burnCtx.clearRect(0, 0, width, height);
    if (progress <= 0) return;

    const topY = getStripBottom();
    const p = Math.min(1, progress);
    const h = height - topY;
    if (h <= 0) return;

    // Strictly clip all burn marks inside the letter area (never over the red strip)
    burnCtx.save();
    burnCtx.beginPath();
    burnCtx.rect(0, topY, width, h);
    burnCtx.clip();

    const step = 6;
    const cornerBoost = (u) => {
      // Deeper organic burn near corners
      const d = Math.min(u, 1 - u);
      return d < 0.18 ? (1 - d / 0.18) * 18 : 0;
    };

    const buildInnerLoop = (baseDepth, noiseAmp) => {
      const pts = [];
      // Top edge (left -> right)
      for (let x = 0; x <= width; x += step) {
        const u = x / width;
        const d = (baseDepth + cornerBoost(u) + fbmNoise(x, 1.1) * noiseAmp) * p;
        pts.push([x, topY + Math.max(2, d)]);
      }
      // Right edge (top -> bottom)
      for (let y = topY; y <= height; y += step) {
        const u = (y - topY) / h;
        const d = (baseDepth + cornerBoost(u) + fbmNoise(y, 3.4) * noiseAmp) * p;
        pts.push([width - Math.max(2, d), y]);
      }
      // Bottom edge (right -> left)
      for (let x = width; x >= 0; x -= step) {
        const u = x / width;
        const d = (baseDepth + cornerBoost(u) + fbmNoise(x, 5.7) * noiseAmp) * p;
        pts.push([x, height - Math.max(2, d)]);
      }
      // Left edge (bottom -> top)
      for (let y = height; y >= topY; y -= step) {
        const u = (y - topY) / h;
        const d = (baseDepth + cornerBoost(u) + fbmNoise(y, 8.2) * noiseAmp) * p;
        pts.push([Math.max(2, d), y]);
      }
      return pts;
    };

    const traceOuterMinusInner = (innerPts) => {
      burnCtx.beginPath();
      // Outer rectangle clockwise
      burnCtx.moveTo(0, topY);
      burnCtx.lineTo(width, topY);
      burnCtx.lineTo(width, height);
      burnCtx.lineTo(0, height);
      burnCtx.closePath();

      // Inner jagged loop counter-clockwise (creates even-odd / nonzero cutout ring)
      burnCtx.moveTo(innerPts[innerPts.length - 1][0], innerPts[innerPts.length - 1][1]);
      for (let i = innerPts.length - 2; i >= 0; i--) {
        burnCtx.lineTo(innerPts[i][0], innerPts[i][1]);
      }
      burnCtx.closePath();
    };

    // 1. Soft toasted amber-brown singed halo
    const singePts = buildInnerLoop(42, 22);
    burnCtx.save();
    burnCtx.filter = 'blur(12px)';
    traceOuterMinusInner(singePts);
    burnCtx.fillStyle = `rgba(155, 76, 16, ${(0.58 * p).toFixed(3)})`;
    burnCtx.fill('evenodd');
    burnCtx.restore();

    // 2. Medium roasted brown transition band
    const brownPts = buildInnerLoop(24, 15);
    burnCtx.save();
    burnCtx.filter = 'blur(4px)';
    traceOuterMinusInner(brownPts);
    burnCtx.fillStyle = `rgba(74, 30, 8, ${(0.82 * p).toFixed(3)})`;
    burnCtx.fill('evenodd');
    burnCtx.restore();

    // 3. Crisp jagged charred black outer paper edge
    const charPts = buildInnerLoop(11, 9);
    traceOuterMinusInner(charPts);
    burnCtx.fillStyle = `rgba(18, 8, 4, ${(0.96 * p).toFixed(3)})`;
    burnCtx.fill('evenodd');

    // Subtle ember glow along the inner charred rim while actively burning
    if (p < 0.98) {
      burnCtx.save();
      burnCtx.strokeStyle = `rgba(255, 95, 25, ${(0.85 * (1 - p)).toFixed(3)})`;
      burnCtx.lineWidth = 2;
      burnCtx.beginPath();
      burnCtx.moveTo(charPts[0][0], charPts[0][1]);
      for (let i = 1; i < charPts.length; i++) {
        burnCtx.lineTo(charPts[i][0], charPts[i][1]);
      }
      burnCtx.closePath();
      burnCtx.stroke();
      burnCtx.restore();
    }

    // 4. Fine corner ash & soot speckles
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    const corners = [
      [0, topY],
      [width, topY],
      [0, height],
      [width, height]
    ];
    corners.forEach(([kx, ky]) => {
      for (let s = 0; s < Math.floor(65 * p); s++) {
        const dx = (kx === 0 ? 1 : -1) * Math.pow(rand(), 1.8) * 90;
        const dy = (ky === topY ? 1 : -1) * Math.pow(rand(), 1.8) * 80;
        burnCtx.fillStyle = `rgba(28, 12, 5, ${(0.25 + rand() * 0.55) * p})`;
        burnCtx.fillRect(kx + dx, ky + dy, 1 + rand() * 1.8, 1 + rand() * 1.8);
      }
    });

    burnCtx.restore();
  }

  function triggerBurnEdges() {
    if (isBurned) return;
    isBurned = true;
    const start = performance.now();
    const duration = 1200;

    // Emit dark smoke along the edges as they burn
    const topY = getStripBottom();
    for (let i = 0; i < 10; i++) {
      emitSmoke((width / 9) * i, topY + 12, 2);
      emitSmoke((width / 9) * i, height - 12, 2);
    }
    for (let i = 0; i < 6; i++) {
      const y = topY + ((height - topY) / 5) * i;
      emitSmoke(14, y, 2);
      emitSmoke(width - 14, y, 2);
    }

    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      renderBurntEdges(1 - Math.pow(1 - t, 2));
      if (t < 1) {
        burnAnimId = requestAnimationFrame(step);
      }
    }
    if (burnAnimId) cancelAnimationFrame(burnAnimId);
    burnAnimId = requestAnimationFrame(step);
  }

  function resize() {
    const rect = section.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;

    coverCanvas.width = width * dpr;
    coverCanvas.height = height * dpr;
    coverCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (burnCanvas && burnCtx) {
      burnCanvas.width = width * dpr;
      burnCanvas.height = height * dpr;
      burnCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (isBurned) renderBurntEdges(1);
    }

    smokeCanvas.width = width * dpr;
    smokeCanvas.height = height * dpr;
    smokeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    drawParchmentCover();
    resetRevealedState();
  }

  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('load', resize);

  function handlePointerUpdate(clientX, clientY) {
    pointerX = clientX;
    pointerY = clientY;
    if (domCore) {
      domCore.style.opacity = '1';
      domCore.style.transform = `translate3d(${clientX}px, ${clientY}px, 0)`;
    }
    if (!hasMoved) {
      prevPointerX = pointerX;
      prevPointerY = pointerY;
      hasMoved = true;
    }

    const dx = pointerX - prevPointerX;
    const dy = pointerY - prevPointerY;
    const dist = Math.hypot(dx, dy);

    if (dist > 3) {
      const count = Math.min(8, Math.max(3, Math.floor(dist / 6)));
      spawnFirecracker(pointerX, pointerY, count, dx, dy);
      prevPointerX = pointerX;
      prevPointerY = pointerY;
    }
  }

  window.addEventListener('pointermove', (e) => handlePointerUpdate(e.clientX, e.clientY), { capture: true, passive: true });
  window.addEventListener('mousemove', (e) => handlePointerUpdate(e.clientX, e.clientY), { capture: true, passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(resize);
  }

  function emitSmoke(x, y, count) {
    const now = performance.now();
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.5;
      const speed = 0.4 + Math.random() * 1.1;
      puffs.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 10,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.45,
        radius: 12 + Math.random() * 20,
        grow: 0.3 + Math.random() * 0.4,
        born: now,
        life: 900 + Math.random() * 650,
        alpha: 0.3 + Math.random() * 0.22
      });
    }
  }

  function eraseAt(x, y) {
    coverCtx.save();
    coverCtx.globalCompositeOperation = 'destination-out';
    const g = coverCtx.createRadialGradient(x, y, BRUSH_R * 0.2, x, y, BRUSH_R);
    g.addColorStop(0, 'rgba(0, 0, 0, 1)');
    g.addColorStop(0.65, 'rgba(0, 0, 0, 0.85)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    coverCtx.fillStyle = g;
    coverCtx.beginPath();
    coverCtx.arc(x, y, BRUSH_R, 0, Math.PI * 2);
    coverCtx.fill();
    coverCtx.restore();
  }

  function revealWordsNear(secRect, cursorX, cursorY) {
    const triggerR = BRUSH_R * 0.78;
    for (let i = 0; i < wordTokens.length; i++) {
      const el = wordTokens[i];
      if (el.dataset.revealed === '1') continue;

      const r = el.getBoundingClientRect();
      const wx = r.left - secRect.left + r.width / 2;
      const wy = r.top - secRect.top + r.height / 2;

      if (Math.hypot(wx - cursorX, wy - cursorY) <= triggerR) {
        el.dataset.revealed = '1';
        // Smoke originates directly from the letters being revealed, and never again once revealed
        emitSmoke(wx, wy, 2);
      }
    }
  }

  function updateTextLight(clientX, clientY) {
    // Compute cursor position relative to each individual <p> so there is only ONE light reflection
    paragraphs.forEach((p) => {
      const r = p.getBoundingClientRect();
      p.style.setProperty('--px', `${clientX - r.left}px`);
      p.style.setProperty('--py', `${clientY - r.top}px`);
    });
    if (metalStrip) {
      const mr = metalStrip.getBoundingClientRect();
      metalStrip.style.setProperty('--mx', `${clientX - mr.left}px`);
      metalStrip.style.setProperty('--my', `${clientY - mr.top}px`);
    }
  }

  function handleMove(clientX, clientY) {
    const secRect = section.getBoundingClientRect();
    const x = clientX - secRect.left;
    const y = clientY - secRect.top;
    if (x < 0 || y < 0 || x > width || y > height) return;

    updateTextLight(clientX, clientY);
    eraseAt(x, y);
    revealWordsNear(secRect, x, y);
  }

  section.addEventListener('pointermove', (e) => {
    handleMove(e.clientX, e.clientY);
  });

  section.addEventListener('pointerleave', () => {
    paragraphs.forEach((p) => {
      p.style.setProperty('--px', '-600px');
      p.style.setProperty('--py', '-600px');
    });
    if (metalStrip) {
      metalStrip.style.setProperty('--mx', '-400px');
    }
  });

  section.addEventListener('pointerdown', (e) => {
    handleMove(e.clientX, e.clientY);

    // If clicked near any edge of the letter section, burn the entire section's edges
    const secRect = section.getBoundingClientRect();
    const x = e.clientX - secRect.left;
    const y = e.clientY - secRect.top;
    const topY = getStripBottom();
    const edgeMargin = 90;
    const nearEdge =
      x <= edgeMargin ||
      x >= width - edgeMargin ||
      (y >= topY && y <= topY + edgeMargin) ||
      y >= height - edgeMargin;

    if (nearEdge) {
      triggerBurnEdges();
    }
  });

  if (revealAllBtn) {
    revealAllBtn.addEventListener('click', () => {
      const secRect = section.getBoundingClientRect();
      coverCtx.clearRect(0, 0, width, height);
      wordTokens.forEach((el, idx) => {
        if (el.dataset.revealed !== '1') {
          el.dataset.revealed = '1';
          if (idx % 4 === 0) {
            const r = el.getBoundingClientRect();
            emitSmoke(r.left - secRect.left + r.width / 2, r.top - secRect.top + r.height / 2, 2);
          }
        }
      });
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      isBurned = false;
      if (burnAnimId) cancelAnimationFrame(burnAnimId);
      if (burnCtx) burnCtx.clearRect(0, 0, width, height);
      drawParchmentCover();
      resetRevealedState();
    });
  }

  function renderSmoke(now) {
    smokeCtx.clearRect(0, 0, width, height);

    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      const age = now - p.born;
      if (age >= p.life) {
        puffs.splice(i, 1);
        continue;
      }
      const t = age / p.life;
      p.x += p.vx + Math.sin(age * 0.008 + i) * 0.25;
      p.y += p.vy;
      p.radius += p.grow;

      const curAlpha = Math.min(0.75, p.alpha * 1.45 * (1 - t));
      const grad = smokeCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
      grad.addColorStop(0, `rgba(38, 22, 18, ${curAlpha.toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(68, 42, 34, ${(curAlpha * 0.65).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(95, 65, 52, 0)');

      smokeCtx.fillStyle = grad;
      smokeCtx.beginPath();
      smokeCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      smokeCtx.fill();
    }

    requestAnimationFrame(renderSmoke);
  }
  requestAnimationFrame(renderSmoke);
})();
