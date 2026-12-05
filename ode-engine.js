/* ==========================================================================
   微分方程式アトラス (Differential Equations Atlas) — Numerical & Analytical Engine
   Pure JavaScript ODE / Dynamical Systems / 1D PDE Solvers (No dependencies)
   ========================================================================== */

(function (global) {
  "use strict";

  /* ------------------------------------------------------------------------
     1. 1st-Order Scalar ODE Presets (with Verified Exact Solutions)
     ------------------------------------------------------------------------ */
  const FIRST_ORDER_PRESETS = {
    logistic: {
      id: "logistic",
      name: "ロジスティック成長",
      eqLabel: "y' = 1.2 y (1 - y / 3)",
      xMin: 0,
      xMax: 5,
      yMin: -0.5,
      yMax: 4.0,
      defaultX0: 0,
      defaultY0: 0.35,
      f: (_x, y) => 1.2 * y * (1 - y / 3),
      exact: (x, x0, y0) => {
        if (Math.abs(y0) < 1e-12) return 0;
        const k = 3;
        const r = 1.2;
        const a = k / y0 - 1;
        const denom = 1 + a * Math.exp(-r * (x - x0));
        if (Math.abs(denom) < 1e-9) return NaN;
        return k / denom;
      }
    },
    linearForced: {
      id: "linearForced",
      name: "1階線形（周期外力）",
      eqLabel: "y' = sin(x) - 0.5 y",
      xMin: 0,
      xMax: 8,
      yMin: -2.8,
      yMax: 2.8,
      defaultX0: 0,
      defaultY0: 1.5,
      f: (x, y) => Math.sin(x) - 0.5 * y,
      exact: (x, x0, y0) => {
        const yp = (t) => 0.4 * Math.sin(t) - 0.8 * Math.cos(t);
        return yp(x) + (y0 - yp(x0)) * Math.exp(-0.5 * (x - x0));
      }
    },
    decay: {
      id: "decay",
      name: "指数減衰（放射性崩壊）",
      eqLabel: "y' = -0.7 y",
      xMin: 0,
      xMax: 6,
      yMin: -2.5,
      yMax: 3.5,
      defaultX0: 0,
      defaultY0: 2.6,
      f: (_x, y) => -0.7 * y,
      exact: (x, x0, y0) => y0 * Math.exp(-0.7 * (x - x0))
    },
    quadGrowth: {
      id: "quadGrowth",
      name: "数値誤差の古典例",
      eqLabel: "y' = y - x² + 1",
      xMin: 0,
      xMax: 3.2,
      yMin: -1.5,
      yMax: 6.5,
      defaultX0: 0,
      defaultY0: 0.5,
      f: (x, y) => y - x * x + 1,
      exact: (x, x0, y0) => {
        const yp = (t) => (t + 1) * (t + 1);
        return yp(x) + (y0 - yp(x0)) * Math.exp(x - x0);
      }
    },
    separableOsc: {
      id: "separableOsc",
      name: "変数分離（周期変調）",
      eqLabel: "y' = y cos(x)",
      xMin: 0,
      xMax: 8,
      yMin: -3.5,
      yMax: 4.5,
      defaultX0: 0,
      defaultY0: 1.0,
      f: (x, y) => y * Math.cos(x),
      exact: (x, x0, y0) => y0 * Math.exp(Math.sin(x) - Math.sin(x0))
    }
  };

  function integrateScalar(method, f, x0, y0, xEnd, h) {
    const pts = [{ x: x0, y: y0 }];
    if (!Number.isFinite(h) || h <= 1e-4) return pts;
    const dir = xEnd >= x0 ? 1 : -1;
    const stepBase = Math.abs(h) * dir;
    let x = x0;
    let y = y0;
    const maxSteps = 2000;

    for (let i = 0; i < maxSteps; i++) {
      if ((dir > 0 && x >= xEnd - 1e-10) || (dir < 0 && x <= xEnd + 1e-10)) break;
      let dt = stepBase;
      if ((dir > 0 && x + dt > xEnd) || (dir < 0 && x + dt < xEnd)) {
        dt = xEnd - x;
      }

      let nextY;
      if (method === "euler") {
        const k1 = f(x, y);
        nextY = y + dt * k1;
      } else if (method === "heun") {
        const k1 = f(x, y);
        const yPred = y + dt * k1;
        const k2 = f(x + dt, yPred);
        nextY = y + 0.5 * dt * (k1 + k2);
      } else {
        // 4th-order Runge-Kutta (RK4)
        const k1 = f(x, y);
        const k2 = f(x + 0.5 * dt, y + 0.5 * dt * k1);
        const k3 = f(x + 0.5 * dt, y + 0.5 * dt * k2);
        const k4 = f(x + dt, y + dt * k3);
        nextY = y + (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
      }

      x += dt;
      y = nextY;
      if (!Number.isFinite(y) || Math.abs(y) > 1e5) break;
      pts.push({ x, y });
    }
    return pts;
  }

  /* ------------------------------------------------------------------------
     2. 2nd-Order Linear Forced Oscillator: m x'' + c x' + k x = F0 cos(w t)
     ------------------------------------------------------------------------ */
  function analyzeOscillator(m, c, k, F0, omega) {
    const safeM = Math.max(0.1, m);
    const safeK = Math.max(0.1, k);
    const safeC = Math.max(0, c);
    const omega0 = Math.sqrt(safeK / safeM);
    const zeta = safeC / (2 * Math.sqrt(safeM * safeK));
    const disc = safeC * safeC - 4 * safeM * safeK;

    let regime = "減衰振動（不足減衰）";
    let regimeTag = "underdamped";
    let rootsStr = "";

    if (safeC < 1e-6) {
      regime = "無減衰（単振動）";
      regimeTag = "undamped";
      rootsStr = `±${omega0.toFixed(2)}i`;
    } else if (Math.abs(zeta - 1) < 0.03) {
      regime = "臨界減衰（最短収束）";
      regimeTag = "critical";
      const r = -safeC / (2 * safeM);
      rootsStr = `${r.toFixed(2)}（重解）`;
    } else if (disc > 0) {
      regime = "過減衰（非振動収束）";
      regimeTag = "overdamped";
      const sq = Math.sqrt(disc);
      const r1 = (-safeC + sq) / (2 * safeM);
      const r2 = (-safeC - sq) / (2 * safeM);
      rootsStr = `${r1.toFixed(2)}, ${r2.toFixed(2)}`;
    } else {
      const re = -safeC / (2 * safeM);
      const im = Math.sqrt(-disc) / (2 * safeM);
      rootsStr = `${re.toFixed(2)} ± ${im.toFixed(2)}i`;
    }

    const denom = Math.hypot(safeK - safeM * omega * omega, safeC * omega);
    const steadyAmp = denom > 1e-6 ? F0 / denom : Infinity;
    const isNearResonance = F0 > 0.05 && Math.abs(omega - omega0) < 0.16 && zeta < 0.25;

    return {
      omega0,
      zeta,
      regime,
      regimeTag,
      rootsStr,
      steadyAmp,
      isNearResonance
    };
  }

  function simulateOscillator(m, c, k, F0, omega, x0, v0, tMax, dt) {
    const safeM = Math.max(0.1, m);
    const step = dt || 0.015;
    const steps = Math.min(4000, Math.floor(tMax / step));
    const ts = new Float64Array(steps + 1);
    const xs = new Float64Array(steps + 1);
    const vs = new Float64Array(steps + 1);

    const accel = (t, x, v) => (F0 * Math.cos(omega * t) - c * v - k * x) / safeM;

    let t = 0;
    let x = x0;
    let v = v0;
    ts[0] = 0;
    xs[0] = x;
    vs[0] = v;

    for (let i = 1; i <= steps; i++) {
      const k1x = v;
      const k1v = accel(t, x, v);

      const k2x = v + 0.5 * step * k1v;
      const k2v = accel(t + 0.5 * step, x + 0.5 * step * k1x, v + 0.5 * step * k1v);

      const k3x = v + 0.5 * step * k2v;
      const k3v = accel(t + 0.5 * step, x + 0.5 * step * k2x, v + 0.5 * step * k2v);

      const k4x = v + step * k3v;
      const k4v = accel(t + step, x + step * k3x, v + step * k3v);

      x += (step / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
      v += (step / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
      t += step;

      // Clamp extreme undamped resonance for canvas readability
      if (!Number.isFinite(x) || Math.abs(x) > 40) {
        x = Math.sign(x || 1) * 40;
        v = 0;
      }
      ts[i] = t;
      xs[i] = x;
      vs[i] = v;
    }

    return { ts, xs, vs, length: steps + 1 };
  }

  /* ------------------------------------------------------------------------
     3. 2D Linear & Nonlinear Systems (Phase Plane & Trace-Det Classifier)
     ------------------------------------------------------------------------ */
  function classifyLinear2D(a, b, c, d) {
    const trace = a + d;
    const det = a * d - b * c;
    const disc = trace * trace - 4 * det;
    const eps = 1e-4;

    let typeJa = "";
    let typeEn = "";
    let stability = "";
    let tone = "primary";
    let eigStr = "";
    const eigenvectors = [];

    if (disc >= -eps) {
      const sq = Math.sqrt(Math.max(0, disc));
      const l1 = 0.5 * (trace + sq);
      const l2 = 0.5 * (trace - sq);
      eigStr = `λ₁=${l1.toFixed(2)}, λ₂=${l2.toFixed(2)}`;

      // Compute up to 2 real eigenvectors
      const computeEigVec = (lam) => {
        const r1x = a - lam;
        const r1y = b;
        const r2x = c;
        const r2y = d - lam;
        let vx, vy;
        if (Math.hypot(r1x, r1y) >= Math.hypot(r2x, r2y)) {
          vx = -r1y;
          vy = r1x;
        } else {
          vx = -r2y;
          vy = r2x;
        }
        const norm = Math.hypot(vx, vy);
        if (norm < 1e-7) return null;
        return { x: vx / norm, y: vy / norm, lambda: lam };
      };

      const v1 = computeEigVec(l1);
      const v2 = computeEigVec(l2);
      if (v1) eigenvectors.push(v1);
      if (v2 && (!v1 || Math.abs(v1.x * v2.y - v1.y * v2.x) > 0.03)) {
        eigenvectors.push(v2);
      }

      if (Math.abs(det) < eps) {
        typeJa = "退化系（直線上の平衡点）";
        typeEn = "Non-isolated Equilibria";
        stability = trace < -eps ? "半安定" : "不安定";
        tone = "ochre";
      } else if (det < -eps) {
        typeJa = "鞍点（サドル）";
        typeEn = "Saddle Point";
        stability = "不安定";
        tone = "warm";
      } else if (Math.abs(disc) <= 0.04) {
        const isStar = Math.abs(b) < eps && Math.abs(c) < eps && Math.abs(a - d) < eps;
        typeJa = isStar
          ? (trace < 0 ? "安定星型節点" : "不安定星型節点")
          : (trace < 0 ? "安定縮退節点" : "不安定縮退節点");
        typeEn = isStar ? "Star Node" : "Degenerate Node";
        stability = trace < 0 ? "漸近安定" : "不安定";
        tone = trace < 0 ? "primary" : "warm";
      } else if (trace < 0) {
        typeJa = "安定節点（シンク）";
        typeEn = "Stable Node";
        stability = "漸近安定";
        tone = "primary";
      } else {
        typeJa = "不安定節点（ソース）";
        typeEn = "Unstable Node";
        stability = "不安定";
        tone = "warm";
      }
    } else {
      const re = 0.5 * trace;
      const im = 0.5 * Math.sqrt(-disc);
      eigStr = `${re.toFixed(2)} ± ${im.toFixed(2)}i`;
      if (Math.abs(trace) < 0.03) {
        typeJa = "渦心点（センター）";
        typeEn = "Center";
        stability = "リアプノフ安定（周期軌道）";
        tone = "ochre";
      } else if (trace < 0) {
        typeJa = "安定渦状点（スパイラル・シンク）";
        typeEn = "Stable Spiral";
        stability = "漸近安定";
        tone = "primary";
      } else {
        typeJa = "不安定渦状点（スパイラル・ソース）";
        typeEn = "Unstable Spiral";
        stability = "不安定";
        tone = "warm";
      }
    }

    return { trace, det, disc, typeJa, typeEn, stability, tone, eigStr, eigenvectors };
  }

  function stepRK42D(fn, x, y, dt) {
    const k1 = fn(x, y);
    const k2 = fn(x + 0.5 * dt * k1.dx, y + 0.5 * dt * k1.dy);
    const k3 = fn(x + 0.5 * dt * k2.dx, y + 0.5 * dt * k2.dy);
    const k4 = fn(x + dt * k3.dx, y + dt * k3.dy);
    return {
      x: x + (dt / 6) * (k1.dx + 2 * k2.dx + 2 * k3.dx + k4.dx),
      y: y + (dt / 6) * (k1.dy + 2 * k2.dy + 2 * k3.dy + k4.dy)
    };
  }

  function integrateTrajectory2D(fn, x0, y0, dt, steps, bound) {
    const limit = bound || 10;
    const pts = [{ x: x0, y: y0 }];
    let x = x0;
    let y = y0;
    for (let i = 0; i < steps; i++) {
      const next = stepRK42D(fn, x, y, dt);
      if (!Number.isFinite(next.x) || !Number.isFinite(next.y)) break;
      if (Math.abs(next.x) > limit || Math.abs(next.y) > limit) break;
      x = next.x;
      y = next.y;
      pts.push({ x, y });
    }
    return pts;
  }

  const NONLINEAR_2D_SYSTEMS = {
    pendulum: {
      id: "pendulum",
      name: "減衰単振り子",
      formula: "θ' = ω,  ω' = -sin(θ) - 0.22 ω",
      xMin: -5.2,
      xMax: 5.2,
      yMin: -3.2,
      yMax: 3.2,
      fn: (x, y) => ({ dx: y, dy: -Math.sin(x) - 0.22 * y }),
      desc: "大振幅で非線形となる振り子の相平面。安定な谷 (0,0) への渦巻きと、頂点 (±π,0) の鞍点が現れます。"
    },
    vanderpol: {
      id: "vanderpol",
      name: "ファン・デル・ポール振動子",
      formula: "x' = y,  y' = 1.4(1 - x²)y - x",
      xMin: -3.6,
      xMax: 3.6,
      yMin: -3.8,
      yMax: 3.8,
      fn: (x, y) => ({ dx: y, dy: 1.4 * (1 - x * x) * y - x }),
      desc: "内側からは外へ、外側からは内へ引き寄せられる安定な極限周期軌道（リミットサイクル）を形成します。"
    },
    lotka: {
      id: "lotka",
      name: "ロトカ-ヴォルテラ捕食系",
      formula: "x' = 1.1x - 0.5xy,  y' = 0.4xy - 0.9y",
      xMin: 0,
      xMax: 6.5,
      yMin: 0,
      yMax: 5.5,
      fn: (x, y) => ({ dx: 1.1 * x - 0.5 * x * y, dy: 0.4 * x * y - 0.9 * y }),
      desc: "被食者 x と捕食者 y の個体数が保存量に沿って周期的に振動する閉軌道の族を描きます。"
    },
    duffing: {
      id: "duffing",
      name: "ダフィング二重力井戸",
      formula: "x' = y,  y' = x - x³ - 0.2 y",
      xMin: -2.6,
      xMax: 2.6,
      yMin: -2.2,
      yMax: 2.2,
      fn: (x, y) => ({ dx: y, dy: x - x * x * x - 0.2 * y }),
      desc: "原点に鞍点、x = ±1 に2つの安定平衡点を持つ双安定系。初期値によって引き込まれる井戸が分かれます。"
    }
  };

  /* ------------------------------------------------------------------------
     4. 3D Lorenz Attractor RK4 Stepper
     ------------------------------------------------------------------------ */
  function stepLorenzRK4(state, sigma, rho, beta, dt) {
    const deriv = (x, y, z) => ({
      dx: sigma * (y - x),
      dy: x * (rho - z) - y,
      dz: x * y - beta * z
    });
    const { x, y, z } = state;
    const k1 = deriv(x, y, z);
    const k2 = deriv(x + 0.5 * dt * k1.dx, y + 0.5 * dt * k1.dy, z + 0.5 * dt * k1.dz);
    const k3 = deriv(x + 0.5 * dt * k2.dx, y + 0.5 * dt * k2.dy, z + 0.5 * dt * k2.dz);
    const k4 = deriv(x + dt * k3.dx, y + dt * k3.dy, z + dt * k3.dz);
    return {
      x: x + (dt / 6) * (k1.dx + 2 * k2.dx + 2 * k3.dx + k4.dx),
      y: y + (dt / 6) * (k1.dy + 2 * k2.dy + 2 * k3.dy + k4.dy),
      z: z + (dt / 6) * (k1.dz + 2 * k2.dz + 2 * k3.dz + k4.dz)
    };
  }

  /* ------------------------------------------------------------------------
     5. 1D PDE Solvers: Crank-Nicolson Heat Equation & Leapfrog Wave Equation
     ------------------------------------------------------------------------ */
  function solveTridiagonal(lower, diag, upper, rhs) {
    const n = rhs.length;
    const c = new Float64Array(n);
    const d = new Float64Array(n);
    const x = new Float64Array(n);

    c[0] = upper[0] / diag[0];
    d[0] = rhs[0] / diag[0];
    for (let i = 1; i < n; i++) {
      const denom = diag[i] - lower[i] * c[i - 1];
      c[i] = i < n - 1 ? upper[i] / denom : 0;
      d[i] = (rhs[i] - lower[i] * d[i - 1]) / denom;
    }
    x[n - 1] = d[n - 1];
    for (let i = n - 2; i >= 0; i--) {
      x[i] = d[i] - c[i] * x[i + 1];
    }
    return x;
  }

  // Unconditionally stable Crank-Nicolson step for u_t = alpha * u_xx on x in [0, 1]
  function stepHeatCrankNicolson(u, alpha, dt, bcType) {
    const N = u.length;
    const dx = 1 / (N - 1);
    const r = (alpha * dt) / (2 * dx * dx);

    if (bcType === "neumann") {
      const lower = new Float64Array(N);
      const diag = new Float64Array(N);
      const upper = new Float64Array(N);
      const rhs = new Float64Array(N);

      // Ghost-point reflection at i=0 and i=N-1: u_{-1} = u_1, u_{N} = u_{N-2}
      diag[0] = 1 + 2 * r;
      upper[0] = -2 * r;
      rhs[0] = (1 - 2 * r) * u[0] + 2 * r * u[1];

      for (let i = 1; i < N - 1; i++) {
        lower[i] = -r;
        diag[i] = 1 + 2 * r;
        upper[i] = -r;
        rhs[i] = r * u[i - 1] + (1 - 2 * r) * u[i] + r * u[i + 1];
      }

      lower[N - 1] = -2 * r;
      diag[N - 1] = 1 + 2 * r;
      rhs[N - 1] = 2 * r * u[N - 2] + (1 - 2 * r) * u[N - 1];

      return solveTridiagonal(lower, diag, upper, rhs);
    }

    // Dirichlet: u[0] = 0, u[N-1] = 0
    const m = N - 2;
    const lower = new Float64Array(m);
    const diag = new Float64Array(m);
    const upper = new Float64Array(m);
    const rhs = new Float64Array(m);

    for (let k = 0; k < m; k++) {
      const i = k + 1;
      lower[k] = k > 0 ? -r : 0;
      diag[k] = 1 + 2 * r;
      upper[k] = k < m - 1 ? -r : 0;
      rhs[k] = r * u[i - 1] + (1 - 2 * r) * u[i] + r * u[i + 1];
    }

    const inner = solveTridiagonal(lower, diag, upper, rhs);
    const out = new Float64Array(N);
    out[0] = 0;
    out[N - 1] = 0;
    for (let k = 0; k < m; k++) out[k + 1] = inner[k];
    return out;
  }

  // CFL-safe Leapfrog step for u_tt = c^2 u_xx on x in [0, 1]
  function stepWaveLeapfrog(uCurr, uPrev, c, dtTotal, bcType) {
    const N = uCurr.length;
    const dx = 1 / (N - 1);
    const maxCfl = 0.78;
    const subSteps = Math.max(1, Math.ceil((c * dtTotal) / (maxCfl * dx)));
    const dt = dtTotal / subSteps;
    const r2 = Math.pow((c * dt) / dx, 2);

    let prev = uPrev;
    let curr = uCurr;

    for (let s = 0; s < subSteps; s++) {
      const next = new Float64Array(N);
      for (let i = 1; i < N - 1; i++) {
        next[i] = 2 * curr[i] - prev[i] + r2 * (curr[i + 1] - 2 * curr[i] + curr[i - 1]);
      }
      if (bcType === "neumann") {
        next[0] = 2 * curr[0] - prev[0] + 2 * r2 * (curr[1] - curr[0]);
        next[N - 1] = 2 * curr[N - 1] - prev[N - 1] + 2 * r2 * (curr[N - 2] - curr[N - 1]);
      } else {
        next[0] = 0;
        next[N - 1] = 0;
      }
      prev = curr;
      curr = next;
    }

    return { curr, prev };
  }

  function buildInitialProfile(N, preset, bcType) {
    const u = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      const x = i / (N - 1);
      if (preset === "box") {
        u[i] = x >= 0.25 && x <= 0.75 ? 0.95 : 0;
      } else if (preset === "gaussian") {
        const d = (x - 0.5) / 0.095;
        u[i] = Math.exp(-0.5 * d * d);
      } else if (preset === "harmonics") {
        u[i] = 0.6 * Math.sin(Math.PI * x) + 0.35 * Math.sin(3 * Math.PI * x) + 0.25 * Math.sin(6 * Math.PI * x);
      } else {
        // Pluck / triangle
        u[i] = x < 0.35 ? x / 0.35 : (1 - x) / 0.65;
      }
    }
    if (bcType === "dirichlet") {
      u[0] = 0;
      u[N - 1] = 0;
    }
    return u;
  }

  function computeFourierModes(u, bcType, maxModes) {
    const N = u.length;
    const dx = 1 / (N - 1);
    const modes = [];
    for (let n = 1; n <= maxModes; n++) {
      let sum = 0;
      for (let i = 0; i < N; i++) {
        const x = i * dx;
        const w = i === 0 || i === N - 1 ? 0.5 : 1;
        const basis = bcType === "neumann" ? Math.cos(n * Math.PI * x) : Math.sin(n * Math.PI * x);
        sum += w * u[i] * basis * dx;
      }
      modes.push(Math.abs(2 * sum));
    }
    return modes;
  }

  global.ODE_ENGINE = {
    FIRST_ORDER_PRESETS,
    integrateScalar,
    analyzeOscillator,
    simulateOscillator,
    classifyLinear2D,
    stepRK42D,
    integrateTrajectory2D,
    NONLINEAR_2D_SYSTEMS,
    stepLorenzRK4,
    stepHeatCrankNicolson,
    stepWaveLeapfrog,
    buildInitialProfile,
    computeFourierModes
  };
})(window);
