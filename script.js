(() => {
  "use strict";

  /* =========================================================
     VERIFIED DIWALI (DEEPAVALI) DATES (2026–2031)
     Main festival day (Lakshmi Puja / Kartika Amavasya).
     Edit or add future years in YYYY-MM-DD format.
     ========================================================= */
  const DATES = {
    2026: "2026-11-08",
    2027: "2027-10-29",
    2028: "2028-10-17",
    2029: "2029-11-05",
    2030: "2030-10-26",
    2031: "2031-11-14"
  };

  const FUN_FACTS = [
    "The word 'Deepavali' comes from Sanskrit meaning 'row of lighted lamps', celebrating light over darkness.",
    "Intricate rangoli patterns crafted with colored sand and petals welcome prosperity at home doorways.",
    "Diwali is celebrated across India, Sri Lanka, Nepal, Singapore, Malaysia, and communities worldwide.",
    "Traditional clay diyas filled with oil and cotton wicks symbolize warmth, wisdom, and inner clarity.",
    "Diwali spans five festive days, from Dhanteras and Choti Diwali to Lakshmi Puja and Bhai Dooj.",
    "Over a billion people join in sharing sweets like gulab jamun, laddoo, and kaju katli every Diwali.",
    "Tap anywhere across the magenta night to burst vibrant saffron, gold, and pink Diwali fireworks."
  ];

  const canvas = document.getElementById("bg-canvas");
  const ctx = canvas.getContext("2d");
  const targetDateLabel = document.getElementById("target-date-label");
  const milestoneBadge = document.getElementById("milestone-badge");
  const finalPulseEl = document.getElementById("final-pulse");
  const progressFill = document.getElementById("progress-fill");
  const progressPercent = document.getElementById("progress-percent");
  const progressLabel = document.getElementById("progress-label");
  const factEl = document.getElementById("fact-text");
  const celebrationEl = document.getElementById("celebration");
  const stageEl = document.getElementById("stage");
  const soundBtn = document.getElementById("sound-btn");
  const shareBtn = document.getElementById("share-btn");
  const fullscreenBtn = document.getElementById("fullscreen-btn");
  const toastEl = document.getElementById("toast");

  const digitContainers = {
    days: document.getElementById("days-digits"),
    hours: document.getElementById("hours-digits"),
    minutes: document.getElementById("minutes-digits"),
    seconds: document.getElementById("seconds-digits")
  };

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const params = new URLSearchParams(window.location.search);
  const testSeconds = parseInt(params.get("test"), 10);
  const isTestMode = Number.isFinite(testSeconds) && testSeconds > 0;
  const testTargetMs = isTestMode ? Date.now() + testSeconds * 1000 : null;
  const testStartMs = isTestMode ? Date.now() : null;
  let celebrationTriggered = false;

  function parseLocalDate(str) {
    const [y, m, d] = str.split("-").map(Number);
    return new Date(y, m - 1, d, 0, 0, 0, 0);
  }
  function formatFriendlyDate(date) {
    return date.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
  }

  function getTargetInfo(now) {
    if (isTestMode) {
      return {
        isCelebration: testTargetMs - now.getTime() <= 0,
        target: new Date(testTargetMs),
        prev: new Date(testStartMs),
        year: now.getFullYear()
      };
    }
    const entries = Object.keys(DATES).map(Number).sort((a, b) => a - b).map((y) => ({ year: y, date: parseLocalDate(DATES[y]) }));
    for (let i = 0; i < entries.length; i++) {
      const start = entries[i].date;
      const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
      const prev = i > 0 ? entries[i - 1].date : new Date(start.getFullYear() - 1, 9, 20);
      if (now >= start && now < end) return { isCelebration: true, target: start, prev, year: entries[i].year };
      if (now < start) return { isCelebration: false, target: start, prev, year: entries[i].year };
    }
    const last = entries[entries.length - 1].date;
    const next = new Date(last.getTime() + 354 * 86400000);
    return { isCelebration: false, target: next, prev: last, year: next.getFullYear() };
  }

  const prevStrings = { days: "", hours: "", minutes: "", seconds: "" };
  function renderDigits(unit, valueStr) {
    const container = digitContainers[unit];
    const prev = prevStrings[unit];
    if (prev === valueStr) return;

    if (container.children.length !== valueStr.length) {
      container.innerHTML = "";
      for (let i = 0; i < valueStr.length; i++) {
        const slot = document.createElement("span");
        slot.className = "digit-slot";
        const ch = document.createElement("span");
        ch.className = "digit-char active";
        ch.textContent = valueStr[i];
        slot.appendChild(ch);
        container.appendChild(slot);
      }
      prevStrings[unit] = valueStr;
      return;
    }

    for (let i = 0; i < valueStr.length; i++) {
      if (prev[i] === valueStr[i]) continue;
      const slot = container.children[i];
      if (prefersReducedMotion) { slot.firstChild.textContent = valueStr[i]; continue; }
      slot.querySelectorAll(".digit-char").forEach((el) => {
        el.classList.remove("active", "enter");
        el.classList.add("exit");
        setTimeout(() => el.remove(), 360);
      });
      const nextEl = document.createElement("span");
      nextEl.className = "digit-char enter";
      nextEl.textContent = valueStr[i];
      slot.appendChild(nextEl);
      void nextEl.offsetHeight;
      nextEl.classList.remove("enter");
      nextEl.classList.add("active");
    }
    prevStrings[unit] = valueStr;
  }

  /* Web Audio: Festive Sitar-like Pentatonic Chime */
  let audioCtx = null;
  let soundEnabled = false;
  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  }

  function playFestiveNote(freq, delay = 0, vol = 0.055) {
    if (!soundEnabled || !audioCtx) return;
    const t = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.75);
  }

  function playDiwaliSpark() {
    const scale = [523.25, 587.33, 659.25, 783.99, 987.77, 1046.5];
    const f = scale[Math.floor(Math.random() * scale.length)];
    playFestiveNote(f, 0, 0.05);
    playFestiveNote(f * 1.5, 0.06, 0.032);
  }

  /* Fireworks & Sparkler Embers Canvas */
  let w = 0, h = 0, dpr = 1;
  const mouse = { x: -9999, y: -9999, active: false };
  const embers = [];
  const sparks = [];
  const palette = ["#ffd452", "#ff7b00", "#ff3b9a", "#fff7d6", "#ffad33"];

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initEmbers() {
    embers.length = 0;
    const count = prefersReducedMotion ? 20 : 68;
    for (let i = 0; i < count; i++) {
      embers.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.2 + Math.random() * 2.6,
        vy: 0.35 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  function launchFirework(x, y, count = 42) {
    const main = palette[Math.floor(Math.random() * palette.length)];
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const spd = 1.8 + Math.random() * 5.4;
      sparks.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 1,
        decay: 0.014 + Math.random() * 0.014,
        size: 1.8 + Math.random() * 2.6,
        color: i % 3 === 0 ? "#ffffff" : main
      });
    }
  }

  let frame = 0;
  function animate() {
    frame++;
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < embers.length; i++) {
      const e = embers[i];
      if (!prefersReducedMotion) {
        e.y -= e.vy;
        e.x += Math.sin(frame * 0.02 + e.phase) * 0.55;
        if (mouse.active) {
          const dx = e.x - mouse.x;
          const dy = e.y - mouse.y;
          const d = Math.hypot(dx, dy);
          if (d < 130 && d > 1) {
            e.x += (dx / d) * (1 - d / 130) * 2.4;
            e.y += (dy / d) * (1 - d / 130) * 2.4;
          }
        }
        if (e.y < -12) { e.y = h + 12; e.x = Math.random() * w; }
      }
      ctx.globalAlpha = 0.5 + Math.sin(frame * 0.06 + e.phase) * 0.35;
      ctx.fillStyle = e.color;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.055;
      s.vx *= 0.975;
      s.life -= s.decay;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = s.life;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.size;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 1.8, s.y - s.vy * 1.8);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    if (!prefersReducedMotion) {
      const rate = celebrationTriggered ? 28 : 115;
      if (frame % rate === 0) {
        launchFirework(w * (0.16 + Math.random() * 0.68), h * (0.14 + Math.random() * 0.38), celebrationTriggered ? 52 : 32);
      }
    }
    requestAnimationFrame(animate);
  }

  let factIdx = 0;
  factEl.textContent = FUN_FACTS[0];
  setInterval(() => {
    factIdx = (factIdx + 1) % FUN_FACTS.length;
    factEl.classList.add("fading");
    setTimeout(() => {
      factEl.textContent = FUN_FACTS[factIdx];
      factEl.classList.remove("fading");
    }, prefersReducedMotion ? 0 : 300);
  }, 6000);

  let lastFinalSec = null;
  function tick() {
    const now = new Date();
    const info = getTargetInfo(now);

    if (info.isCelebration) {
      if (!celebrationTriggered) {
        celebrationTriggered = true;
        document.body.classList.remove("final-ten");
        celebrationEl.hidden = false;
        stageEl.style.opacity = "0.14";
        progressFill.style.width = "100%";
        progressPercent.textContent = "100%";
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => playFestiveNote(f, i * 0.12, 0.07));
        if (!prefersReducedMotion) {
          launchFirework(w * 0.3, h * 0.32, 56);
          launchFirework(w * 0.7, h * 0.32, 56);
        }
      }
      return;
    }

    if (celebrationTriggered) {
      celebrationTriggered = false;
      celebrationEl.hidden = true;
      stageEl.style.opacity = "1";
    }

    targetDateLabel.textContent = isTestMode
      ? `Test Mode (${testSeconds}s Preview)`
      : formatFriendlyDate(info.target);

    const diffMs = Math.max(0, info.target.getTime() - now.getTime());
    const totalSec = Math.ceil(diffMs / 1000);
    const days = Math.floor(diffMs / 86400000);
    const hours = Math.floor((diffMs / 3600000) % 24);
    const minutes = Math.floor((diffMs / 60000) % 60);
    const seconds = Math.floor((diffMs / 1000) % 60);

    const p2 = (n) => String(n).padStart(2, "0");
    renderDigits("days", days >= 100 ? String(days) : p2(days));
    renderDigits("hours", p2(hours));
    renderDigits("minutes", p2(minutes));
    renderDigits("seconds", p2(seconds));

    const span = Math.max(1, info.target.getTime() - info.prev.getTime());
    const pct = Math.min(100, Math.max(0, ((now.getTime() - info.prev.getTime()) / span) * 100));
    progressFill.style.width = `${pct.toFixed(2)}%`;
    progressPercent.textContent = `${pct.toFixed(1)}%`;
    progressLabel.textContent = isTestMode ? "Festival preview" : `Lighting the way to Diwali ${info.year}`;

    if (totalSec <= 10 && totalSec > 0) {
      milestoneBadge.textContent = "Final 10 Seconds — Light the Diyas!";
      milestoneBadge.hidden = false;
      document.body.classList.add("final-ten");
      if (lastFinalSec !== totalSec) {
        lastFinalSec = totalSec;
        finalPulseEl.textContent = String(totalSec);
        finalPulseEl.classList.remove("pop");
        void finalPulseEl.offsetWidth;
        finalPulseEl.classList.add("pop");
        playFestiveNote(523.25 + (10 - totalSec) * 38, 0, 0.06);
      }
    } else {
      document.body.classList.remove("final-ten");
      lastFinalSec = null;
      if ([100, 50, 10, 1].includes(days)) {
        milestoneBadge.textContent = days === 1 ? "Diwali Is Tomorrow!" : `${days} Days Until Diwali`;
        milestoneBadge.hidden = false;
      } else {
        milestoneBadge.hidden = true;
      }
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  soundBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    soundEnabled = !soundEnabled;
    soundBtn.setAttribute("aria-pressed", String(soundEnabled));
    soundBtn.title = soundEnabled ? "Sound: On" : "Sound: Off";
    if (soundEnabled) { ensureAudio(); playDiwaliSpark(); showToast("Festive chimes enabled"); }
    else showToast("Sound muted");
  });

  shareBtn.addEventListener("click", async (e) => {
    e.stopPropagation();
    try { await navigator.clipboard.writeText(window.location.href); showToast("Diwali link copied!"); }
    catch { showToast("Copy URL from address bar"); }
  });

  fullscreenBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  });
  document.addEventListener("fullscreenchange", () => document.body.classList.toggle("is-fullscreen", Boolean(document.fullscreenElement)));

  window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; });
  window.addEventListener("pointerleave", () => { mouse.active = false; });
  window.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".controls")) return;
    launchFirework(e.clientX, e.clientY, 44);
    if (soundEnabled) { ensureAudio(); playDiwaliSpark(); }
  });
  window.addEventListener("resize", () => { resize(); initEmbers(); });

  resize();
  initEmbers();
  animate();
  tick();
  setInterval(tick, 200);
})();
