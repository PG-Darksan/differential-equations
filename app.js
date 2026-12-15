/* ==========================================================================
   微分方程式アトラス (Differential Equations Atlas) — Application Controller
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.DE_DATA;
  const LABS = window.DE_LABS;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Storage & Visitor Counter Config
  const VISITOR_API_BASE = "https://abacus.jasoncameron.dev";
  const VISITOR_NAMESPACE = "differential-equations-atlas-pg-darksan";
  const VISITOR_KEY = "visitors";
  const VISITOR_DAY_STORAGE = "de-atlas.visitor-day.v1";
  const VISITOR_LAST_COUNT_STORAGE = "de-atlas.visitor-last.v1";
  const PERSONAL_VISIT_STORAGE = "de-atlas.personal-visits.v1";
  const SESSION_VISIT_FLAG = "de-atlas.session-counted.v1";
  const THEME_STORAGE = "de-atlas.theme.v1";
  const MASTERED_STORAGE = "de-atlas.mastered.v1";

  const redrawRegistry = [];
  function registerRedraw(fn) {
    redrawRegistry.push(fn);
  }
  function redrawAllCanvases() {
    for (const fn of redrawRegistry) {
      try {
        fn();
      } catch (_) {}
    }
  }

  /* ------------------------------------------------------------------------
     KaTeX Safe Math Renderer
     ------------------------------------------------------------------------ */
  function renderMath(el) {
    if (!el || typeof window.renderMathInElement !== "function") return;
    try {
      window.renderMathInElement(el, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false }
        ],
        throwOnError: false,
        strict: "ignore"
      });
    } catch (_) {}
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ------------------------------------------------------------------------
     1. Theme Toggle & Mobile Navigation
     ------------------------------------------------------------------------ */
  function initThemeAndNav() {
    const html = document.documentElement;
    const toggleBtn = $("#theme-toggle-btn");
    const iconMoon = $("#icon-moon");
    const iconSun = $("#icon-sun");

    function applyTheme(theme) {
      html.setAttribute("data-theme", theme);
      if (iconMoon) iconMoon.toggleAttribute("hidden", theme === "dark");
      if (iconSun) iconSun.toggleAttribute("hidden", theme !== "dark");
      try {
        window.localStorage.setItem(THEME_STORAGE, theme);
      } catch (_) {}
      window.requestAnimationFrame(redrawAllCanvases);
    }

    let initialTheme = "light";
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE);
      if (saved === "dark" || saved === "light") initialTheme = saved;
    } catch (_) {}
    applyTheme(initialTheme);

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
      });
    }

    // Mobile Menu
    const mobileBtn = $("#mobile-menu-btn");
    const nav = $("#main-nav");
    if (mobileBtn && nav) {
      mobileBtn.addEventListener("click", () => {
        const open = nav.classList.toggle("is-open");
        mobileBtn.setAttribute("aria-expanded", String(open));
      });
      $$("a", nav).forEach((link) => {
        link.addEventListener("click", () => {
          nav.classList.remove("is-open");
          mobileBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    // Debounced resize canvas redraw
    let resizeTimer = 0;
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(redrawAllCanvases, 90);
    });
  }

  /* ------------------------------------------------------------------------
     2. 12-Chapter Curriculum & Study Sheet Reader
     ------------------------------------------------------------------------ */
  let selectLabTabGlobal = null;
  let openChapterGlobal = null;
  let openVideoGlobal = null;

  function pauseOtherVideos(activeEl) {
    $$("video").forEach((v) => {
      if (v !== activeEl && !v.paused) {
        try {
          v.pause();
        } catch (_) {}
      }
    });
  }

  function initCurriculum() {
    const grid = $("#chapter-grid");
    const reader = $("#chapter-reader");
    const stageBtns = $$("[data-stage-filter]");
    const progFill = $("#curriculum-progress-fill");
    const progVal = $("#curriculum-progress-val");
    if (!grid || !reader) return;

    let stageFilter = "all";
    let selectedId = DATA.CHAPTERS[0].id;
    let mastered = new Set();

    try {
      const raw = JSON.parse(window.localStorage.getItem(MASTERED_STORAGE) || "[]");
      if (Array.isArray(raw)) mastered = new Set(raw);
    } catch (_) {}

    function saveMastered() {
      try {
        window.localStorage.setItem(MASTERED_STORAGE, JSON.stringify(Array.from(mastered)));
      } catch (_) {}
    }

    function updateProgress() {
      const done = mastered.size;
      const total = DATA.CHAPTERS.length;
      if (progFill) progFill.style.width = `${(done / total) * 100}%`;
      if (progVal) progVal.textContent = `${done} / ${total} 章`;
    }

    function renderGrid() {
      const list =
        stageFilter === "all"
          ? DATA.CHAPTERS
          : DATA.CHAPTERS.filter((ch) => String(ch.stage) === stageFilter);

      grid.innerHTML = list
        .map((ch) => {
          const isSel = ch.id === selectedId;
          const isDone = mastered.has(ch.id);
          return `
            <button type="button" class="chapter-card${isSel ? " is-selected" : ""}" data-chapter-id="${ch.id}">
              <div class="chapter-card-top">
                <span class="chapter-num">CH.${ch.num}</span>
                ${isDone ? '<span class="chapter-done-badge">済</span>' : ""}
              </div>
              <h3 class="chapter-card-title">${escapeHtml(ch.title)}</h3>
              <p class="chapter-card-summary">${escapeHtml(ch.summary)}</p>
            </button>
          `;
        })
        .join("");

      $$("[data-chapter-id]", grid).forEach((btn) => {
        btn.addEventListener("click", () => {
          selectedId = btn.getAttribute("data-chapter-id");
          renderGrid();
          renderReader();
        });
      });
      renderMath(grid);
    }

    function renderReader() {
      const idx = DATA.CHAPTERS.findIndex((c) => c.id === selectedId);
      const ch = DATA.CHAPTERS[idx >= 0 ? idx : 0];
      const isDone = mastered.has(ch.id);
      const prevCh = idx > 0 ? DATA.CHAPTERS[idx - 1] : null;
      const nextCh = idx < DATA.CHAPTERS.length - 1 ? DATA.CHAPTERS[idx + 1] : null;
      const chVideo = Array.isArray(DATA.VIDEOS)
        ? DATA.VIDEOS.find((v) => v.chapterId === ch.id && v.cat === "全12章解説")
        : null;

      reader.innerHTML = `
        <div class="reader-head">
          <div>
            <div class="reader-meta-row">
              <span class="reader-badge">CHAPTER ${ch.num}</span>
              <span class="reader-badge reader-badge-stage">${escapeHtml(ch.stageName)}</span>
            </div>
            <h3 class="reader-title">${escapeHtml(ch.title)}</h3>
            <p class="reader-en">${escapeHtml(ch.en)}</p>
          </div>
          <div class="reader-head-actions">
            <button type="button" class="btn btn-sm ${isDone ? "btn-primary" : "btn-secondary"}" id="toggle-mastered-btn">
              ${isDone ? "✓ 学習済み" : "学習済みにマーク"}
            </button>
            <button type="button" class="btn btn-sm btn-ghost" id="jump-to-lab-btn">
              関連ラボで体感する →
            </button>
          </div>
        </div>

        ${
          chVideo
            ? `
        <div class="chapter-video-strip">
          <div class="video-player-frame">
            <video controls playsinline preload="none" poster="${escapeHtml(chVideo.poster)}">
              <source src="${escapeHtml(chVideo.src)}" type="video/mp4" />
            </video>
          </div>
          <div class="chapter-video-info">
            <span class="chapter-video-eyebrow">ANIMATED EXPLAINER · ${escapeHtml(chVideo.duration)}</span>
            <h4 class="chapter-video-title">${escapeHtml(chVideo.title)}</h4>
            <p class="chapter-video-desc">${escapeHtml(chVideo.desc)}</p>
            <div class="chapter-video-actions">
              <button type="button" class="btn btn-secondary btn-sm" id="reader-open-theater-btn" data-video-id="${escapeHtml(chVideo.id)}">
                動画シアターで大きく観る ↗
              </button>
              <a class="btn btn-ghost btn-xs" href="#videos">全24本の一覧を見る</a>
            </div>
          </div>
        </div>
        `
            : ""
        }

        <div class="reader-grid">
          <div>
            <div class="reader-block">
              <h4>直感と本質</h4>
              <p>${ch.intuition}</p>
            </div>
            <div class="reader-block">
              <h4>中核となる定理・公式</h4>
              ${ch.formulas
                .map(
                  (f) => `
                <div class="formula-box">
                  <div class="formula-label">${escapeHtml(f.label)}</div>
                  <div>${f.tex}</div>
                </div>
              `
                )
                .join("")}
            </div>
          </div>

          <div>
            <div class="reader-block">
              <h4>ステップ解説付き例題</h4>
              <div class="example-box">
                <p style="margin:0 0 8px;font-weight:600;color:var(--text);">問題：${ch.example.problem}</p>
                <ol class="example-steps">
                  ${ch.example.steps.map((s) => `<li>${s}</li>`).join("")}
                </ol>
                <p style="margin:12px 0 0;padding-top:10px;border-top:1px dashed var(--border);font-weight:700;color:var(--primary);">
                  解答：${ch.example.answer}
                </p>
              </div>
            </div>

            <div class="reader-block">
              <h4>物理・工学・科学への応用</h4>
              <ul class="point-list">
                ${ch.applications.map((a) => `<li>${a}</li>`).join("")}
              </ul>
            </div>

            <div class="callout-pitfall">
              <strong>つまずき注意：</strong>${ch.pitfall}
            </div>
          </div>
        </div>

        <div class="reader-footer">
          <div>
            ${
              prevCh
                ? `<button type="button" class="btn btn-ghost btn-sm" id="reader-prev-btn">← 第${prevCh.num}章：${escapeHtml(prevCh.title)}</button>`
                : `<span></span>`
            }
          </div>
          <div>
            ${
              nextCh
                ? `<button type="button" class="btn btn-primary btn-sm" id="reader-next-btn">第${nextCh.num}章へ進む →</button>`
                : `<a class="btn btn-primary btn-sm" href="#quiz-glossary">実戦演習クイズに挑戦 →</a>`
            }
          </div>
        </div>
      `;

      renderMath(reader);

      const toggleBtn = $("#toggle-mastered-btn", reader);
      if (toggleBtn) {
        toggleBtn.addEventListener("click", () => {
          if (mastered.has(ch.id)) mastered.delete(ch.id);
          else mastered.add(ch.id);
          saveMastered();
          updateProgress();
          renderGrid();
          renderReader();
        });
      }

      const jumpLabBtn = $("#jump-to-lab-btn", reader);
      if (jumpLabBtn) {
        jumpLabBtn.addEventListener("click", () => {
          if (selectLabTabGlobal && ch.labTarget) selectLabTabGlobal(ch.labTarget);
          const labsSec = $("#labs");
          if (labsSec) labsSec.scrollIntoView({ behavior: "smooth" });
        });
      }

      const openTheaterBtn = $("#reader-open-theater-btn", reader);
      if (openTheaterBtn) {
        openTheaterBtn.addEventListener("click", () => {
          const vid = openTheaterBtn.getAttribute("data-video-id");
          if (openVideoGlobal && vid) openVideoGlobal(vid, true);
        });
      }

      const prevBtn = $("#reader-prev-btn", reader);
      if (prevBtn && prevCh) {
        prevBtn.addEventListener("click", () => {
          selectedId = prevCh.id;
          renderGrid();
          renderReader();
          reader.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
      }
      const nextBtn = $("#reader-next-btn", reader);
      if (nextBtn && nextCh) {
        nextBtn.addEventListener("click", () => {
          selectedId = nextCh.id;
          renderGrid();
          renderReader();
          reader.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
      }
    }

    stageBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        stageFilter = btn.getAttribute("data-stage-filter");
        stageBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        const visible =
          stageFilter === "all"
            ? DATA.CHAPTERS
            : DATA.CHAPTERS.filter((c) => String(c.stage) === stageFilter);
        if (visible.length > 0 && !visible.some((c) => c.id === selectedId)) {
          selectedId = visible[0].id;
        }
        renderGrid();
        renderReader();
      });
    });

    openChapterGlobal = (id) => {
      stageFilter = "all";
      stageBtns.forEach((b) => b.classList.toggle("is-active", b.getAttribute("data-stage-filter") === "all"));
      selectedId = id;
      renderGrid();
      renderReader();
      const target = $("#chapter-reader");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    updateProgress();
    renderGrid();
    renderReader();
  }

  /* ------------------------------------------------------------------------
     3. Interactive Labs Tab Switcher & Embedded Lab Demo Videos
     ------------------------------------------------------------------------ */
  function initLabTabs() {
    const tabBtns = $$("[data-lab-tab]");
    const panels = $$("[data-lab-panel]");

    function selectLab(labId) {
      tabBtns.forEach((b) => {
        const active = b.getAttribute("data-lab-tab") === labId;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      panels.forEach((p) => {
        const isHidden = p.getAttribute("data-lab-panel") !== labId;
        if (isHidden) {
          $$("video", p).forEach((v) => {
            if (!v.paused) {
              try {
                v.pause();
              } catch (_) {}
            }
          });
        }
        p.hidden = isHidden;
      });
      LABS.setActiveLab(labId);
      window.requestAnimationFrame(redrawAllCanvases);
    }

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => selectLab(btn.getAttribute("data-lab-tab")));
    });

    selectLabTabGlobal = selectLab;
    selectLab("lab-slope");
  }

  function initLabVideos() {
    if (!Array.isArray(DATA.VIDEOS)) return;
    const labVideoMap = {
      "lab-slope": "lab01-convergence-order",
      "lab-osc": "lab02-spring-mass-damper",
      "lab-phase": "lab03-nonlinear-portraits",
      "lab-lorenz": "lab04-lorenz-butterfly",
      "lab-pde": "lab05-pde-fourier-spectrum"
    };

    Object.entries(labVideoMap).forEach(([panelKey, videoId]) => {
      const panel = $(`[data-lab-panel="${panelKey}"]`);
      const video = DATA.VIDEOS.find((v) => v.id === videoId);
      if (!panel || !video) return;
      const strip = document.createElement("div");
      strip.className = "lab-video-strip";
      strip.innerHTML = `
        <div class="video-player-frame">
          <video controls playsinline preload="none" poster="${escapeHtml(video.poster)}">
            <source src="${escapeHtml(video.src)}" type="video/mp4" />
          </video>
        </div>
        <div class="lab-video-meta">
          <span class="chapter-video-eyebrow">LAB VISUAL GUIDE · ${escapeHtml(video.duration)}</span>
          <h4>${escapeHtml(video.title)}</h4>
          <p>${escapeHtml(video.desc)}</p>
          <div class="chapter-video-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-open-theater="${escapeHtml(video.id)}">
              動画シアターで観る ↗
            </button>
          </div>
        </div>
      `;
      panel.appendChild(strip);
      const btn = $("[data-open-theater]", strip);
      if (btn) {
        btn.addEventListener("click", () => {
          if (openVideoGlobal) openVideoGlobal(video.id, true);
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     3b. 24-Video Theater & Category Gallery
     ------------------------------------------------------------------------ */
  function initVideoSection() {
    if (!Array.isArray(DATA.VIDEOS) || DATA.VIDEOS.length === 0) return;

    const player = $("#featured-video-player");
    const badgeEl = $("#theater-video-badge");
    const catEl = $("#theater-video-cat");
    const durEl = $("#theater-video-duration");
    const titleEl = $("#theater-video-title");
    const descEl = $("#theater-video-desc");
    const prevBtn = $("#theater-prev-btn");
    const nextBtn = $("#theater-next-btn");
    const jumpBtn = $("#theater-jump-btn");
    const autoNextCb = $("#theater-autonext");
    const catBtns = $$("[data-video-cat]");
    const countEl = $("#video-gallery-count");
    const grid = $("#video-gallery-grid");
    if (!player || !grid) return;

    let activeCat = "all";
    let currentId = DATA.VIDEOS[0].id;

    function getFilteredList() {
      return activeCat === "all"
        ? DATA.VIDEOS
        : DATA.VIDEOS.filter((v) => v.cat === activeCat);
    }

    function loadVideo(videoId, shouldPlay) {
      const vid = DATA.VIDEOS.find((v) => v.id === videoId) || DATA.VIDEOS[0];
      currentId = vid.id;

      if (badgeEl) badgeEl.textContent = vid.badge;
      if (catEl) catEl.textContent = vid.cat;
      if (durEl) durEl.textContent = vid.duration;
      if (titleEl) titleEl.textContent = vid.title;
      if (descEl) descEl.textContent = vid.desc;

      if (jumpBtn) {
        if (vid.chapterId) {
          jumpBtn.hidden = false;
          jumpBtn.textContent = "対応する章を読む →";
          jumpBtn.onclick = () => {
            if (openChapterGlobal) openChapterGlobal(vid.chapterId);
          };
        } else if (vid.labTarget) {
          jumpBtn.hidden = false;
          jumpBtn.textContent = "対応する実験室を開く →";
          jumpBtn.onclick = () => {
            if (selectLabTabGlobal) selectLabTabGlobal(vid.labTarget);
            const labsSec = $("#labs");
            if (labsSec) labsSec.scrollIntoView({ behavior: "smooth" });
          };
        } else {
          jumpBtn.hidden = true;
          jumpBtn.onclick = null;
        }
      }

      const sourceEl = $("source", player);
      const currentSrc = sourceEl ? sourceEl.getAttribute("src") : "";
      if (currentSrc !== vid.src) {
        player.poster = vid.poster;
        if (sourceEl) sourceEl.setAttribute("src", vid.src);
        else player.src = vid.src;
        player.load();
      }

      if (shouldPlay) {
        pauseOtherVideos(player);
        const p = player.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      }

      renderGallery();
    }

    function stepVideo(delta, shouldPlay) {
      const list = getFilteredList();
      if (list.length === 0) return;
      const idx = list.findIndex((v) => v.id === currentId);
      const nextIdx = idx < 0 ? 0 : (idx + delta + list.length) % list.length;
      loadVideo(list[nextIdx].id, shouldPlay);
    }

    function renderGallery() {
      const list = getFilteredList();
      if (countEl) countEl.textContent = `${list.length} / ${DATA.VIDEOS.length} 本`;

      grid.innerHTML = list
        .map((v) => {
          const isActive = v.id === currentId;
          return `
            <button type="button" class="video-card${isActive ? " is-active" : ""}" data-video-pick="${escapeHtml(v.id)}">
              <div class="video-thumb-wrap">
                <img src="${escapeHtml(v.poster)}" alt="${escapeHtml(v.title)}" loading="lazy" decoding="async" width="800" height="450" />
                <div class="video-thumb-overlay">
                  <span class="video-play-circle" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="7,4 20,12 7,20"></polygon>
                    </svg>
                  </span>
                </div>
                <span class="video-thumb-badge">${escapeHtml(v.badge)}</span>
                <span class="video-thumb-duration">${escapeHtml(v.duration)}</span>
              </div>
              <div class="video-card-body">
                <h3 class="video-card-title">${escapeHtml(v.title)}</h3>
                <p class="video-card-desc">${escapeHtml(v.desc)}</p>
              </div>
            </button>
          `;
        })
        .join("");

      $$("[data-video-pick]", grid).forEach((btn) => {
        btn.addEventListener("click", () => {
          const vidId = btn.getAttribute("data-video-pick");
          loadVideo(vidId, true);
          const theater = $("#video-theater");
          if (theater) theater.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
      });
    }

    catBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCat = btn.getAttribute("data-video-cat");
        catBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        renderGallery();
      });
    });

    if (prevBtn) prevBtn.addEventListener("click", () => stepVideo(-1, true));
    if (nextBtn) nextBtn.addEventListener("click", () => stepVideo(1, true));

    player.addEventListener("ended", () => {
      if (autoNextCb && autoNextCb.checked) {
        stepVideo(1, true);
      }
    });

    openVideoGlobal = (videoId, shouldPlay) => {
      activeCat = "all";
      catBtns.forEach((b) => b.classList.toggle("is-active", b.getAttribute("data-video-cat") === "all"));
      loadVideo(videoId, !!shouldPlay);
      const sec = $("#videos");
      if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    loadVideo(DATA.VIDEOS[0].id, false);
  }

  /* ------------------------------------------------------------------------
     4. Reference Section (ODE Method Map, Laplace Table, Classic Pitfalls)
     ------------------------------------------------------------------------ */
  function initReferenceSection() {
    // 4a. ODE / PDE Diagnostic Method Table
    const methodBody = $("#methods-tbody");
    const methodFilterBtns = $$("[data-method-cat]");
    let methodCat = "all";

    function renderMethods() {
      if (!methodBody) return;
      const rows =
        methodCat === "all" ? DATA.METHODS : DATA.METHODS.filter((m) => m.cat === methodCat);
      methodBody.innerHTML = rows
        .map(
          (m) => `
          <tr>
            <td>
              <div class="ref-type-name">${escapeHtml(m.name)}</div>
              <span class="ref-type-tag">${escapeHtml(m.cat)}</span>
            </td>
            <td>${m.form}</td>
            <td>${m.cue}</td>
            <td>${m.strategy}</td>
            <td>${escapeHtml(m.model)}</td>
          </tr>
        `
        )
        .join("");
      renderMath(methodBody);
    }

    methodFilterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        methodCat = btn.getAttribute("data-method-cat");
        methodFilterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        renderMethods();
      });
    });
    renderMethods();

    // 4b. Laplace Transform Quick Reference Table
    const laplaceGrid = $("#laplace-grid");
    const laplaceFilterBtns = $$("[data-laplace-cat]");
    let laplaceCat = "all";

    function renderLaplace() {
      if (!laplaceGrid) return;
      const items =
        laplaceCat === "all"
          ? DATA.LAPLACE_TABLE
          : DATA.LAPLACE_TABLE.filter((item) => item.cat === laplaceCat);
      laplaceGrid.innerHTML = items
        .map(
          (item) => `
          <div class="laplace-item">
            <div class="laplace-item-top">
              <span class="laplace-item-name">${escapeHtml(item.name)}</span>
              <span class="laplace-item-cat">${escapeHtml(item.cat)}</span>
            </div>
            <div class="laplace-formula">${item.formula}</div>
            <div class="laplace-note">${item.note}</div>
          </div>
        `
        )
        .join("");
      renderMath(laplaceGrid);
    }

    laplaceFilterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        laplaceCat = btn.getAttribute("data-laplace-cat");
        laplaceFilterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        renderLaplace();
      });
    });
    renderLaplace();

    // 4c. Classic Pitfalls (with 2 inline explainer videos)
    const pitVideoGrid = $("#pitfall-videos-grid");
    if (pitVideoGrid && Array.isArray(DATA.VIDEOS)) {
      const pitVideos = DATA.VIDEOS.filter(
        (v) => v.id === "ref01-pitfall-singular-linear" || v.id === "ref02-pitfall-stability-cfl"
      );
      pitVideoGrid.innerHTML = pitVideos
        .map(
          (v) => `
          <div class="pitfall-video-card">
            <div class="video-player-frame">
              <video controls playsinline preload="none" poster="${escapeHtml(v.poster)}">
                <source src="${escapeHtml(v.src)}" type="video/mp4" />
              </video>
            </div>
            <h4>${escapeHtml(v.title)}</h4>
            <p>${escapeHtml(v.desc)}</p>
          </div>
        `
        )
        .join("");
    }

    const pitGrid = $("#pitfalls-grid");
    if (pitGrid) {
      pitGrid.innerHTML = DATA.PITFALLS.map(
        (p) => `
        <article class="pitfall-card">
          <span class="pitfall-myth">${escapeHtml(p.myth)}</span>
          <h3>${escapeHtml(p.title)}</h3>
          <p>${p.desc}</p>
          <div class="pitfall-counterexample">${p.counter}</div>
        </article>
      `
      ).join("");
      renderMath(pitGrid);
    }
  }

  /* ------------------------------------------------------------------------
     5. Practice Quiz (20 Questions) & Searchable Glossary (48 Terms)
     ------------------------------------------------------------------------ */
  function initQuizAndGlossary() {
    const qgTabs = $$("[data-qg-tab]");
    const quizPane = $("#pane-quiz");
    const glossaryPane = $("#pane-glossary");

    function switchQG(tab) {
      qgTabs.forEach((b) => b.classList.toggle("is-active", b.getAttribute("data-qg-tab") === tab));
      if (quizPane) quizPane.hidden = tab !== "quiz";
      if (glossaryPane) glossaryPane.hidden = tab !== "glossary";
    }
    qgTabs.forEach((btn) => {
      btn.addEventListener("click", () => switchQG(btn.getAttribute("data-qg-tab")));
    });

    // --- Quiz Logic ---
    const quizStage = $("#quiz-stage");
    const quizCatBtns = $$("[data-quiz-cat]");
    const quizProgFill = $("#quiz-progress-fill");
    const quizCounter = $("#quiz-counter-label");

    let activeQuizCat = "すべて";
    let pool = [...DATA.QUIZ];
    let idx = 0;
    let score = 0;
    let wrongIds = [];
    let answered = false;

    function startQuiz(customPool) {
      pool =
        customPool ||
        (activeQuizCat === "すべて"
          ? [...DATA.QUIZ]
          : DATA.QUIZ.filter((q) => q.cat === activeQuizCat));
      idx = 0;
      score = 0;
      wrongIds = [];
      answered = false;
      renderQuizQuestion();
    }

    function renderQuizQuestion() {
      if (!quizStage) return;
      if (idx >= pool.length) {
        if (quizProgFill) quizProgFill.style.width = "100%";
        if (quizCounter) quizCounter.textContent = `完了 (${pool.length} / ${pool.length})`;
        const pct = Math.round((score / Math.max(1, pool.length)) * 100);
        const rank =
          pct >= 90
            ? "微分方程式マスター級（院試・研究レベル）"
            : pct >= 70
              ? "解析力充実（応用・制御も自在）"
              : pct >= 50
                ? "基礎定着中（ラボで視覚復習すると一気に伸びます）"
                : "まずは第1章＆動く実験室で直感を掴みましょう";

        quizStage.innerHTML = `
          <div style="text-align:center;padding:18px 0;">
            <p class="section-eyebrow" style="margin-bottom:6px;">QUIZ RESULT</p>
            <h3 style="margin:0 0 8px;font-family:var(--font-display);font-size:1.55rem;">
              ${score} / ${pool.length} 問正解（正答率 ${pct}%）
            </h3>
            <p style="margin:0 0 22px;color:var(--text-secondary);">判定：<strong>${rank}</strong></p>
            <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
              <button type="button" class="btn btn-primary btn-sm" id="quiz-retry-btn">もう一度挑戦する</button>
              ${
                wrongIds.length > 0
                  ? `<button type="button" class="btn btn-secondary btn-sm" id="quiz-review-wrong-btn">間違えた ${wrongIds.length} 問だけ復習</button>`
                  : ""
              }
            </div>
          </div>
        `;
        const retryBtn = $("#quiz-retry-btn", quizStage);
        if (retryBtn) retryBtn.addEventListener("click", () => startQuiz());
        const wrongBtn = $("#quiz-review-wrong-btn", quizStage);
        if (wrongBtn) {
          wrongBtn.addEventListener("click", () => {
            startQuiz(DATA.QUIZ.filter((q) => wrongIds.includes(q.id)));
          });
        }
        return;
      }

      const q = pool[idx];
      answered = false;
      if (quizProgFill) quizProgFill.style.width = `${(idx / pool.length) * 100}%`;
      if (quizCounter) quizCounter.textContent = `第 ${idx + 1} 問 / 全 ${pool.length} 問（現在 ${score} 正解）`;

      const keys = ["A", "B", "C", "D"];
      quizStage.innerHTML = `
        <div class="quiz-meta">
          <span class="quiz-badge">${escapeHtml(q.cat)}</span>
          <span class="quiz-badge">難易度：${escapeHtml(q.difficulty)}</span>
        </div>
        <h3 class="quiz-question">${q.question}</h3>
        <div class="quiz-options">
          ${q.options
            .map(
              (opt, i) => `
            <button type="button" class="quiz-option" data-opt="${i}">
              <span class="quiz-opt-key">${keys[i]}</span>
              <span>${opt}</span>
            </button>
          `
            )
            .join("")}
        </div>
        <div class="quiz-explanation" id="quiz-exp" hidden></div>
        <div class="quiz-nav-row">
          <button type="button" class="btn btn-ghost btn-sm" id="quiz-restart-btn">最初からやり直す</button>
          <button type="button" class="btn btn-primary btn-sm" id="quiz-next-btn" hidden>
            ${idx === pool.length - 1 ? "結果を見る →" : "次の問題へ →"}
          </button>
        </div>
      `;

      renderMath(quizStage);

      const optBtns = $$("[data-opt]", quizStage);
      const expBox = $("#quiz-exp", quizStage);
      const nextBtn = $("#quiz-next-btn", quizStage);
      const restartBtn = $("#quiz-restart-btn", quizStage);

      optBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          if (answered) return;
          answered = true;
          const chosen = parseInt(btn.getAttribute("data-opt"), 10);
          const correct = chosen === q.answer;
          if (correct) score++;
          else wrongIds.push(q.id);

          optBtns.forEach((b, i) => {
            b.disabled = true;
            if (i === q.answer) b.classList.add("is-correct");
            else if (i === chosen && !correct) b.classList.add("is-wrong");
          });

          if (expBox) {
            expBox.hidden = false;
            expBox.innerHTML = `<strong>${correct ? "正解！" : "不正解"}</strong> — ${q.explanation}`;
            renderMath(expBox);
          }
          if (nextBtn) nextBtn.hidden = false;
          if (quizCounter) quizCounter.textContent = `第 ${idx + 1} 問 / 全 ${pool.length} 問（現在 ${score} 正解）`;
        });
      });

      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          idx++;
          renderQuizQuestion();
        });
      }
      if (restartBtn) {
        restartBtn.addEventListener("click", () => startQuiz());
      }
    }

    quizCatBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeQuizCat = btn.getAttribute("data-quiz-cat");
        quizCatBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        startQuiz();
      });
    });

    startQuiz();

    // --- Glossary Logic ---
    const gSearch = $("#glossary-search");
    const gGrid = $("#glossary-grid");
    const gCount = $("#glossary-count");
    const gCatBtns = $$("[data-glossary-cat]");
    let gCat = "all";

    function renderGlossary() {
      if (!gGrid) return;
      const q = (gSearch ? gSearch.value : "").trim().toLowerCase();
      const filtered = DATA.GLOSSARY.filter((item) => {
        const matchCat = gCat === "all" || item.cat === gCat;
        const matchQ =
          !q ||
          item.term.toLowerCase().includes(q) ||
          item.en.toLowerCase().includes(q) ||
          item.def.toLowerCase().includes(q);
        return matchCat && matchQ;
      });

      if (gCount) gCount.textContent = `${filtered.length} / ${DATA.GLOSSARY.length} 語`;

      gGrid.innerHTML =
        filtered.length > 0
          ? filtered
              .map(
                (item) => `
              <article class="glossary-card">
                <div class="glossary-card-head">
                  <div>
                    <h3 class="glossary-term">${escapeHtml(item.term)}</h3>
                    <div class="glossary-en">${escapeHtml(item.en)}</div>
                  </div>
                  <span class="glossary-cat">${escapeHtml(item.cat)}</span>
                </div>
                <p class="glossary-def">${item.def}</p>
                <div class="glossary-formula">${item.formula}</div>
              </article>
            `
              )
              .join("")
          : `<div class="search-empty" style="grid-column:1/-1;">該当する用語が見つかりませんでした。別のキーワードをお試しください。</div>`;

      renderMath(gGrid);
    }

    if (gSearch) gSearch.addEventListener("input", renderGlossary);
    gCatBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        gCat = btn.getAttribute("data-glossary-cat");
        gCatBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        renderGlossary();
      });
    });
    renderGlossary();

    return {
      openGlossaryWithQuery: (term) => {
        switchQG("glossary");
        gCat = "all";
        gCatBtns.forEach((b) => b.classList.toggle("is-active", b.getAttribute("data-glossary-cat") === "all"));
        if (gSearch) gSearch.value = term;
        renderGlossary();
        const sec = $("#quiz-glossary");
        if (sec) sec.scrollIntoView({ behavior: "smooth" });
      }
    };
  }

  /* ------------------------------------------------------------------------
     6. Site-Wide Quick Search Modal ("/" or Ctrl+K)
     ------------------------------------------------------------------------ */
  function initSearchModal(qgApi) {
    const backdrop = $("#search-modal-backdrop");
    const openBtn = $("#open-search-btn");
    const closeBtn = $("#close-search-btn");
    const input = $("#search-modal-input");
    const resultsEl = $("#search-modal-results");
    if (!backdrop || !input || !resultsEl) return;

    const index = [];
    DATA.CHAPTERS.forEach((ch) => {
      index.push({
        kind: `CH.${ch.num}`,
        title: ch.title,
        snippet: ch.summary,
        haystack: `${ch.title} ${ch.en} ${ch.summary} ${ch.intuition}`.toLowerCase(),
        action: () => {
          if (openChapterGlobal) openChapterGlobal(ch.id);
        }
      });
    });
    if (Array.isArray(DATA.VIDEOS)) {
      DATA.VIDEOS.forEach((v) => {
        index.push({
          kind: `動画 · ${v.badge}`,
          title: v.title,
          snippet: v.desc,
          haystack: `動画 video ${v.badge} ${v.cat} ${v.title} ${v.desc}`.toLowerCase(),
          action: () => {
            if (openVideoGlobal) openVideoGlobal(v.id, true);
          }
        });
      });
    }
    DATA.METHODS.forEach((m) => {
      index.push({
        kind: "解法",
        title: m.name,
        snippet: `${m.model}`,
        haystack: `${m.name} ${m.cat} ${m.cue} ${m.strategy} ${m.model}`.toLowerCase(),
        action: () => {
          const ref = $("#reference");
          if (ref) ref.scrollIntoView({ behavior: "smooth" });
        }
      });
    });
    DATA.GLOSSARY.forEach((g) => {
      index.push({
        kind: "用語",
        title: `${g.term} (${g.en})`,
        snippet: g.def.replace(/\$[^$]*\$/g, ""),
        haystack: `${g.term} ${g.en} ${g.cat} ${g.def}`.toLowerCase(),
        action: () => {
          if (qgApi) qgApi.openGlossaryWithQuery(g.term);
        }
      });
    });

    function renderResults(raw) {
      const q = (raw || "").trim().toLowerCase();
      const hits = q ? index.filter((item) => item.haystack.includes(q)).slice(0, 14) : index.slice(0, 8);
      if (hits.length === 0) {
        resultsEl.innerHTML = `<div class="search-empty">「${escapeHtml(raw)}」に一致する項目はありませんでした。</div>`;
        return;
      }
      resultsEl.innerHTML = hits
        .map(
          (item, i) => `
        <button type="button" class="search-result-item" data-sr-idx="${i}">
          <div>
            <div class="search-result-title">${escapeHtml(item.title)}</div>
            <div class="search-result-snippet">${escapeHtml(item.snippet.slice(0, 92))}</div>
          </div>
          <span class="search-result-kind">${escapeHtml(item.kind)}</span>
        </button>
      `
        )
        .join("");

      $$("[data-sr-idx]", resultsEl).forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = hits[parseInt(btn.getAttribute("data-sr-idx"), 10)];
          closeModal();
          if (item && item.action) item.action();
        });
      });
    }

    function openModal() {
      backdrop.hidden = false;
      input.value = "";
      renderResults("");
      window.setTimeout(() => input.focus(), 10);
    }

    function closeModal() {
      backdrop.hidden = true;
    }

    if (openBtn) openBtn.addEventListener("click", openModal);
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
    input.addEventListener("input", () => renderResults(input.value));

    document.addEventListener("keydown", (e) => {
      const inField = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement && document.activeElement.tagName) || "");
      if (((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !inField)) && backdrop.hidden) {
        e.preventDefault();
        openModal();
      } else if (e.key === "Escape" && !backdrop.hidden) {
        closeModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. Global Visitor Counter (Abacus API + Daily Dedup + Personal Counter)
     ------------------------------------------------------------------------ */
  function initVisitorCounter() {
    const headerCountEl = $("#header-visitor-count");
    const footerCountEl = $("#footer-visitor-count");
    const personalEl = $("#personal-visit-count");
    const statusDot = $("#vc-status-dot");
    const statusNote = $("#vc-status-note");

    // 1) Personal browser visit count (increment once per session)
    let personalVisits = 1;
    try {
      const prev = parseInt(window.localStorage.getItem(PERSONAL_VISIT_STORAGE) || "0", 10);
      const validPrev = Number.isFinite(prev) && prev >= 0 ? prev : 0;
      const alreadyInSession = window.sessionStorage.getItem(SESSION_VISIT_FLAG) === "1";
      personalVisits = alreadyInSession ? Math.max(1, validPrev) : validPrev + 1;
      if (!alreadyInSession) {
        window.localStorage.setItem(PERSONAL_VISIT_STORAGE, String(personalVisits));
        window.sessionStorage.setItem(SESSION_VISIT_FLAG, "1");
      }
    } catch (_) {
      personalVisits = 1;
    }
    if (personalEl) personalEl.textContent = personalVisits.toLocaleString("ja-JP");

    function renderGlobalCount(num, isLive, noteText) {
      const formatted = Math.max(1, Math.floor(num)).toLocaleString("ja-JP");
      if (headerCountEl) headerCountEl.textContent = formatted;
      if (footerCountEl) footerCountEl.textContent = formatted;
      if (statusDot) statusDot.classList.toggle("is-fallback", !isLive);
      if (statusNote) statusNote.textContent = noteText;
    }

    // 2) Global counter via Abacus API (once per browser per day on public domain)
    const now = new Date();
    const today = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    let lastDay = null;
    let cachedCount = null;
    try {
      lastDay = window.localStorage.getItem(VISITOR_DAY_STORAGE);
      const rawCache = parseInt(window.localStorage.getItem(VISITOR_LAST_COUNT_STORAGE) || "", 10);
      if (Number.isFinite(rawCache) && rawCache > 0) cachedCount = rawCache;
    } catch (_) {
      lastDay = null;
    }

    const isLocalHost =
      !/^https?:$/.test(window.location.protocol) ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    const alreadyCountedToday = lastDay === today;

    function applyFallback() {
      const fallbackVal = cachedCount ? Math.max(cachedCount, personalVisits) : personalVisits;
      renderGlobalCount(
        fallbackVal,
        false,
        isLocalHost ? "ローカル環境（公開後に全体集計）" : "オフライン記録（ローカル表示）"
      );
    }

    if (typeof window.fetch !== "function" || !/^https?:$/.test(window.location.protocol)) {
      applyFallback();
      return;
    }

    function callAbacus(mode) {
      const url = `${VISITOR_API_BASE}/${mode}/${VISITOR_NAMESPACE}/${VISITOR_KEY}`;
      const controller = typeof AbortController === "function" ? new AbortController() : null;
      const timer = controller ? window.setTimeout(() => controller.abort(), 7000) : 0;

      return window
        .fetch(url, {
          cache: "no-store",
          credentials: "omit",
          signal: controller ? controller.signal : undefined
        })
        .then((res) => {
          if (res.status === 404 && mode === "get" && !isLocalHost) {
            return callAbacus("hit");
          }
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((payload) => {
          if (!payload || typeof payload !== "object") return;
          const n = Number(payload.value);
          if (!Number.isFinite(n) || n < 0) {
            applyFallback();
            return;
          }
          const displayNum = Math.max(1, Math.floor(n));
          renderGlobalCount(
            displayNum,
            true,
            isLocalHost ? "全体集計（ローカル閲覧は非加算）" : "全訪問者リアルタイム集計"
          );
          try {
            window.localStorage.setItem(VISITOR_LAST_COUNT_STORAGE, String(displayNum));
            if (mode === "hit" && !alreadyCountedToday) {
              window.localStorage.setItem(VISITOR_DAY_STORAGE, today);
            }
          } catch (_) {}
        })
        .catch(() => {
          applyFallback();
        })
        .finally(() => {
          if (timer) window.clearTimeout(timer);
        });
    }

    const initialMode = isLocalHost || alreadyCountedToday ? "get" : "hit";
    callAbacus(initialMode);
  }

  /* ------------------------------------------------------------------------
     Bootstrap on DOMContentLoaded
     ------------------------------------------------------------------------ */
  function boot() {
    initThemeAndNav();
    initCurriculum();
    initLabTabs();
    initLabVideos();
    initVideoSection();
    initReferenceSection();
    const qgApi = initQuizAndGlossary();
    initSearchModal(qgApi);
    initVisitorCounter();

    document.addEventListener(
      "play",
      (e) => {
        if (e.target && e.target.tagName === "VIDEO") {
          pauseOtherVideos(e.target);
        }
      },
      true
    );

    // Initialize interactive laboratories
    LABS.initHeroStage(registerRedraw);
    LABS.initLabSlope(registerRedraw);
    LABS.initLabOscillator(registerRedraw);
    LABS.initLabPhase(registerRedraw);
    LABS.initLabLorenz(registerRedraw);
    LABS.initLabPDE(registerRedraw);

    renderMath(document.body);
    window.addEventListener("load", () => {
      renderMath(document.body);
      redrawAllCanvases();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
