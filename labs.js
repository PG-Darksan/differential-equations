/* ==========================================================================
   微分方程式アトラス (Differential Equations Atlas) — Interactive Laboratories
   Hero Vector Flow Stage + 5 Interactive Canvas Laboratories (HiDPI & Theme-aware)
   ========================================================================== */

(function (global) {
  "use strict";

  const ENG = global.ODE_ENGINE;

  function getPalette() {
    const s = getComputedStyle(document.documentElement);
    const pick = (v, fb) => (s.getPropertyValue(v) || fb).trim() || fb;
    return {
      bg: pick("--canvas-bg", "#fcfaf5"),
      axis: pick("--canvas-axis", "#98a4af"),
      grid: pick("--canvas-grid", "rgba(24,34,41,0.07)"),
      field: pick("--canvas-field", "rgba(15,107,110,0.36)"),
      ink: pick("--canvas-ink", "#182229"),
      muted: pick("--text-muted", "#687785"),
      teal: pick("--canvas-teal", "#0f6b6e"),
      vermilion: pick("--canvas-vermilion", "#c8553d"),
      ochre: pick("--canvas-ochre", "#b88214"),
      emerald: pick("--canvas-emerald", "#1b7a53"),
      slate: pick("--canvas-slate", "#4f6375")
    };
  }

  function prepCanvas(canvas) {
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(10, Math.round(rect.width));
    const h = Math.max(10, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function makeMapper(xMin, xMax, yMin, yMax, pad, w, h) {
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;
    return {
      toPxX: (x) => pad.left + ((x - xMin) / (xMax - xMin)) * plotW,
      toPxY: (y) => pad.top + ((yMax - y) / (yMax - yMin)) * plotH,
      toMathX: (px) => xMin + ((px - pad.left) / plotW) * (xMax - xMin),
      toMathY: (py) => yMax - ((py - pad.top) / plotH) * (yMax - yMin),
      plotW,
      plotH
    };
  }

  function drawAxes(ctx, map, xMin, xMax, yMin, yMax, pad, w, h, pal, xLabel, yLabel) {
    ctx.save();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle grid lines
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    const xStep = chooseTickStep(xMax - xMin, 6);
    const yStep = chooseTickStep(yMax - yMin, 5);

    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillStyle = pal.muted;

    for (let xv = Math.ceil(xMin / xStep) * xStep; xv <= xMax + 1e-9; xv += xStep) {
      const px = map.toPxX(xv);
      ctx.beginPath();
      ctx.moveTo(px, pad.top);
      ctx.lineTo(px, h - pad.bottom);
      ctx.stroke();
      const label = Math.abs(xv) < 1e-9 ? "0" : formatTick(xv);
      ctx.textAlign = "center";
      ctx.fillText(label, px, h - pad.bottom + 14);
    }

    for (let yv = Math.ceil(yMin / yStep) * yStep; yv <= yMax + 1e-9; yv += yStep) {
      const py = map.toPxY(yv);
      ctx.beginPath();
      ctx.moveTo(pad.left, py);
      ctx.lineTo(w - pad.right, py);
      ctx.stroke();
      const label = Math.abs(yv) < 1e-9 ? "0" : formatTick(yv);
      ctx.textAlign = "right";
      ctx.fillText(label, pad.left - 7, py + 3.5);
    }

    // Main zero axes
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.3;
    if (yMin <= 0 && yMax >= 0) {
      const py0 = map.toPxY(0);
      ctx.beginPath();
      ctx.moveTo(pad.left, py0);
      ctx.lineTo(w - pad.right, py0);
      ctx.stroke();
    }
    if (xMin <= 0 && xMax >= 0) {
      const px0 = map.toPxX(0);
      ctx.beginPath();
      ctx.moveTo(px0, pad.top);
      ctx.lineTo(px0, h - pad.bottom);
      ctx.stroke();
    }

    // Border frame
    ctx.strokeStyle = pal.grid;
    ctx.strokeRect(pad.left, pad.top, map.plotW, map.plotH);

    // Axis labels
    ctx.fillStyle = pal.muted;
    ctx.font = '600 11px "JetBrains Mono", monospace';
    if (xLabel) {
      ctx.textAlign = "right";
      ctx.fillText(xLabel, w - pad.right - 2, h - 5);
    }
    if (yLabel) {
      ctx.textAlign = "left";
      ctx.fillText(yLabel, pad.left + 4, pad.top + 12);
    }
    ctx.restore();
  }

  function chooseTickStep(span, targetTicks) {
    const raw = span / Math.max(2, targetTicks);
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const norm = raw / mag;
    if (norm < 1.5) return 1 * mag;
    if (norm < 3.5) return 2 * mag;
    if (norm < 7.5) return 5 * mag;
    return 10 * mag;
  }

  function formatTick(v) {
    return Math.abs(v) >= 10 || Math.abs(v - Math.round(v)) < 1e-6 ? String(Math.round(v)) : v.toFixed(1);
  }

  function drawArrowHead(ctx, x1, y1, x2, y2, size) {
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - size * Math.cos(ang - 0.5), y2 - size * Math.sin(ang - 0.5));
    ctx.lineTo(x2 - size * Math.cos(ang + 0.5), y2 - size * Math.sin(ang + 0.5));
    ctx.closePath();
    ctx.fill();
  }

  // Active lab tracker to avoid burning CPU on hidden tabs
  let activeLabId = "lab-slope";
  function setActiveLab(id) {
    activeLabId = id;
  }

  /* ========================================================================
     0. Hero Interactive Vector Flow Stage
     ======================================================================== */
  function initHeroStage(registerRedraw) {
    const canvas = document.getElementById("hero-canvas");
    if (!canvas) return;
    const formulaEl = document.getElementById("hero-stage-formula");
    const presetBtns = Array.from(document.querySelectorAll("[data-hero-preset]"));
    const clearBtn = document.getElementById("hero-clear-btn");

    const SYSTEMS = {
      pendulum: {
        formula: "θ' = ω,  ω' = -sin(θ) - 0.22ω",
        xMin: -5.0,
        xMax: 5.0,
        yMin: -3.0,
        yMax: 3.0,
        dt: 0.04,
        fn: (x, y) => ({ dx: y, dy: -Math.sin(x) - 0.22 * y }),
        defaultTraj: [
          { x: -3.0, y: 1.5 },
          { x: 2.7, y: -0.9 }
        ]
      },
      vanderpol: {
        formula: "x' = y,  y' = 1.4(1 - x²)y - x",
        xMin: -3.5,
        xMax: 3.5,
        yMin: -3.6,
        yMax: 3.6,
        dt: 0.032,
        fn: (x, y) => ({ dx: y, dy: 1.4 * (1 - x * x) * y - x }),
        defaultTraj: [
          { x: 0.25, y: 0.2 },
          { x: 2.7, y: 2.1 }
        ]
      },
      lotka: {
        formula: "x' = 1.1x - 0.5xy,  y' = 0.4xy - 0.9y",
        xMin: 0.0,
        xMax: 6.2,
        yMin: 0.0,
        yMax: 5.4,
        dt: 0.035,
        fn: (x, y) => ({ dx: 1.1 * x - 0.5 * x * y, dy: 0.4 * x * y - 0.9 * y }),
        defaultTraj: [
          { x: 1.4, y: 1.2 },
          { x: 3.6, y: 2.8 }
        ]
      },
      saddle: {
        formula: "x' = 0.6x + 1.1y,  y' = 0.9x - 0.5y",
        xMin: -3.2,
        xMax: 3.2,
        yMin: -3.2,
        yMax: 3.2,
        dt: 0.03,
        fn: (x, y) => ({ dx: 0.6 * x + 1.1 * y, dy: 0.9 * x - 0.5 * y }),
        defaultTraj: [
          { x: -2.2, y: 2.0 },
          { x: 2.2, y: -2.0 }
        ]
      }
    };

    let currentKey = "pendulum";
    let particles = [];
    let userCurves = [];

    function spawnParticle(sys) {
      return {
        x: sys.xMin + Math.random() * (sys.xMax - sys.xMin),
        y: sys.yMin + Math.random() * (sys.yMax - sys.yMin),
        age: Math.random() * 70,
        maxAge: 65 + Math.random() * 55,
        trail: []
      };
    }

    function addCurveFrom(x0, y0) {
      const sys = SYSTEMS[currentKey];
      const fwd = ENG.integrateTrajectory2D(sys.fn, x0, y0, sys.dt, 280, 14);
      const bwd = ENG.integrateTrajectory2D(
        (x, y) => {
          const v = sys.fn(x, y);
          return { dx: -v.dx, dy: -v.dy };
        },
        x0,
        y0,
        sys.dt,
        90,
        14
      );
      bwd.reverse();
      const combined = bwd.slice(0, -1).concat(fwd);
      userCurves.push({
        pts: combined,
        seed: { x: x0, y: y0 },
        headIdx: bwd.length - 1
      });
      if (userCurves.length > 6) userCurves.shift();
    }

    function resetSystem(key) {
      currentKey = key;
      const sys = SYSTEMS[key];
      if (formulaEl) formulaEl.textContent = sys.formula;
      presetBtns.forEach((b) => b.classList.toggle("is-active", b.getAttribute("data-hero-preset") === key));
      particles = Array.from({ length: 46 }, () => spawnParticle(sys));
      userCurves = [];
      for (const s of sys.defaultTraj) addCurveFrom(s.x, s.y);
    }

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => resetSystem(btn.getAttribute("data-hero-preset")));
    });
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        userCurves = [];
      });
    }

    canvas.addEventListener("click", (e) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const sys = SYSTEMS[currentKey];
      const pad = { left: 32, right: 16, top: 16, bottom: 26 };
      const map = makeMapper(sys.xMin, sys.xMax, sys.yMin, sys.yMax, pad, rect.width, rect.height);
      const mx = map.toMathX(px);
      const my = map.toMathY(py);
      if (mx >= sys.xMin && mx <= sys.xMax && my >= sys.yMin && my <= sys.yMax) {
        addCurveFrom(mx, my);
      }
    });

    resetSystem("pendulum");

    function renderFrame(advance) {
      const prep = prepCanvas(canvas);
      if (!prep) return;
      const { ctx, w, h } = prep;
      const pal = getPalette();
      const sys = SYSTEMS[currentKey];
      const pad = { left: 32, right: 16, top: 16, bottom: 26 };
      const map = makeMapper(sys.xMin, sys.xMax, sys.yMin, sys.yMax, pad, w, h);

      drawAxes(ctx, map, sys.xMin, sys.xMax, sys.yMin, sys.yMax, pad, w, h, pal, "", "");

      // Vector field ticks
      ctx.save();
      ctx.beginPath();
      ctx.rect(pad.left, pad.top, map.plotW, map.plotH);
      ctx.clip();

      const nx = 18;
      const ny = 13;
      ctx.strokeStyle = pal.field;
      ctx.lineWidth = 1.15;
      for (let i = 0; i <= nx; i++) {
        for (let j = 0; j <= ny; j++) {
          const x = sys.xMin + (i / nx) * (sys.xMax - sys.xMin);
          const y = sys.yMin + (j / ny) * (sys.yMax - sys.yMin);
          const v = sys.fn(x, y);
          const mag = Math.hypot(v.dx, v.dy);
          if (mag < 1e-6) continue;
          const ux = v.dx / mag;
          const uy = v.dy / mag;
          const cx = map.toPxX(x);
          const cy = map.toPxY(y);
          const len = 7.5;
          ctx.beginPath();
          ctx.moveTo(cx - ux * len * 0.45, cy + uy * len * 0.45);
          ctx.lineTo(cx + ux * len * 0.55, cy - uy * len * 0.55);
          ctx.stroke();
        }
      }

      // Animated ambient streamline particles
      for (const p of particles) {
        if (advance) {
          const next = ENG.stepRK42D(sys.fn, p.x, p.y, sys.dt * 0.72);
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 16) p.trail.shift();
          p.x = next.x;
          p.y = next.y;
          p.age++;
          if (
            p.age > p.maxAge ||
            !Number.isFinite(p.x) ||
            p.x < sys.xMin - 0.5 ||
            p.x > sys.xMax + 0.5 ||
            p.y < sys.yMin - 0.5 ||
            p.y > sys.yMax + 0.5
          ) {
            Object.assign(p, spawnParticle(sys));
          }
        }
        if (p.trail.length > 1) {
          ctx.strokeStyle = pal.teal;
          ctx.globalAlpha = 0.45 * Math.sin(Math.min(1, p.age / p.maxAge) * Math.PI);
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let k = 0; k < p.trail.length; k++) {
            const px = map.toPxX(p.trail[k].x);
            const py = map.toPxY(p.trail[k].y);
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      // Highlighted trajectories
      userCurves.forEach((curve, idx) => {
        const color = idx % 2 === 0 ? pal.vermilion : pal.ochre;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let k = 0; k < curve.pts.length; k++) {
          const px = map.toPxX(curve.pts[k].x);
          const py = map.toPxY(curve.pts[k].y);
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Seed point
        ctx.fillStyle = pal.bg;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(map.toPxX(curve.seed.x), map.toPxY(curve.seed.y), 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Moving tracer bead
        if (advance) {
          curve.headIdx = (curve.headIdx + 1) % Math.max(1, curve.pts.length);
        }
        const hp = curve.pts[Math.floor(curve.headIdx)] || curve.seed;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(map.toPxX(hp.x), map.toPxY(hp.y), 3.6, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore();
    }

    registerRedraw(() => renderFrame(false));

    let lastTs = 0;
    function tick(ts) {
      if (!document.hidden && ts - lastTs > 28) {
        const rect = canvas.getBoundingClientRect();
        if (rect.bottom > -50 && rect.top < window.innerHeight + 50) {
          renderFrame(true);
        }
        lastTs = ts;
      }
      requestAnimationFrame(tick);
    }
    renderFrame(false);
    requestAnimationFrame(tick);
  }

  /* ========================================================================
     1. Lab 1 — 1st-Order ODE Slope Field & Euler vs Heun vs RK4 Comparison
     ======================================================================== */
  function initLabSlope(registerRedraw) {
    const canvas = document.getElementById("lab1-canvas");
    if (!canvas) return;

    const presetSel = document.getElementById("lab1-preset");
    const hSlider = document.getElementById("lab1-h");
    const y0Slider = document.getElementById("lab1-y0");
    const hVal = document.getElementById("lab1-h-val");
    const y0Val = document.getElementById("lab1-y0-val");
    const eqDisplay = document.getElementById("lab1-eq-display");

    const chkExact = document.getElementById("lab1-show-exact");
    const chkEuler = document.getElementById("lab1-show-euler");
    const chkHeun = document.getElementById("lab1-show-heun");
    const chkRK4 = document.getElementById("lab1-show-rk4");

    const mExact = document.getElementById("lab1-m-exact");
    const mEuler = document.getElementById("lab1-m-euler");
    const mHeun = document.getElementById("lab1-m-heun");
    const mRK4 = document.getElementById("lab1-m-rk4");

    let state = {
      presetId: "quadGrowth",
      h: 0.45,
      x0: 0,
      y0: 0.5
    };

    function applyPreset(id) {
      const p = ENG.FIRST_ORDER_PRESETS[id] || ENG.FIRST_ORDER_PRESETS.logistic;
      state.presetId = p.id;
      state.x0 = p.defaultX0;
      state.y0 = p.defaultY0;
      if (y0Slider) {
        y0Slider.min = (p.yMin + 0.3).toFixed(2);
        y0Slider.max = (p.yMax - 0.3).toFixed(2);
        y0Slider.value = String(p.defaultY0);
      }
      draw();
    }

    function draw() {
      const prep = prepCanvas(canvas);
      if (!prep) return;
      const { ctx, w, h } = prep;
      const pal = getPalette();
      const p = ENG.FIRST_ORDER_PRESETS[state.presetId];
      const pad = { left: 46, right: 20, top: 20, bottom: 34 };
      const map = makeMapper(p.xMin, p.xMax, p.yMin, p.yMax, pad, w, h);

      if (hVal) hVal.textContent = state.h.toFixed(2);
      if (y0Val) y0Val.textContent = `(${state.x0.toFixed(2)}, ${state.y0.toFixed(2)})`;
      if (eqDisplay) eqDisplay.textContent = p.eqLabel;

      drawAxes(ctx, map, p.xMin, p.xMax, p.yMin, p.yMax, pad, w, h, pal, "x", "y");

      ctx.save();
      ctx.beginPath();
      ctx.rect(pad.left, pad.top, map.plotW, map.plotH);
      ctx.clip();

      // 1) Draw Slope Field
      const cols = 22;
      const rows = 15;
      ctx.strokeStyle = pal.field;
      ctx.lineWidth = 1.25;
      const dxSpan = p.xMax - p.xMin;
      const dySpan = p.yMax - p.yMin;
      for (let i = 0; i <= cols; i++) {
        for (let j = 0; j <= rows; j++) {
          const x = p.xMin + (i / cols) * dxSpan;
          const y = p.yMin + (j / rows) * dySpan;
          const slope = p.f(x, y);
          if (!Number.isFinite(slope)) continue;
          const pxSlope = -slope * (map.plotH / dySpan) / (map.plotW / dxSpan);
          const ang = Math.atan(pxSlope);
          const cx = map.toPxX(x);
          const cy = map.toPxY(y);
          const len = 8;
          ctx.beginPath();
          ctx.moveTo(cx - Math.cos(ang) * len, cy - Math.sin(ang) * len);
          ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
          ctx.stroke();
        }
      }

      // 2) Exact analytical solution
      if (!chkExact || chkExact.checked) {
        ctx.strokeStyle = pal.teal;
        ctx.lineWidth = 3;
        ctx.beginPath();
        let started = false;
        const samples = 240;
        for (let i = 0; i <= samples; i++) {
          const x = state.x0 + (i / samples) * (p.xMax - state.x0);
          const y = p.exact(x, state.x0, state.y0);
          if (!Number.isFinite(y) || y < p.yMin - 10 || y > p.yMax + 10) {
            started = false;
            continue;
          }
          const px = map.toPxX(x);
          const py = map.toPxY(y);
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.stroke();
      }

      // 3) Numerical solutions
      const eulerPts = ENG.integrateScalar("euler", p.f, state.x0, state.y0, p.xMax, state.h);
      const heunPts = ENG.integrateScalar("heun", p.f, state.x0, state.y0, p.xMax, state.h);
      const rk4Pts = ENG.integrateScalar("rk4", p.f, state.x0, state.y0, p.xMax, state.h);

      function drawPoly(pts, color, dash, dotRadius) {
        if (pts.length < 2) return;
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.2;
        if (dash) ctx.setLineDash(dash);
        ctx.beginPath();
        pts.forEach((pt, idx) => {
          const px = map.toPxX(pt.x);
          const py = map.toPxY(pt.y);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
        ctx.setLineDash([]);
        if (dotRadius > 0 && pts.length <= 45) {
          ctx.fillStyle = color;
          pts.forEach((pt) => {
            ctx.beginPath();
            ctx.arc(map.toPxX(pt.x), map.toPxY(pt.y), dotRadius, 0, Math.PI * 2);
            ctx.fill();
          });
        }
        ctx.restore();
      }

      if (!chkEuler || chkEuler.checked) drawPoly(eulerPts, pal.vermilion, [6, 4], 3.2);
      if (!chkHeun || chkHeun.checked) drawPoly(heunPts, pal.ochre, [3, 3], 2.5);
      if (!chkRK4 || chkRK4.checked) drawPoly(rk4Pts, pal.emerald, null, 2.5);

      // 4) Initial condition handle
      const ix = map.toPxX(state.x0);
      const iy = map.toPxY(state.y0);
      ctx.fillStyle = pal.bg;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(ix, iy, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();

      // Update Error Telemetry at xMax
      const yExactEnd = p.exact(p.xMax, state.x0, state.y0);
      const fmtErr = (pts) => {
        const last = pts[pts.length - 1];
        if (!last || !Number.isFinite(yExactEnd)) return "—";
        const err = Math.abs(last.y - yExactEnd);
        return err < 1e-4 ? err.toExponential(2) : err.toFixed(4);
      };
      if (mExact) mExact.textContent = Number.isFinite(yExactEnd) ? yExactEnd.toFixed(4) : "発散";
      if (mEuler) mEuler.textContent = fmtErr(eulerPts);
      if (mHeun) mHeun.textContent = fmtErr(heunPts);
      if (mRK4) mRK4.textContent = fmtErr(rk4Pts);
    }

    if (presetSel) {
      presetSel.addEventListener("change", () => applyPreset(presetSel.value));
    }
    if (hSlider) {
      hSlider.addEventListener("input", () => {
        state.h = parseFloat(hSlider.value);
        draw();
      });
    }
    if (y0Slider) {
      y0Slider.addEventListener("input", () => {
        state.y0 = parseFloat(y0Slider.value);
        draw();
      });
    }
    [chkExact, chkEuler, chkHeun, chkRK4].forEach((c) => {
      if (c) c.addEventListener("change", draw);
    });

    canvas.addEventListener("click", (e) => {
      const rect = canvas.getBoundingClientRect();
      const p = ENG.FIRST_ORDER_PRESETS[state.presetId];
      const pad = { left: 46, right: 20, top: 20, bottom: 34 };
      const map = makeMapper(p.xMin, p.xMax, p.yMin, p.yMax, pad, rect.width, rect.height);
      const mx = map.toMathX(e.clientX - rect.left);
      const my = map.toMathY(e.clientY - rect.top);
      if (mx >= p.xMin && mx <= p.xMax - 0.3 && my >= p.yMin && my <= p.yMax) {
        state.x0 = Math.max(p.xMin, Math.min(p.xMax - 0.4, mx));
        state.y0 = my;
        if (y0Slider) y0Slider.value = String(my);
        draw();
      }
    });

    registerRedraw(draw);
    applyPreset(state.presetId);
  }

  /* ========================================================================
     2. Lab 2 — 2nd-Order Damped & Forced Oscillator + Resonance Curve
     ======================================================================== */
  function initLabOscillator(registerRedraw) {
    const mainCanvas = document.getElementById("lab2-canvas");
    const phaseCanvas = document.getElementById("lab2-phase-canvas");
    const freqCanvas = document.getElementById("lab2-freq-canvas");
    if (!mainCanvas) return;

    const sliders = {
      m: document.getElementById("lab2-m"),
      c: document.getElementById("lab2-c"),
      k: document.getElementById("lab2-k"),
      F0: document.getElementById("lab2-f0"),
      omega: document.getElementById("lab2-w")
    };
    const vals = {
      m: document.getElementById("lab2-m-val"),
      c: document.getElementById("lab2-c-val"),
      k: document.getElementById("lab2-k-val"),
      F0: document.getElementById("lab2-f0-val"),
      omega: document.getElementById("lab2-w-val")
    };

    const mOmega0 = document.getElementById("lab2-m-w0");
    const mZeta = document.getElementById("lab2-m-zeta");
    const mRoots = document.getElementById("lab2-m-roots");
    const mRegime = document.getElementById("lab2-m-regime");
    const playBtn = document.getElementById("lab2-play-btn");
    const resetBtn = document.getElementById("lab2-reset-btn");
    const presetBtns = Array.from(document.querySelectorAll("[data-osc-preset]"));

    const OSC_PRESETS = {
      underdamped: { m: 1.0, c: 0.45, k: 4.0, F0: 0.0, omega: 2.0 },
      critical: { m: 1.0, c: 4.0, k: 4.0, F0: 0.0, omega: 2.0 },
      overdamped: { m: 1.0, c: 6.5, k: 4.0, F0: 0.0, omega: 2.0 },
      beats: { m: 1.0, c: 0.0, k: 4.0, F0: 1.2, omega: 2.28 },
      resonance: { m: 1.0, c: 0.25, k: 4.0, F0: 1.2, omega: 2.0 }
    };

    let params = { ...OSC_PRESETS.resonance };
    let sim = null;
    let cursorIdx = 0;
    let playing = true;
    const tMax = 24;
    const dt = 0.02;

    function recompute() {
      Object.keys(sliders).forEach((key) => {
        if (vals[key]) vals[key].textContent = params[key].toFixed(2);
      });
      const info = ENG.analyzeOscillator(params.m, params.c, params.k, params.F0, params.omega);
      if (mOmega0) mOmega0.textContent = info.omega0.toFixed(2) + " rad/s";
      if (mZeta) mZeta.textContent = info.zeta.toFixed(2);
      if (mRoots) mRoots.textContent = info.rootsStr;
      if (mRegime) {
        mRegime.textContent = info.isNearResonance ? `${info.regime} · 共振中！` : info.regime;
        mRegime.className = "classification-pill" + (info.isNearResonance ? " is-warm" : info.regimeTag === "critical" ? " is-ochre" : "");
      }
      sim = ENG.simulateOscillator(params.m, params.c, params.k, params.F0, params.omega, params.F0 > 0 ? 0.0 : 1.8, 0, tMax, dt);
      cursorIdx = Math.min(cursorIdx, sim.length - 1);
      drawAll();
    }

    function drawMain() {
      const prep = prepCanvas(mainCanvas);
      if (!prep || !sim) return;
      const { ctx, w, h } = prep;
      const pal = getPalette();

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      // 1) Top Strip: Live Mass-Spring-Damper Mechanical Illustration
      const mechH = Math.max(76, h * 0.28);
      const currX = sim.xs[cursorIdx] || 0;
      let maxAbs = 1.6;
      for (let i = 0; i < sim.length; i += 4) {
        if (Math.abs(sim.xs[i]) > maxAbs) maxAbs = Math.abs(sim.xs[i]);
      }
      maxAbs = Math.min(maxAbs * 1.15, 16);

      const wallX = 34;
      const eqX = w * 0.54;
      const scalePx = Math.min(w * 0.28, 120) / maxAbs;
      const massX = Math.max(wallX + 64, Math.min(w - 54, eqX + currX * scalePx));
      const midY = mechH * 0.52;

      // Wall
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wallX, 14);
      ctx.lineTo(wallX, mechH - 12);
      ctx.stroke();

      // Equilibrium dashed line
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = pal.grid;
      ctx.beginPath();
      ctx.moveTo(eqX, 12);
      ctx.lineTo(eqX, mechH - 10);
      ctx.stroke();
      ctx.restore();

      // Coiled Spring (upper strand)
      const springY = midY - 12;
      const springEnd = massX - 24;
      const coils = 10;
      ctx.strokeStyle = pal.teal;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wallX, springY);
      ctx.lineTo(wallX + 12, springY);
      const span = Math.max(20, springEnd - wallX - 24);
      for (let i = 0; i <= coils; i++) {
        const sx = wallX + 12 + (i / coils) * span;
        const sy = springY + (i === 0 || i === coils ? 0 : i % 2 === 0 ? -7 : 7);
        ctx.lineTo(sx, sy);
      }
      ctx.lineTo(springEnd, springY);
      ctx.stroke();

      // Damper / Dashpot (lower strand)
      const dampY = midY + 13;
      const cylX = wallX + (springEnd - wallX) * 0.42;
      ctx.strokeStyle = pal.slate;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(wallX, dampY);
      ctx.lineTo(cylX, dampY);
      ctx.moveTo(cylX, dampY - 6);
      ctx.lineTo(cylX + 20, dampY - 6);
      ctx.moveTo(cylX, dampY + 6);
      ctx.lineTo(cylX + 20, dampY + 6);
      ctx.moveTo(cylX, dampY - 6);
      ctx.lineTo(cylX, dampY + 6);
      const pistonX = Math.max(cylX + 4, Math.min(cylX + 18, cylX + 10 + (currX / maxAbs) * 7));
      ctx.moveTo(pistonX, dampY - 4);
      ctx.lineTo(pistonX, dampY + 4);
      ctx.moveTo(pistonX, dampY);
      ctx.lineTo(springEnd, dampY);
      ctx.stroke();

      // Mass Block
      ctx.fillStyle = pal.teal;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(massX - 24, midY - 22, 48, 44, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText("m", massX, midY + 4);

      // Driving force arrow
      if (params.F0 > 0.05) {
        const tNow = sim.ts[cursorIdx] || 0;
        const fNow = params.F0 * Math.cos(params.omega * tNow);
        const fLen = Math.max(-44, Math.min(44, fNow * 18));
        if (Math.abs(fLen) > 4) {
          ctx.strokeStyle = pal.vermilion;
          ctx.fillStyle = pal.vermilion;
          ctx.lineWidth = 2.4;
          const ax1 = massX + 26;
          const ax2 = ax1 + fLen;
          ctx.beginPath();
          ctx.moveTo(ax1, midY);
          ctx.lineTo(ax2, midY);
          ctx.stroke();
          drawArrowHead(ctx, ax1, midY, ax2, midY, 6);
        }
      }

      // Divider
      ctx.strokeStyle = pal.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, mechH);
      ctx.lineTo(w, mechH);
      ctx.stroke();

      // 2) Bottom Plot: Displacement x(t)
      const pad = { left: 46, right: 18, top: mechH + 14, bottom: 30 };
      const map = makeMapper(0, tMax, -maxAbs, maxAbs, pad, w, h);

      // Draw grid & axes inside bottom zone
      ctx.save();
      ctx.strokeStyle = pal.grid;
      ctx.lineWidth = 1;
      ctx.font = '500 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = pal.muted;
      for (let t = 0; t <= tMax; t += 4) {
        const px = map.toPxX(t);
        ctx.beginPath();
        ctx.moveTo(px, pad.top);
        ctx.lineTo(px, h - pad.bottom);
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.fillText(String(t), px, h - pad.bottom + 14);
      }
      const py0 = map.toPxY(0);
      ctx.strokeStyle = pal.axis;
      ctx.beginPath();
      ctx.moveTo(pad.left, py0);
      ctx.lineTo(w - pad.right, py0);
      ctx.stroke();

      ctx.textAlign = "right";
      ctx.fillText(maxAbs.toFixed(1), pad.left - 6, pad.top + 8);
      ctx.fillText("0", pad.left - 6, py0 + 3.5);
      ctx.fillText((-maxAbs).toFixed(1), pad.left - 6, h - pad.bottom);
      ctx.fillText("t (s)", w - pad.right, h - 4);
      ctx.textAlign = "left";
      ctx.fillText("x(t)", pad.left + 6, pad.top + 11);

      // Waveform curve
      ctx.strokeStyle = pal.teal;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      for (let i = 0; i < sim.length; i += 2) {
        const px = map.toPxX(sim.ts[i]);
        const py = map.toPxY(sim.xs[i]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Current time indicator
      const curPx = map.toPxX(sim.ts[cursorIdx]);
      const curPy = map.toPxY(currX);
      ctx.strokeStyle = pal.vermilion;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(curPx, pad.top);
      ctx.lineTo(curPx, h - pad.bottom);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = pal.vermilion;
      ctx.beginPath();
      ctx.arc(curPx, curPy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawPhaseSub() {
      const prep = prepCanvas(phaseCanvas);
      if (!prep || !sim) return;
      const { ctx, w, h } = prep;
      const pal = getPalette();

      let maxX = 1.5;
      let maxV = 2.0;
      for (let i = 0; i < sim.length; i += 4) {
        maxX = Math.max(maxX, Math.abs(sim.xs[i]));
        maxV = Math.max(maxV, Math.abs(sim.vs[i]));
      }
      maxX = Math.min(maxX * 1.15, 16);
      maxV = Math.min(maxV * 1.15, 24);

      const pad = { left: 32, right: 12, top: 14, bottom: 24 };
      const map = makeMapper(-maxX, maxX, -maxV, maxV, pad, w, h);
      drawAxes(ctx, map, -maxX, maxX, -maxV, maxV, pad, w, h, pal, "x", "x'");

      ctx.strokeStyle = pal.teal;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < sim.length; i += 2) {
        const px = map.toPxX(sim.xs[i]);
        const py = map.toPxY(sim.vs[i]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.fillStyle = pal.vermilion;
      ctx.beginPath();
      ctx.arc(map.toPxX(sim.xs[cursorIdx]), map.toPxY(sim.vs[cursorIdx]), 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawFreqSub() {
      const prep = prepCanvas(freqCanvas);
      if (!prep) return;
      const { ctx, w, h } = prep;
      const pal = getPalette();
      const wMax = 5.0;
      const info = ENG.analyzeOscillator(params.m, params.c, params.k, Math.max(1, params.F0), params.omega);
      const effF0 = params.F0 > 0.05 ? params.F0 : 1.0;

      const samples = [];
      let peakA = 1.5;
      for (let i = 0; i <= 140; i++) {
        const ww = (i / 140) * wMax;
        const denom = Math.hypot(params.k - params.m * ww * ww, params.c * ww);
        const amp = Math.min(12, denom > 1e-4 ? effF0 / denom : 12);
        samples.push({ ww, amp });
        if (amp > peakA) peakA = amp;
      }
      peakA = Math.min(12, peakA * 1.12);

      const pad = { left: 34, right: 12, top: 14, bottom: 24 };
      const map = makeMapper(0, wMax, 0, peakA, pad, w, h);
      drawAxes(ctx, map, 0, wMax, 0, peakA, pad, w, h, pal, "ω", "A(ω)");

      // Natural frequency dashed line
      if (info.omega0 <= wMax) {
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = pal.ochre;
        ctx.lineWidth = 1.3;
        const px0 = map.toPxX(info.omega0);
        ctx.beginPath();
        ctx.moveTo(px0, pad.top);
        ctx.lineTo(px0, h - pad.bottom);
        ctx.stroke();
        ctx.restore();
      }

      // Response curve
      ctx.strokeStyle = pal.vermilion;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      samples.forEach((s, i) => {
        const px = map.toPxX(s.ww);
        const py = map.toPxY(s.amp);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      // Current omega dot
      const curDenom = Math.hypot(params.k - params.m * params.omega * params.omega, params.c * params.omega);
      const curAmp = Math.min(peakA, curDenom > 1e-4 ? effF0 / curDenom : peakA);
      ctx.fillStyle = pal.teal;
      ctx.beginPath();
      ctx.arc(map.toPxX(Math.min(wMax, params.omega)), map.toPxY(curAmp), 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawAll() {
      drawMain();
      drawPhaseSub();
      drawFreqSub();
    }

    Object.keys(sliders).forEach((key) => {
      const el = sliders[key];
      if (!el) return;
      el.addEventListener("input", () => {
        params[key] = parseFloat(el.value);
        presetBtns.forEach((b) => b.classList.remove("is-active"));
        recompute();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-osc-preset");
        if (!OSC_PRESETS[key]) return;
        params = { ...OSC_PRESETS[key] };
        Object.keys(sliders).forEach((k) => {
          if (sliders[k]) sliders[k].value = String(params[k]);
        });
        presetBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        cursorIdx = 0;
        recompute();
      });
    });

    if (playBtn) {
      playBtn.addEventListener("click", () => {
        playing = !playing;
        playBtn.textContent = playing ? "一時停止" : "再生";
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        cursorIdx = 0;
        drawAll();
      });
    }

    registerRedraw(drawAll);
    recompute();

    let lastTs = 0;
    function tick(ts) {
      if (!document.hidden && playing && activeLabId === "lab-osc" && sim && ts - lastTs > 26) {
        cursorIdx = (cursorIdx + 2) % sim.length;
        drawMain();
        drawPhaseSub();
        lastTs = ts;
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ========================================================================
     3. Lab 3 — 2D Phase Plane & Trace-Determinant Classification Lab
     ======================================================================== */
  function initLabPhase(registerRedraw) {
    const mainCanvas = document.getElementById("lab3-canvas");
    const tdCanvas = document.getElementById("lab3-td-canvas");
    if (!mainCanvas) return;

    const modeBtns = Array.from(document.querySelectorAll("[data-phase-mode]"));
    const linearBox = document.getElementById("lab3-linear-controls");
    const nonlinearBox = document.getElementById("lab3-nonlinear-controls");
    const nlSelect = document.getElementById("lab3-nl-select");
    const nlDesc = document.getElementById("lab3-nl-desc");

    const matSliders = {
      a: document.getElementById("lab3-a"),
      b: document.getElementById("lab3-b"),
      c: document.getElementById("lab3-c"),
      d: document.getElementById("lab3-d")
    };
    const matVals = {
      a: document.getElementById("lab3-a-val"),
      b: document.getElementById("lab3-b-val"),
      c: document.getElementById("lab3-c-val"),
      d: document.getElementById("lab3-d-val")
    };
    const linearPresets = Array.from(document.querySelectorAll("[data-lin-preset]"));
    const clearBtn = document.getElementById("lab3-clear-btn");
    const chkNull = document.getElementById("lab3-show-nullclines");

    const mTrace = document.getElementById("lab3-m-trace");
    const mDet = document.getElementById("lab3-m-det");
    const mEig = document.getElementById("lab3-m-eig");
    const mType = document.getElementById("lab3-m-type");

    const LIN_PRESETS = {
      stableNode: { a: -1.6, b: 0.4, c: 0.2, d: -0.7 },
      saddle: { a: 0.8, b: 1.0, c: 0.9, d: -0.6 },
      center: { a: 0.0, b: -1.5, c: 1.5, d: 0.0 },
      stableSpiral: { a: -0.5, b: -1.6, c: 1.6, d: -0.5 },
      unstableSpiral: { a: 0.4, b: -1.5, c: 1.5, d: 0.4 },
      degenerate: { a: -1.0, b: 1.2, c: 0.0, d: -1.0 }
    };

    let mode = "linear";
    let mat = { ...LIN_PRESETS.stableSpiral };
    let nlId = "pendulum";
    let seeds = [
      { x: 2.2, y: 1.4 },
      { x: -2.0, y: -1.6 },
      { x: -1.8, y: 1.9 },
      { x: 1.8, y: -2.1 }
    ];

    function getActiveSystem() {
      if (mode === "nonlinear") {
        const s = ENG.NONLINEAR_2D_SYSTEMS[nlId] || ENG.NONLINEAR_2D_SYSTEMS.pendulum;
        return { xMin: s.xMin, xMax: s.xMax, yMin: s.yMin, yMax: s.yMax, fn: s.fn, nl: s };
      }
      return {
        xMin: -3.2,
        xMax: 3.2,
        yMin: -3.2,
        yMax: 3.2,
        fn: (x, y) => ({ dx: mat.a * x + mat.b * y, dy: mat.c * x + mat.d * y }),
        nl: null
      };
    }

    function drawMain() {
      const prep = prepCanvas(mainCanvas);
      if (!prep) return;
      const { ctx, w, h } = prep;
      const pal = getPalette();
      const sys = getActiveSystem();
      const pad = { left: 42, right: 16, top: 16, bottom: 30 };
      const map = makeMapper(sys.xMin, sys.xMax, sys.yMin, sys.yMax, pad, w, h);

      drawAxes(ctx, map, sys.xMin, sys.xMax, sys.yMin, sys.yMax, pad, w, h, pal, "x", "y");

      ctx.save();
      ctx.beginPath();
      ctx.rect(pad.left, pad.top, map.plotW, map.plotH);
      ctx.clip();

      // 1) Vector field arrows
      const nx = 17;
      const ny = 13;
      ctx.strokeStyle = pal.field;
      ctx.fillStyle = pal.field;
      ctx.lineWidth = 1.2;
      for (let i = 0; i <= nx; i++) {
        for (let j = 0; j <= ny; j++) {
          const x = sys.xMin + (i / nx) * (sys.xMax - sys.xMin);
          const y = sys.yMin + (j / ny) * (sys.yMax - sys.yMin);
          const v = sys.fn(x, y);
          const mag = Math.hypot(v.dx, v.dy);
          if (mag < 1e-5) continue;
          const ux = v.dx / mag;
          const uy = v.dy / mag;
          const cx = map.toPxX(x);
          const cy = map.toPxY(y);
          const len = 10;
          const x1 = cx - ux * len * 0.4;
          const y1 = cy + uy * len * 0.4;
          const x2 = cx + ux * len * 0.6;
          const y2 = cy - uy * len * 0.6;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          drawArrowHead(ctx, x1, y1, x2, y2, 3.6);
        }
      }

      // 2) Linear Nullclines & Eigenvectors
      if (mode === "linear") {
        const info = ENG.classifyLinear2D(mat.a, mat.b, mat.c, mat.d);
        if (!chkNull || chkNull.checked) {
          ctx.save();
          ctx.setLineDash([5, 4]);
          ctx.lineWidth = 1.4;
          // x' = a x + b y = 0
          drawLineEq(ctx, map, sys, mat.a, mat.b, pal.teal);
          // y' = c x + d y = 0
          drawLineEq(ctx, map, sys, mat.c, mat.d, pal.ochre);
          ctx.restore();
        }

        // Real Eigenvectors
        info.eigenvectors.forEach((ev) => {
          ctx.save();
          ctx.strokeStyle = pal.vermilion;
          ctx.globalAlpha = 0.55;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(map.toPxX(-ev.x * 5), map.toPxY(-ev.y * 5));
          ctx.lineTo(map.toPxX(ev.x * 5), map.toPxY(ev.y * 5));
          ctx.stroke();
          ctx.restore();
        });
      }

      // 3) Solution Trajectories from seeds
      seeds.forEach((s, idx) => {
        const fwd = ENG.integrateTrajectory2D(sys.fn, s.x, s.y, 0.03, 320, 14);
        const bwd = ENG.integrateTrajectory2D(
          (x, y) => {
            const v = sys.fn(x, y);
            return { dx: -v.dx, dy: -v.dy };
          },
          s.x,
          s.y,
          0.03,
          140,
          14
        );
        bwd.reverse();
        const pts = bwd.slice(0, -1).concat(fwd);
        const col = idx % 2 === 0 ? pal.teal : pal.vermilion;

        ctx.strokeStyle = col;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        pts.forEach((pt, k) => {
          const px = map.toPxX(pt.x);
          const py = map.toPxY(pt.y);
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();

        // Direction arrow near seed
        if (fwd.length > 4) {
          const pA = fwd[2];
          const pB = fwd[4];
          ctx.fillStyle = col;
          drawArrowHead(ctx, map.toPxX(pA.x), map.toPxY(pA.y), map.toPxX(pB.x), map.toPxY(pB.y), 6);
        }

        // Seed dot
        ctx.fillStyle = pal.bg;
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(map.toPxX(s.x), map.toPxY(s.y), 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      ctx.restore();
    }

    function drawLineEq(ctx, map, sys, p, q, color) {
      if (Math.hypot(p, q) < 1e-6) return;
      ctx.strokeStyle = color;
      ctx.beginPath();
      if (Math.abs(q) >= Math.abs(p)) {
        const y1 = (-p * sys.xMin) / q;
        const y2 = (-p * sys.xMax) / q;
        ctx.moveTo(map.toPxX(sys.xMin), map.toPxY(y1));
        ctx.lineTo(map.toPxX(sys.xMax), map.toPxY(y2));
      } else {
        const x1 = (-q * sys.yMin) / p;
        const x2 = (-q * sys.yMax) / p;
        ctx.moveTo(map.toPxX(x1), map.toPxY(sys.yMin));
        ctx.lineTo(map.toPxX(x2), map.toPxY(sys.yMax));
      }
      ctx.stroke();
    }

    function drawTraceDet() {
      const prep = prepCanvas(tdCanvas);
      if (!prep) return;
      const { ctx, w, h } = prep;
      const pal = getPalette();
      const pad = { left: 32, right: 14, top: 14, bottom: 24 };
      const map = makeMapper(-4.5, 4.5, -4.5, 6.5, pad, w, h);

      drawAxes(ctx, map, -4.5, 4.5, -4.5, 6.5, pad, w, h, pal, "τ", "Δ");

      ctx.save();
      ctx.beginPath();
      ctx.rect(pad.left, pad.top, map.plotW, map.plotH);
      ctx.clip();

      // Shade stable quadrant (tau < 0, det > 0)
      ctx.fillStyle = pal.teal;
      ctx.globalAlpha = 0.08;
      ctx.fillRect(pad.left, pad.top, map.toPxX(0) - pad.left, map.toPxY(0) - pad.top);
      ctx.globalAlpha = 1;

      // Parabola det = tau^2 / 4
      ctx.strokeStyle = pal.ochre;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const tau = -4.5 + (i / 100) * 9.0;
        const det = (tau * tau) / 4;
        const px = map.toPxX(tau);
        const py = map.toPxY(det);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Region annotations
      ctx.fillStyle = pal.muted;
      ctx.font = '600 10px "Noto Sans JP", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("鞍点 (Δ<0)", map.toPxX(0), map.toPxY(-2.4));
      ctx.fillText("安定渦状", map.toPxX(-1.6), map.toPxY(4.4));
      ctx.fillText("不安定渦状", map.toPxX(1.7), map.toPxY(4.4));
      ctx.fillText("安定節点", map.toPxX(-3.3), map.toPxY(1.2));
      ctx.fillText("不安定節点", map.toPxX(3.3), map.toPxY(1.2));

      // Current matrix dot
      if (mode === "linear") {
        const info = ENG.classifyLinear2D(mat.a, mat.b, mat.c, mat.d);
        const cx = map.toPxX(Math.max(-4.3, Math.min(4.3, info.trace)));
        const cy = map.toPxY(Math.max(-4.3, Math.min(6.3, info.det)));
        ctx.fillStyle = pal.vermilion;
        ctx.strokeStyle = pal.bg;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 5.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    function updateReadoutAndDraw() {
      Object.keys(matVals).forEach((k) => {
        if (matVals[k]) matVals[k].textContent = mat[k].toFixed(1);
      });

      if (mode === "linear") {
        const info = ENG.classifyLinear2D(mat.a, mat.b, mat.c, mat.d);
        if (mTrace) mTrace.textContent = info.trace.toFixed(2);
        if (mDet) mDet.textContent = info.det.toFixed(2);
        if (mEig) mEig.textContent = info.eigStr;
        if (mType) {
          mType.textContent = `${info.typeJa}（${info.stability}）`;
          mType.className = "classification-pill" + (info.tone === "warm" ? " is-warm" : info.tone === "ochre" ? " is-ochre" : "");
        }
      } else {
        const s = ENG.NONLINEAR_2D_SYSTEMS[nlId];
        if (nlDesc && s) nlDesc.textContent = `${s.formula} — ${s.desc}`;
        if (mTrace) mTrace.textContent = "非線形系";
        if (mDet) mDet.textContent = "複数平衡点";
        if (mEig) mEig.textContent = "ヤコビ行列で局所解析";
        if (mType && s) {
          mType.textContent = s.name;
          mType.className = "classification-pill is-ochre";
        }
      }
      drawMain();
      drawTraceDet();
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.getAttribute("data-phase-mode");
        modeBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        if (linearBox) linearBox.hidden = mode !== "linear";
        if (nonlinearBox) nonlinearBox.hidden = mode !== "nonlinear";
        if (mode === "nonlinear" && nlId === "lotka") {
          seeds = [{ x: 1.5, y: 1.2 }, { x: 2.8, y: 2.8 }, { x: 4.1, y: 1.6 }];
        } else {
          seeds = [{ x: 2.2, y: 1.4 }, { x: -2.0, y: -1.6 }, { x: -1.8, y: 1.9 }, { x: 1.8, y: -2.1 }];
        }
        updateReadoutAndDraw();
      });
    });

    if (nlSelect) {
      nlSelect.addEventListener("change", () => {
        nlId = nlSelect.value;
        if (nlId === "lotka") {
          seeds = [{ x: 1.4, y: 1.2 }, { x: 3.1, y: 2.8 }, { x: 4.5, y: 1.5 }];
        } else if (nlId === "duffing") {
          seeds = [{ x: -1.8, y: 0.9 }, { x: 1.8, y: -0.9 }, { x: 0.25, y: 0.2 }, { x: -0.25, y: -0.2 }];
        } else {
          seeds = [{ x: 2.2, y: 1.4 }, { x: -2.0, y: -1.6 }, { x: -1.4, y: 2.0 }, { x: 1.6, y: -1.8 }];
        }
        updateReadoutAndDraw();
      });
    }

    Object.keys(matSliders).forEach((k) => {
      const el = matSliders[k];
      if (!el) return;
      el.addEventListener("input", () => {
        mat[k] = parseFloat(el.value);
        linearPresets.forEach((b) => b.classList.remove("is-active"));
        updateReadoutAndDraw();
      });
    });

    linearPresets.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-lin-preset");
        if (!LIN_PRESETS[key]) return;
        mat = { ...LIN_PRESETS[key] };
        Object.keys(matSliders).forEach((k) => {
          if (matSliders[k]) matSliders[k].value = String(mat[k]);
        });
        linearPresets.forEach((b) => b.classList.toggle("is-active", b === btn));
        updateReadoutAndDraw();
      });
    });

    if (chkNull) chkNull.addEventListener("change", updateReadoutAndDraw);
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        seeds = [];
        updateReadoutAndDraw();
      });
    }

    mainCanvas.addEventListener("click", (e) => {
      const rect = mainCanvas.getBoundingClientRect();
      const sys = getActiveSystem();
      const pad = { left: 42, right: 16, top: 16, bottom: 30 };
      const map = makeMapper(sys.xMin, sys.xMax, sys.yMin, sys.yMax, pad, rect.width, rect.height);
      const mx = map.toMathX(e.clientX - rect.left);
      const my = map.toMathY(e.clientY - rect.top);
      if (mx >= sys.xMin && mx <= sys.xMax && my >= sys.yMin && my <= sys.yMax) {
        seeds.push({ x: mx, y: my });
        if (seeds.length > 14) seeds.shift();
        drawMain();
      }
    });

    registerRedraw(updateReadoutAndDraw);
    updateReadoutAndDraw();
  }

  /* ========================================================================
     4. Lab 4 — 3D Lorenz Attractor & Twin-Trajectory Butterfly Effect
     ======================================================================== */
  function initLabLorenz(registerRedraw) {
    const canvas = document.getElementById("lab4-canvas");
    const divCanvas = document.getElementById("lab4-div-canvas");
    if (!canvas) return;

    const sSigma = document.getElementById("lab4-sigma");
    const sRho = document.getElementById("lab4-rho");
    const sBeta = document.getElementById("lab4-beta");
    const vSigma = document.getElementById("lab4-sigma-val");
    const vRho = document.getElementById("lab4-rho-val");
    const vBeta = document.getElementById("lab4-beta-val");
    const chkTwin = document.getElementById("lab4-twin");
    const chkOrbit = document.getElementById("lab4-orbit");
    const playBtn = document.getElementById("lab4-play-btn");
    const resetBtn = document.getElementById("lab4-reset-btn");
    const presetBtns = Array.from(document.querySelectorAll("[data-lorenz-preset]"));

    const mTime = document.getElementById("lab4-m-time");
    const mDist = document.getElementById("lab4-m-dist");

    const LORENZ_PRESETS = {
      chaos: { sigma: 10, rho: 28, beta: 2.67 },
      fixed: { sigma: 10, rho: 10, beta: 2.67 },
      transient: { sigma: 10, rho: 21, beta: 2.67 },
      periodic: { sigma: 10, rho: 99.96, beta: 2.67 }
    };

    let params = { ...LORENZ_PRESETS.chaos };
    let yaw = 0.55;
    let pitch = 0.28;
    let playing = true;
    let stateA, stateB, trailA, trailB, sepLog, simTime;
    const maxTrail = 1350;
    const dt = 0.008;

    function resetSim() {
      stateA = { x: 1.0, y: 1.0, z: 1.0 };
      stateB = { x: 1.0001, y: 1.0, z: 1.0 };
      trailA = [{ ...stateA }];
      trailB = [{ ...stateB }];
      sepLog = [{ t: 0, logd: -4 }];
      simTime = 0;
      if (vSigma) vSigma.textContent = params.sigma.toFixed(1);
      if (vRho) vRho.textContent = params.rho.toFixed(2);
      if (vBeta) vBeta.textContent = params.beta.toFixed(2);
      drawBoth();
    }

    function stepSim(subSteps) {
      for (let i = 0; i < subSteps; i++) {
        stateA = ENG.stepLorenzRK4(stateA, params.sigma, params.rho, params.beta, dt);
        stateB = ENG.stepLorenzRK4(stateB, params.sigma, params.rho, params.beta, dt);
        simTime += dt;
        if (!Number.isFinite(stateA.x) || Math.abs(stateA.x) > 500) {
          resetSim();
          return;
        }
        trailA.push({ ...stateA });
        trailB.push({ ...stateB });
        if (trailA.length > maxTrail) {
          trailA.shift();
          trailB.shift();
        }
      }
      const dist = Math.hypot(stateA.x - stateB.x, stateA.y - stateB.y, stateA.z - stateB.z);
      sepLog.push({ t: simTime, logd: Math.log10(Math.max(1e-6, dist)) });
      if (sepLog.length > 360) sepLog.shift();

      if (mTime) mTime.textContent = simTime.toFixed(1) + " s";
      if (mDist) mDist.textContent = dist < 0.01 ? dist.toExponential(2) : dist.toFixed(2);
    }

    function project3D(pt, w, h, zCenter, scale) {
      const x = pt.x;
      const y = pt.y;
      const z = pt.z - zCenter;
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);

      const x1 = x * cy - y * sy;
      const y1 = x * sy + y * cy;
      const z2 = z * cp - y1 * sp;
      const y2 = z * sp + y1 * cp;
      const depth = 115 / (115 + y2 * 0.45);
      return {
        px: w * 0.5 + x1 * scale * depth,
        py: h * 0.52 - z2 * scale * depth
      };
    }

    function drawMain() {
      const prep = prepCanvas(canvas);
      if (!prep) return;
      const { ctx, w, h } = prep;
      const pal = getPalette();

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      const zCenter = Math.max(10, params.rho - 4);
      const scale = Math.min(w, h) / Math.max(46, params.rho * 1.9);

      // Subtle 3D reference axes
      ctx.strokeStyle = pal.grid;
      ctx.lineWidth = 1;
      const o = project3D({ x: 0, y: 0, z: zCenter }, w, h, zCenter, scale);
      const axX = project3D({ x: 18, y: 0, z: zCenter }, w, h, zCenter, scale);
      const axY = project3D({ x: 0, y: 18, z: zCenter }, w, h, zCenter, scale);
      const axZ = project3D({ x: 0, y: 0, z: zCenter + 18 }, w, h, zCenter, scale);
      [axX, axY, axZ].forEach((end) => {
        ctx.beginPath();
        ctx.moveTo(o.px, o.py);
        ctx.lineTo(end.px, end.py);
        ctx.stroke();
      });

      function drawTrail(trail, color, headRadius) {
        if (trail.length < 2) return;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.65;
        ctx.beginPath();
        for (let i = 0; i < trail.length; i++) {
          const p = project3D(trail[i], w, h, zCenter, scale);
          if (i === 0) ctx.moveTo(p.px, p.py);
          else ctx.lineTo(p.px, p.py);
        }
        ctx.stroke();

        const head = project3D(trail[trail.length - 1], w, h, zCenter, scale);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(head.px, head.py, headRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      drawTrail(trailA, pal.teal, 4.2);
      if (!chkTwin || chkTwin.checked) {
        drawTrail(trailB, pal.vermilion, 4.2);
      }

      ctx.fillStyle = pal.muted;
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.textAlign = "left";
      ctx.fillText(`drag to rotate · σ=${params.sigma.toFixed(1)} ρ=${params.rho.toFixed(2)} β=${params.beta.toFixed(2)}`, 12, h - 10);
    }

    function drawDivergence() {
      const prep = prepCanvas(divCanvas);
      if (!prep) return;
      const { ctx, w, h } = prep;
      const pal = getPalette();

      const t0 = sepLog.length > 0 ? sepLog[0].t : 0;
      const t1 = Math.max(t0 + 10, sepLog[sepLog.length - 1]?.t || 10);
      const pad = { left: 40, right: 14, top: 14, bottom: 24 };
      const map = makeMapper(t0, t1, -5, 2.2, pad, w, h);
      drawAxes(ctx, map, t0, t1, -5, 2.2, pad, w, h, pal, "t", "log₁₀|Δr|");

      if (sepLog.length > 1) {
        ctx.strokeStyle = pal.vermilion;
        ctx.lineWidth = 2;
        ctx.beginPath();
        sepLog.forEach((pt, idx) => {
          const px = map.toPxX(pt.t);
          const py = map.toPxY(Math.max(-5, Math.min(2.2, pt.logd)));
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
      }
    }

    function drawBoth() {
      drawMain();
      drawDivergence();
    }

    // Pointer Drag to Rotate 3D Attractor
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    canvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      yaw += (e.clientX - lastX) * 0.008;
      pitch = Math.max(-1.2, Math.min(1.2, pitch + (e.clientY - lastY) * 0.008));
      lastX = e.clientX;
      lastY = e.clientY;
      drawMain();
    });
    canvas.addEventListener("pointerup", () => {
      dragging = false;
    });

    [
      [sSigma, "sigma"],
      [sRho, "rho"],
      [sBeta, "beta"]
    ].forEach(([el, key]) => {
      if (!el) return;
      el.addEventListener("input", () => {
        params[key] = parseFloat(el.value);
        presetBtns.forEach((b) => b.classList.remove("is-active"));
        resetSim();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-lorenz-preset");
        if (!LORENZ_PRESETS[key]) return;
        params = { ...LORENZ_PRESETS[key] };
        if (sSigma) sSigma.value = String(params.sigma);
        if (sRho) sRho.value = String(params.rho);
        if (sBeta) sBeta.value = String(params.beta);
        presetBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        resetSim();
      });
    });

    if (playBtn) {
      playBtn.addEventListener("click", () => {
        playing = !playing;
        playBtn.textContent = playing ? "一時停止" : "再生";
      });
    }
    if (resetBtn) resetBtn.addEventListener("click", resetSim);
    if (chkTwin) chkTwin.addEventListener("change", drawMain);

    registerRedraw(drawBoth);
    resetSim();
    // Seed an initial warm-up trace so the butterfly is immediately recognizable on load
    stepSim(220);
    drawBoth();

    let lastTs = 0;
    function tick(ts) {
      if (!document.hidden && playing && activeLabId === "lab-lorenz" && ts - lastTs > 26) {
        stepSim(4);
        if (chkOrbit && chkOrbit.checked && !dragging) yaw += 0.004;
        drawBoth();
        lastTs = ts;
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ========================================================================
     5. Lab 5 — 1D PDE Laboratory (Heat Equation & Wave Equation + Fourier Modes)
     ======================================================================== */
  function initLabPDE(registerRedraw) {
    const mainCanvas = document.getElementById("lab5-canvas");
    const specCanvas = document.getElementById("lab5-spec-canvas");
    if (!mainCanvas) return;

    const eqBtns = Array.from(document.querySelectorAll("[data-pde-eq]"));
    const bcBtns = Array.from(document.querySelectorAll("[data-pde-bc]"));
    const shapeBtns = Array.from(document.querySelectorAll("[data-pde-shape]"));
    const speedSlider = document.getElementById("lab5-speed");
    const speedVal = document.getElementById("lab5-speed-val");
    const speedLabel = document.getElementById("lab5-speed-label");
    const playBtn = document.getElementById("lab5-play-btn");
    const resetBtn = document.getElementById("lab5-reset-btn");
    const eqTitle = document.getElementById("lab5-eq-formula");
    const mTime = document.getElementById("lab5-m-time");
    const mEnergy = document.getElementById("lab5-m-energy");

    const N = 96;
    let pdeEq = "heat"; // "heat" | "wave"
    let bcType = "dirichlet"; // "dirichlet" | "neumann"
    let shapePreset = "box";
    let paramVal = 0.018; // alpha for heat, c for wave
    let playing = true;
    let uCurr = new Float64Array(N);
    let uPrev = new Float64Array(N);
    let simTime = 0;

    function syncSpeedSlider() {
      if (!speedSlider) return;
      if (pdeEq === "heat") {
        speedSlider.min = "0.004";
        speedSlider.max = "0.060";
        speedSlider.step = "0.002";
        paramVal = 0.018;
        speedSlider.value = String(paramVal);
        if (speedLabel) speedLabel.textContent = "熱拡散率 α";
        if (eqTitle) eqTitle.textContent = "∂u/∂t = α ∂²u/∂x² （クランク–ニコルソン無条件安定解法）";
      } else {
        speedSlider.min = "0.20";
        speedSlider.max = "1.40";
        speedSlider.step = "0.05";
        paramVal = 0.65;
        speedSlider.value = String(paramVal);
        if (speedLabel) speedLabel.textContent = "波速 c";
        if (eqTitle) eqTitle.textContent = "∂²u/∂t² = c² ∂²u/∂x² （CFL自動制御リープフロッグ解法）";
      }
      if (speedVal) speedVal.textContent = paramVal.toFixed(3);
    }

    function resetProfile() {
      uCurr = ENG.buildInitialProfile(N, shapePreset, bcType);
      uPrev = new Float64Array(uCurr); // zero initial velocity for wave eq
      simTime = 0;
      drawBoth();
    }

    function drawMain() {
      const prep = prepCanvas(mainCanvas);
      if (!prep) return;
      const { ctx, w, h } = prep;
      const pal = getPalette();

      const pad = { left: 44, right: 20, top: 20, bottom: 44 };
      const yMin = pdeEq === "heat" ? -0.25 : -1.25;
      const yMax = 1.25;
      const map = makeMapper(0, 1, yMin, yMax, pad, w, h);

      drawAxes(ctx, map, 0, 1, yMin, yMax, pad, w, h, pal, "x / L", "u(x, t)");

      // Heat bar ribbon underneath rod for heat equation
      if (pdeEq === "heat") {
        const barY = h - 18;
        const barH = 9;
        for (let i = 0; i < N - 1; i++) {
          const x1 = map.toPxX(i / (N - 1));
          const x2 = map.toPxX((i + 1) / (N - 1));
          const val = Math.max(0, Math.min(1, uCurr[i]));
          const r = Math.round(15 + val * 200);
          const g = Math.round(107 - val * 22);
          const b = Math.round(110 - val * 55);
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.fillRect(x1, barY, Math.ceil(x2 - x1 + 0.5), barH);
        }
      }

      // Filled curve area
      const baseZeroY = map.toPxY(0);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(map.toPxX(0), baseZeroY);
      for (let i = 0; i < N; i++) {
        ctx.lineTo(map.toPxX(i / (N - 1)), map.toPxY(uCurr[i]));
      }
      ctx.lineTo(map.toPxX(1), baseZeroY);
      ctx.closePath();
      ctx.fillStyle = pdeEq === "heat" ? pal.vermilion : pal.teal;
      ctx.globalAlpha = 0.16;
      ctx.fill();
      ctx.globalAlpha = 1;

      // Profile stroke
      ctx.strokeStyle = pdeEq === "heat" ? pal.vermilion : pal.teal;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        const px = map.toPxX(i / (N - 1));
        const py = map.toPxY(uCurr[i]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Boundary markers (solid dot = Dirichlet fixed, hollow ring = Neumann free)
      [0, N - 1].forEach((idx) => {
        const bx = map.toPxX(idx / (N - 1));
        const by = map.toPxY(uCurr[idx]);
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        if (bcType === "dirichlet") {
          ctx.fillStyle = pal.ink;
          ctx.fill();
        } else {
          ctx.fillStyle = pal.bg;
          ctx.strokeStyle = pal.ochre;
          ctx.lineWidth = 2.4;
          ctx.fill();
          ctx.stroke();
        }
      });
      ctx.restore();

      // Compute L2 norm energy / thermal content
      let norm2 = 0;
      for (let i = 0; i < N; i++) norm2 += uCurr[i] * uCurr[i];
      norm2 = Math.sqrt(norm2 / N);
      if (mTime) mTime.textContent = simTime.toFixed(2) + " s";
      if (mEnergy) mEnergy.textContent = norm2.toFixed(3);
    }

    function drawSpectrum() {
      const prep = prepCanvas(specCanvas);
      if (!prep) return;
      const { ctx, w, h } = prep;
      const pal = getPalette();

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      const modes = ENG.computeFourierModes(uCurr, bcType, 10);
      const pad = { left: 34, right: 14, top: 16, bottom: 26 };
      const plotW = w - pad.left - pad.right;
      const plotH = h - pad.top - pad.bottom;
      const barW = plotW / modes.length;
      const maxAmp = 1.2;

      // Baseline
      ctx.strokeStyle = pal.axis;
      ctx.beginPath();
      ctx.moveTo(pad.left, h - pad.bottom);
      ctx.lineTo(w - pad.right, h - pad.bottom);
      ctx.stroke();

      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      modes.forEach((amp, idx) => {
        const bh = Math.min(plotH, (amp / maxAmp) * plotH);
        const bx = pad.left + idx * barW + barW * 0.18;
        const bw = barW * 0.64;
        ctx.fillStyle = pdeEq === "heat" ? pal.vermilion : pal.teal;
        ctx.globalAlpha = 0.82;
        ctx.fillRect(bx, h - pad.bottom - bh, bw, bh);
        ctx.globalAlpha = 1;

        ctx.fillStyle = pal.muted;
        ctx.textAlign = "center";
        ctx.fillText(`n=${idx + 1}`, bx + bw * 0.5, h - 8);
      });

      ctx.fillStyle = pal.muted;
      ctx.textAlign = "left";
      ctx.fillText("フーリエモード振幅 |cₙ|", pad.left + 2, 12);
    }

    function drawBoth() {
      drawMain();
      drawSpectrum();
    }

    // Interactive Sculpting: click/drag on canvas to draw custom wave/temperature profile!
    let sculpting = false;
    function sculptAt(e) {
      const rect = mainCanvas.getBoundingClientRect();
      const pad = { left: 44, right: 20, top: 20, bottom: 44 };
      const yMin = pdeEq === "heat" ? -0.25 : -1.25;
      const yMax = 1.25;
      const map = makeMapper(0, 1, yMin, yMax, pad, rect.width, rect.height);
      const x = Math.max(0, Math.min(1, map.toMathX(e.clientX - rect.left)));
      const y = Math.max(yMin + 0.05, Math.min(1.15, map.toMathY(e.clientY - rect.top)));
      const center = Math.round(x * (N - 1));
      const radius = 5;
      for (let i = Math.max(0, center - radius); i <= Math.min(N - 1, center + radius); i++) {
        const wgt = Math.exp(-0.5 * Math.pow((i - center) / 2.2, 2));
        uCurr[i] = uCurr[i] * (1 - wgt) + y * wgt;
      }
      if (bcType === "dirichlet") {
        uCurr[0] = 0;
        uCurr[N - 1] = 0;
      }
      uPrev = new Float64Array(uCurr);
      drawBoth();
    }

    mainCanvas.addEventListener("pointerdown", (e) => {
      sculpting = true;
      mainCanvas.setPointerCapture(e.pointerId);
      sculptAt(e);
    });
    mainCanvas.addEventListener("pointermove", (e) => {
      if (sculpting) sculptAt(e);
    });
    mainCanvas.addEventListener("pointerup", () => {
      sculpting = false;
    });

    eqBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        pdeEq = btn.getAttribute("data-pde-eq");
        eqBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        syncSpeedSlider();
        resetProfile();
      });
    });

    bcBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        bcType = btn.getAttribute("data-pde-bc");
        bcBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        resetProfile();
      });
    });

    shapeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        shapePreset = btn.getAttribute("data-pde-shape");
        shapeBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        resetProfile();
      });
    });

    if (speedSlider) {
      speedSlider.addEventListener("input", () => {
        paramVal = parseFloat(speedSlider.value);
        if (speedVal) speedVal.textContent = paramVal.toFixed(3);
      });
    }

    if (playBtn) {
      playBtn.addEventListener("click", () => {
        playing = !playing;
        playBtn.textContent = playing ? "一時停止" : "再生";
      });
    }
    if (resetBtn) resetBtn.addEventListener("click", resetProfile);

    registerRedraw(drawBoth);
    syncSpeedSlider();
    resetProfile();

    let lastTs = 0;
    function tick(ts) {
      if (!document.hidden && playing && !sculpting && activeLabId === "lab-pde" && ts - lastTs > 28) {
        if (pdeEq === "heat") {
          uCurr = ENG.stepHeatCrankNicolson(uCurr, paramVal, 0.008, bcType);
          simTime += 0.008;
        } else {
          const res = ENG.stepWaveLeapfrog(uCurr, uPrev, paramVal, 0.022, bcType);
          uCurr = res.curr;
          uPrev = res.prev;
          simTime += 0.022;
        }
        drawBoth();
        lastTs = ts;
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  global.DE_LABS = {
    setActiveLab,
    initHeroStage,
    initLabSlope,
    initLabOscillator,
    initLabPhase,
    initLabLorenz,
    initLabPDE
  };
})(window);
