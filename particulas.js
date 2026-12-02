// ============================================================================
// ARCHIVO: particulas.js
// Módulo de Efectos Visuales 60 FPS para Oráculo del Velo Astral
// - ParticleCanvas (Canvas 2D optimizado con fast-path móvil y esquirlas GPU)
// - CrackOverlay (Grietas de luz radiales sobre el dorso)
// - RevealStage (Destello, ondas expansivas y rayos de revelación)
// - useTrauma (Sacudida de cámara con decaimiento cuadrático)
// - runRevealSequence (Secuenciador de tiempos CHARGE -> DETONATE -> REVEAL)
// Expone: window.VeloFX
// ============================================================================

const PARTICULAS_SOURCE = `
const { useEffect, useRef, useMemo, useCallback, forwardRef, useImperativeHandle, memo } = React;
const Motion = window.Motion || {};
const { motion, AnimatePresence, useReducedMotion = () => false } = Motion;

const T = { CHARGE: 1220, DIP: 110, SETTLE: 1600 };
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];
const EASE_IN_EXPO = [0.7, 0, 0.84, 0];
const TAU = Math.PI * 2;
const rand = (min, max) => min + Math.random() * (max - min);

function mulberry32(seed) {
  let a = seed | 0;
  return function nextRand() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildGlowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,250,225,1)");
  grad.addColorStop(0.28, "rgba(253,224,71,0.68)");
  grad.addColorStop(0.62, "rgba(245,158,11,0.18)");
  grad.addColorStop(1, "rgba(245,158,11,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return c;
}

function buildShardTextures() {
  const polys = [
    [[48, 4], [90, 70], [32, 92], [8, 42]],
    [[36, 6], [88, 34], [68, 90], [14, 68]],
    [[48, 5], [86, 88], [10, 88]]
  ];
  const palettes = [
    ["#3b1754", "#160b24", "#07050a"],
    ["#ffd85e", "#98551a", "#26130a"],
    ["#291338", "#120820", "#090610"]
  ];
  return polys.map(function (pts, idx) {
    const c = document.createElement("canvas");
    c.width = c.height = 96;
    const ctx = c.getContext("2d");
    ctx.beginPath();
    pts.forEach(function (pt, pIdx) {
      if (pIdx === 0) ctx.moveTo(pt[0], pt[1]);
      else ctx.lineTo(pt[0], pt[1]);
    });
    ctx.closePath();
    const g = ctx.createLinearGradient(0, 0, 96, 96);
    const pal = palettes[idx];
    g.addColorStop(0, pal[0]);
    g.addColorStop(0.5, pal[1]);
    g.addColorStop(1, pal[2]);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2.6;
    ctx.stroke();
    return c;
  });
}

const ParticleCanvas = forwardRef(function ParticleCanvas({ originRef, quality = "HIGH", isMobile = false }, ref) {
  const canvasRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const isLite = isMobile || quality === "LOW";
  const maxParticles = isLite ? 72 : quality === "ULTRA" ? 540 : quality === "HIGH" ? 380 : 180;

  const stateRef = useRef({
    parts: [],
    shards: [],
    raf: 0,
    last: 0,
    charge: null,
    acc: 0,
    glow: null,
    shardImgs: null,
    ctx: null,
    w: 0,
    h: 0,
    dpr: 1,
    lite: isLite
  });
  stateRef.current.lite = isLite;

  const getOrigin = useCallback(function () {
    const rect = originRef && originRef.current ? originRef.current.getBoundingClientRect() : null;
    if (rect) {
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, w: rect.width, h: rect.height };
    }
    return { x: stateRef.current.w / 2, y: stateRef.current.h / 2, w: 220, h: 340 };
  }, [originRef]);

  const pushPart = useCallback(function (p) {
    if (stateRef.current.parts.length < maxParticles) stateRef.current.parts.push(p);
  }, [maxParticles]);

  const pushShard = useCallback(function (sh) {
    if (stateRef.current.shards.length < 22) stateRef.current.shards.push(sh);
  }, []);

  const tick = useCallback(function (now) {
    const st = stateRef.current;
    const ctx = st.ctx;
    if (!ctx) return;
    const dt = Math.min((now - st.last) / 1000, 0.033);
    st.last = now;
    const dpr = st.dpr;
    const lite = st.lite;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, st.w, st.h);
    ctx.globalCompositeOperation = lite ? "source-over" : "lighter";

    if (st.charge) {
      const progress = (now - st.charge.start) / st.charge.dur;
      if (progress >= 1) {
        st.charge = null;
      } else {
        const o = getOrigin();
        const radiusMax = Math.max(o.w, o.h);
        st.acc += (lite ? (16 + progress * progress * 56) : (36 + progress * progress * 185)) * dt;
        while (st.acc >= 1) {
          st.acc -= 1;
          const ang = Math.random() * TAU;
          const dist = rand(radiusMax * 0.55, radiusMax * 1.04);
          const x0 = o.x + Math.cos(ang) * dist;
          const y0 = o.y + Math.sin(ang) * dist;
          pushPart({
            kind: 3, x0: x0, y0: y0, x: x0, y: y0,
            tx: o.x + rand(-0.18, 0.18) * o.w,
            ty: o.y + rand(-0.18, 0.18) * o.h,
            life: rand(0.36, 0.68), age: 0, size: rand(7, 14), seed: Math.random() * 10
          });
        }
      }
    }

    const parts = st.parts;
    let brightSparks = false;
    let warmSparks = false;
    ctx.lineCap = "round";

    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.age += dt;
      if (p.age >= p.life) {
        parts[i] = parts[parts.length - 1];
        parts.pop();
        continue;
      }
      const k = p.age / p.life;

      if (p.kind === 0) {
        const drag = Math.exp(-p.drag * dt);
        p.vx *= drag;
        p.vy = p.vy * drag + p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p._k = k;
        if (k < 0.45) brightSparks = true;
        else warmSparks = true;
      } else if (p.kind === 1) {
        const drag = Math.exp(-p.drag * dt);
        p.vx *= drag;
        p.vy = p.vy * drag + p.g * dt;
        p.x += p.vx * dt + Math.sin(p.age * 2.4 + p.seed) * 14 * dt;
        p.y += p.vy * dt;
        const flick = lite ? 0.9 : (0.78 + 0.22 * Math.sin(p.age * 16 + p.seed * 3));
        const alpha = (1 - k) * Math.min(1, k / 0.08) * flick;
        const sz = p.size * (1 - k * 0.5);
        ctx.globalAlpha = alpha;
        ctx.drawImage(st.glow, p.x - sz * 0.5, p.y - sz * 0.5, sz, sz);
      } else if (p.kind === 2) {
        const drag = Math.exp(-p.drag * dt);
        p.vx *= drag;
        p.vy = p.vy * drag + p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const tw = 0.5 + 0.5 * Math.sin(p.age * p.tw + p.seed);
        const r = p.size * (0.6 + 0.8 * tw);
        ctx.globalAlpha = (1 - k) * tw * 0.65;
        ctx.drawImage(st.glow, p.x - r * 2, p.y - r * 2, r * 4, r * 4);
      } else {
        const ease = k * k * k;
        p.x = p.x0 + (p.tx - p.x0) * ease + Math.sin(k * 6 + p.seed) * (1 - k) * 16;
        p.y = p.y0 + (p.ty - p.y0) * ease + Math.cos(k * 6 + p.seed) * (1 - k) * 16;
        const sz = p.size * (0.5 + (1 - k) * 0.5);
        ctx.globalAlpha = Math.min(1, k / 0.2) * (1 - k * 0.4);
        ctx.drawImage(st.glow, p.x - sz * 0.5, p.y - sz * 0.5, sz, sz);
      }
    }

    if (brightSparks) {
      ctx.globalAlpha = 0.95;
      ctx.strokeStyle = "#fff5c8";
      ctx.lineWidth = lite ? 2.1 : 2.5;
      ctx.beginPath();
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (p.kind === 0 && p._k < 0.45) {
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.038, p.y - p.vy * 0.038);
        }
      }
      ctx.stroke();
    }
    if (warmSparks) {
      ctx.globalAlpha = 0.52;
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = lite ? 1.5 : 1.8;
      ctx.beginPath();
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (p.kind === 0 && p._k >= 0.45) {
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
        }
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    const shards = st.shards;
    if (shards.length > 0 && st.shardImgs) {
      ctx.globalCompositeOperation = "source-over";
      for (let i = shards.length - 1; i >= 0; i--) {
        const sh = shards[i];
        sh.age += dt;
        if (sh.age >= sh.life) {
          shards[i] = shards[shards.length - 1];
          shards.pop();
          continue;
        }
        const k = sh.age / sh.life;
        const drag = Math.exp(-sh.drag * dt);
        sh.vx *= drag;
        sh.vy = sh.vy * drag + sh.g * dt;
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        sh.rot += sh.spin * dt;
        sh.flip += sh.flipSpeed * dt;

        const sc = sh.size * (1 + Math.pow(k, 1.8) * 4.2);
        const flipCos = Math.cos(sh.flip);
        const alpha = k < 0.78 ? 1 : Math.max(0, 1 - (k - 0.78) / 0.22);
        const cosR = Math.cos(sh.rot) * dpr;
        const sinR = Math.sin(sh.rot) * dpr;

        ctx.globalAlpha = alpha;
        ctx.setTransform(cosR * flipCos, sinR * flipCos, -sinR, cosR, sh.x * dpr, sh.y * dpr);
        ctx.drawImage(st.shardImgs[sh.variant], -sc * 0.5, -sc * 0.5, sc, sc);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;
    }

    if (parts.length || shards.length || st.charge) {
      st.raf = requestAnimationFrame(tick);
    } else {
      st.raf = 0;
      ctx.clearRect(0, 0, st.w, st.h);
      if (canvasRef.current) canvasRef.current.style.visibility = "hidden";
    }
  }, [getOrigin, pushPart]);

  const ensureLoop = useCallback(function () {
    const st = stateRef.current;
    if (canvasRef.current) canvasRef.current.style.visibility = "visible";
    if (!st.raf) {
      st.last = performance.now();
      st.raf = requestAnimationFrame(tick);
    }
  }, [tick]);

  useEffect(function () {
    const canvas = canvasRef.current;
    const st = stateRef.current;
    st.ctx = canvas.getContext("2d", { alpha: true }) || canvas.getContext("2d");
    st.glow = buildGlowTexture();
    st.shardImgs = buildShardTextures();
    const onResize = function () {
      const mobileNow = window.innerWidth < 768;
      st.dpr = mobileNow ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      st.w = window.innerWidth;
      st.h = window.innerHeight;
      canvas.width = Math.round(st.w * st.dpr);
      canvas.height = Math.round(st.h * st.dpr);
      st.ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
    };
    onResize();
    window.addEventListener("resize", onResize, { passive: true });
    return function () {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    };
  }, []);

  useImperativeHandle(ref, function () {
    return {
      startCharge: function (durationMs) {
        if (reduceMotion || quality === "LOW") return;
        stateRef.current.charge = { start: performance.now(), dur: durationMs };
        ensureLoop();
      },
      stopCharge: function () {
        stateRef.current.charge = null;
      },
      burst: function (customOrigin) {
        const o = customOrigin || getOrigin();
        const isMicro = Boolean(customOrigin);
        const lite = stateRef.current.lite;
        const mult = (reduceMotion ? 0.16 : lite ? 0.22 : quality === "ULTRA" ? 0.8 : quality === "HIGH" ? 0.64 : 0.36) * (isMicro ? 0.42 : 1);
        const count = function (base) { return Math.round(base * mult); };
        const lifeMult = lite ? 0.62 : 1;
        const randomPoint = function () {
          return { x: o.x + rand(-0.36, 0.36) * (o.w || 200), y: o.y + rand(-0.36, 0.36) * (o.h || 200) };
        };

        for (let i = 0; i < count(115); i++) {
          const a = Math.random() * TAU;
          const sp = (lite ? 220 : 250) + Math.pow(Math.random(), 2) * (lite ? 880 : 1320);
          const pt = randomPoint();
          pushPart({ kind: 0, x: pt.x, y: pt.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 2.6, g: 360, life: rand(0.42, 0.94) * lifeMult, age: 0, size: rand(1.1, 2.2), _k: 0 });
        }
        const ringCount = count(30);
        for (let i = 0; i < ringCount; i++) {
          const a = (i / ringCount) * TAU;
          const ringSp = lite ? 750 : 1040;
          pushPart({ kind: 0, x: o.x, y: o.y, vx: Math.cos(a) * ringSp, vy: Math.sin(a) * ringSp, drag: 2.9, g: 0, life: 0.62 * lifeMult, age: 0, size: 2.1, _k: 0 });
        }
        for (let i = 0; i < count(76); i++) {
          const a = Math.random() * TAU;
          const sp = rand(60, lite ? 330 : 450);
          const pt = randomPoint();
          pushPart({ kind: 1, x: pt.x, y: pt.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70, drag: 1.25, g: -65, life: rand(0.95, 1.85) * lifeMult, age: 0, size: rand(8, lite ? 18 : 22), seed: Math.random() * 10 });
        }
        if (!lite) {
          for (let i = 0; i < count(36); i++) {
            const a = Math.random() * TAU;
            const sp = rand(60, 430);
            const pt = randomPoint();
            pushPart({ kind: 2, x: pt.x, y: pt.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 1.5, g: -20, life: rand(0.9, 1.85), age: 0, size: rand(2, 4.2), tw: rand(8, 18), seed: Math.random() * 10 });
          }
        }
        if (quality === "ULTRA" && !lite && !reduceMotion && !isMicro) {
          for (let i = 0; i < 18; i++) {
            const a = Math.random() * TAU;
            const sp = rand(280, 1750);
            const pt = randomPoint();
            pushShard({
              x: pt.x, y: pt.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120,
              drag: 0.9, g: 580, life: rand(0.7, 1.2), age: 0, size: rand(18, 38),
              rot: Math.random() * TAU, spin: rand(-10, 10),
              flip: Math.random() * TAU, flipSpeed: rand(6, 14),
              variant: i % 3
            });
          }
        }
        if (lite && !isMicro && navigator.vibrate) {
          try { navigator.vibrate(35); } catch (e) {}
        }
        ensureLoop();
      }
    };
  }, [ensureLoop, getOrigin, reduceMotion, quality, pushPart, pushShard]);

  return <canvas ref={canvasRef} aria-hidden style={{ visibility: "hidden" }} className="pointer-events-none fixed inset-0 z-[60] h-full w-full" />;
});

function toPath(pts) {
  return pts.map(function (pt, i) {
    return (i ? "L" : "M") + pt[0].toFixed(1) + "," + pt[1].toFixed(1);
  }).join(" ");
}

function buildCracks(seed, quality) {
  const rnd = mulberry32(seed || 7);
  const out = [];
  const mainCount = quality === "HIGH" || quality === "ULTRA" ? 7 : quality === "MEDIUM" ? 5 : 3;
  for (let i = 0; i < mainCount; i++) {
    let ang = (i / mainCount) * TAU + (rnd() - 0.5) * 0.6;
    let x = 250;
    let y = 370;
    const pts = [[x, y]];
    const segs = quality === "LOW" ? 3 : 5 + Math.floor(rnd() * 3);
    const delay = i * 0.05;
    for (let s = 0; s < segs; s++) {
      ang += (rnd() - 0.5) * 0.7;
      const len = 45 + rnd() * 45;
      x += Math.cos(ang) * len;
      y += Math.sin(ang) * len;
      pts.push([x, y]);
      if (quality !== "LOW" && s >= 1 && rnd() < 0.5) {
        let bx = x;
        let by = y;
        let ba = ang + (rnd() < 0.5 ? -1 : 1) * (0.6 + rnd() * 0.6);
        const branchPts = [[bx, by]];
        const bSegs = 2 + Math.floor(rnd() * 2);
        for (let b = 0; b < bSegs; b++) {
          ba += (rnd() - 0.5) * 0.6;
          const bLen = 20 + rnd() * 25;
          bx += Math.cos(ba) * bLen;
          by += Math.sin(ba) * bLen;
          branchPts.push([bx, by]);
        }
        out.push({ d: toPath(branchPts), delay: delay + 0.6 * ((s + 1) / segs), dur: 0.4, w: 0.6 });
      }
    }
    out.push({ d: toPath(pts), delay: delay, dur: 0.6, w: 1 });
  }
  return out;
}

const CrackOverlay = memo(function CrackOverlay({ seed = 7, quality = "HIGH", isMobile = false }) {
  const isLite = isMobile || quality === "LOW";
  const cracks = useMemo(function () {
    return buildCracks(seed, isLite ? "LOW" : quality);
  }, [seed, quality, isLite]);
  const chargeSec = T.CHARGE / 1000;
  const layers = isLite
    ? [{ sw: 5.5, stroke: "#fef08a", op: 0.98 }]
    : [{ sw: 14, stroke: "#f59e0b", op: 0.34 }, { sw: 5, stroke: "#fde047", op: 0.96 }, { sw: 1.8, stroke: "#fffdf0", op: 1 }];

  return (
    <motion.div className="pointer-events-none absolute inset-0 z-50 rounded-xl overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }}>
      <svg viewBox="0 0 500 740" className="absolute inset-0 h-full w-full">
        {layers.map(function (L) {
          return (
            <g key={L.sw} opacity={L.op}>
              {cracks.map(function (c, i) {
                return (
                  <motion.path
                    key={i}
                    d={c.d}
                    fill="none"
                    stroke={L.stroke}
                    strokeWidth={L.sw * c.w}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ pathLength: { duration: c.dur, delay: c.delay, ease: [0.2, 0.8, 0.2, 1] }, opacity: { duration: 0.05, delay: c.delay } }}
                  />
                );
              })}
            </g>
          );
        })}
      </svg>
      <motion.div
        className={"absolute inset-0 " + (isLite ? "" : "mix-blend-screen")}
        style={{
          background: "radial-gradient(circle at center, rgba(255,250,225,0.92) 0%, rgba(253,224,71,0.62) 30%, rgba(245,158,11,0.28) 54%, transparent 74%)",
          willChange: "transform, opacity"
        }}
        initial={{ opacity: 0, scale: 0.35 }}
        animate={{ opacity: [0, 0.45, 0.98], scale: [0.35, 1, 1.65] }}
        transition={{ duration: chargeSec, times: [0, 0.6, 1], ease: EASE_IN_EXPO }}
      />
    </motion.div>
  );
});

function runRevealSequence({ onCharge, onDip, onDetonate, onReveal, onSettle }) {
  const ids = [];
  const schedule = function (ms, fn) { if (fn) ids.push(setTimeout(fn, ms)); };
  onCharge && onCharge();
  schedule(T.CHARGE - T.DIP, onDip);
  schedule(T.CHARGE, onDetonate);
  schedule(T.CHARGE + 95, onReveal);
  schedule(T.CHARGE + T.SETTLE, onSettle);
  return function cancelSeq() { ids.forEach(clearTimeout); };
}

function useTrauma(targetRef, opts) {
  const cfg = opts || {};
  const maxOffset = cfg.maxOffset !== undefined ? cfg.maxOffset : 18;
  const maxAngle = cfg.maxAngle !== undefined ? cfg.maxAngle : 1.5;
  const decay = cfg.decay !== undefined ? cfg.decay : 1.7;
  const reduceMotion = useReducedMotion();
  const traumaRef = useRef(0);
  const rafRef = useRef(0);
  const lastRef = useRef(0);
  const rumbleTimerRef = useRef(0);

  const step = useCallback(function (now) {
    const el = targetRef.current;
    if (!el) {
      rafRef.current = 0;
      return;
    }
    const dt = Math.min((now - lastRef.current) / 1000, 0.05);
    lastRef.current = now;
    traumaRef.current = Math.max(0, traumaRef.current - decay * dt);
    const shake = traumaRef.current * traumaRef.current;
    if (shake > 0.0004) {
      const t = now * 0.05;
      const wave = function (k) { return Math.sin(t * k) * Math.cos(t * k * 0.7 + k); };
      el.style.transform = "translate3d(" + (maxOffset * shake * wave(1.3)) + "px, " + (maxOffset * shake * wave(2.1)) + "px, 0) rotate(" + (maxAngle * shake * wave(3.7)) + "deg)";
      rafRef.current = requestAnimationFrame(step);
    } else {
      el.style.transform = "";
      rafRef.current = 0;
    }
  }, [targetRef, maxOffset, maxAngle, decay]);

  const addTrauma = useCallback(function (amount) {
    if (reduceMotion) return;
    traumaRef.current = Math.min(1, traumaRef.current + amount);
    if (!rafRef.current) {
      lastRef.current = performance.now();
      rafRef.current = requestAnimationFrame(step);
    }
  }, [reduceMotion, step]);

  const rumble = useCallback(function (durationMs) {
    if (reduceMotion) return;
    clearInterval(rumbleTimerRef.current);
    const start = performance.now();
    rumbleTimerRef.current = setInterval(function () {
      const p = (performance.now() - start) / durationMs;
      if (p >= 1) {
        clearInterval(rumbleTimerRef.current);
        return;
      }
      addTrauma(0.012 + p * p * 0.05);
    }, 80);
  }, [addTrauma, reduceMotion]);

  const stopRumble = useCallback(function () {
    clearInterval(rumbleTimerRef.current);
  }, []);

  useEffect(function () {
    return function () {
      cancelAnimationFrame(rafRef.current);
      clearInterval(rumbleTimerRef.current);
    };
  }, []);

  return { addTrauma: addTrauma, rumble: rumble, stopRumble: stopRumble };
}

const RevealStage = memo(function RevealStage({ phase, burst, origin, spreadMode, isMobile = false, quality = "HIGH" }) {
  const ox = origin ? (origin.x + "px") : "50%";
  const oy = origin ? (origin.y + "px") : "50%";
  const chargeSec = T.CHARGE / 1000;
  const isLite = isMobile || quality === "LOW";
  const rings = isLite ? [0] : [0, 1, 2];

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[55] overflow-hidden">
      {!isLite && (
        <motion.div
          className="absolute inset-0"
          style={{ background: "radial-gradient(circle at 50% 50%, transparent 25%, rgba(4,2,12,0.88) 100%)" }}
          initial={false}
          animate={{ opacity: phase === "SPREAD" || phase === "IDLE" ? 0 : phase === "CRACKING" ? 1 : 0.45 }}
          transition={phase === "CRACKING" ? { duration: chargeSec, ease: "easeIn" } : { duration: 0.9, ease: "easeOut" }}
        />
      )}
      {burst > 0 && (
        <React.Fragment>
          {!isLite && spreadMode !== "trina" && (
            <motion.div
              key={"rays-" + burst}
              className="absolute mix-blend-screen"
              style={{
                left: ox,
                top: oy,
                width: "125vmax",
                height: "125vmax",
                marginLeft: "-62.5vmax",
                marginTop: "-62.5vmax",
                backgroundImage: "repeating-conic-gradient(from 0deg, rgba(253,224,71,0) 0deg, rgba(253,224,71,0.26) 3deg, rgba(253,224,71,0) 7deg, rgba(255,240,190,0) 15deg)",
                WebkitMaskImage: "radial-gradient(circle, #000 0%, transparent 55%)",
                maskImage: "radial-gradient(circle, #000 0%, transparent 55%)",
                willChange: "transform, opacity"
              }}
              initial={{ opacity: 0, scale: 0.4, rotate: 0 }}
              animate={{ opacity: [0, 0.82, 0.3, 0], scale: [0.4, 1, 1.05, 1.1], rotate: 18 }}
              transition={{ duration: 2.4, times: [0, 0.16, 0.55, 1], ease: "easeOut" }}
            />
          )}
          <motion.div
            key={"flash-" + burst}
            className="absolute inset-0"
            style={{
              background: isLite
                ? "radial-gradient(circle at " + ox + " " + oy + ", #fffbe6 0%, rgba(253,224,71,0.82) 24%, rgba(245,158,11,0.28) 54%, transparent 82%)"
                : "radial-gradient(circle at " + ox + " " + oy + ", #fff 0%, rgba(255,246,214,0.95) 14%, rgba(253,224,71,0.58) 38%, rgba(245,158,11,0.16) 62%, transparent 80%)",
              willChange: "opacity"
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.52, 0] }}
            transition={{ duration: isLite ? 0.58 : 0.85, times: [0, 0.12, 0.38, 1], ease: "easeOut" }}
          />
          {rings.map(function (i) {
            return (
              <motion.div
                key={"ring-" + burst + "-" + i}
                className="absolute rounded-full"
                style={{
                  left: ox,
                  top: oy,
                  width: isLite ? 160 : 220,
                  height: isLite ? 160 : 220,
                  marginLeft: isLite ? -80 : -110,
                  marginTop: isLite ? -80 : -110,
                  border: (isLite ? 2 : 3 - i) + "px solid rgba(255,236,170,0.88)",
                  willChange: "transform, opacity"
                }}
                initial={{ scale: 0.25, opacity: 0.92 }}
                animate={{ scale: isLite ? 3.2 : (4.6 + i * 1.1), opacity: 0 }}
                transition={{ duration: isLite ? 0.62 : (1.0 + i * 0.14), delay: i * 0.08, ease: EASE_OUT_EXPO }}
              />
            );
          })}
        </React.Fragment>
      )}
    </div>
  );
});

window.VeloFX = {
  T: T,
  EASE_OUT_EXPO: EASE_OUT_EXPO,
  EASE_IN_EXPO: EASE_IN_EXPO,
  TAU: TAU,
  rand: rand,
  mulberry32: mulberry32,
  toPath: toPath,
  buildCracks: buildCracks,
  ParticleCanvas: ParticleCanvas,
  CrackOverlay: CrackOverlay,
  RevealStage: RevealStage,
  runRevealSequence: runRevealSequence,
  useTrauma: useTrauma
};
`;

(function compileParticulas() {
  if (typeof Babel !== "undefined") {
    const wrapped = "(function() {\n" + PARTICULAS_SOURCE + "\n})();";
    const compiled = Babel.transform(wrapped, { presets: [["react", { runtime: "classic" }]] }).code;
    (0, eval)(compiled);
    console.log("%c✦ Módulo particulas.js (VeloFX 60 FPS) activo.", "color: #fde047; font-weight: bold;");
  } else {
    console.error("Babel no está cargado antes de particulas.js");
  }
})();
