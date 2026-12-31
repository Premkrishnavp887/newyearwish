(() => {
  "use strict";

  const DEFAULT_DATA = {
    to: "Dumb!!",
    from: "Prem",
    note:
      "Appo valare nanni undddee, hope you had fun in 2026 and be strong as hell. 2027 inte plans oke athupole thanne nadakatei,\n" +
      "pinne enthenkilum undekil parayaaa!\n" +
      "Never QUIT GYM !! okayy 😁\n" +
      "I should have prepped a good letter, but raw feels good in here!\n" +
      "athukond agane potttee",
    ps: "P.S. I sent three more wishes up with it, just for you.",
    wishes: [
      "Blessed with peace and love",
      "Success in all you do",
      "Joy in every little thing you do",
    ],
    promises: [
      "i will be here!",
      "I will be here ,hihihi, 😁😁😁",
      "Better give me some appointments as well dude, I kinda miss you!",
    ],
    photos: [
      "assets/memory1.jpg",
      "assets/memory2.jpg",
      "assets/memory3.jpg",
    ],
  };

  function loadCardData() {
    let data = structuredClone(DEFAULT_DATA);
    try {
      const saved = localStorage.getItem("ny2027_card_data");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.to === "Narayani" || parsed.to === "Navya") {
          parsed.to = DEFAULT_DATA.to;
        }
        if (
          typeof parsed.note === "string" &&
          (parsed.note.includes("thank you for making 2026 so happy") ||
            parsed.note.includes("be strong ass hell"))
        ) {
          parsed.note = DEFAULT_DATA.note;
        }
        if (
          Array.isArray(parsed.promises) &&
          (parsed.promises[0] === "Choosing you, every day" ||
            parsed.promises[1] === "Holding your hand, always")
        ) {
          parsed.promises = DEFAULT_DATA.promises;
        }
        data = { ...data, ...parsed };
      }
    } catch (_) {
      // Ignore storage errors
    }

    const params = new URLSearchParams(window.location.search);
    const paramTo = params.get("to");
    const paramFrom = params.get("from");
    if (paramTo && paramTo.trim()) {
      data.to = paramTo.trim();
      data.note = data.note.replace(/^Navya,/i, `${data.to},`);
    }
    if (paramFrom && paramFrom.trim()) {
      data.from = paramFrom.trim();
    }
    return data;
  }

  let cardData = loadCardData();

  /* ==================== WEB AUDIO ENGINE ==================== */
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = false;
      this.userMuted = false;
      this.loopTimer = null;
      this.chordIndex = 0;
      this.masterGain = null;
    }

    init() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.22;
      this.masterGain.connect(this.ctx.destination);
    }

    start() {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      if (this.enabled) return;
      this.enabled = true;
      this.userMuted = false;
      this.updateBtn();
      this.playAmbientStep();
      this.loopTimer = window.setInterval(() => this.playAmbientStep(), 2400);
    }

    stop() {
      this.enabled = false;
      this.userMuted = true;
      if (this.loopTimer) {
        clearInterval(this.loopTimer);
        this.loopTimer = null;
      }
      this.updateBtn();
    }

    toggle() {
      if (this.enabled) {
        this.stop();
      } else {
        this.start();
      }
    }

    ensureAutoStart() {
      if (!this.enabled && !this.userMuted) {
        this.start();
      }
    }

    updateBtn() {
      const btn = document.getElementById("audio-btn");
      if (!btn) return;
      btn.classList.toggle("playing", this.enabled);
      btn.setAttribute("aria-pressed", String(this.enabled));
    }

    playAmbientStep() {
      if (!this.enabled || !this.ctx) return;
      const chords = [
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0],  // Am7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [196.0, 246.94, 293.66, 392.0],  // G6
      ];
      const chord = chords[this.chordIndex % chords.length];
      this.chordIndex += 1;

      const now = this.ctx.currentTime;
      chord.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = idx === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);

        gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.055, now + idx * 0.14 + 0.45);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 2.5);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 2.6);
      });
    }

    playChime(freq = 659.25) {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 0.12);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.6);
    }

    playFireworkPop() {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      // Soft sparkle chime + muffled pop
      [880, 1174.66, 1567.98].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + i * 0.04);
        gain.gain.setValueAtTime(0.06, now + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.04 + 0.45);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 0.5);
      });
    }

    playClink() {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      [1860, 2480].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + i * 0.015);
        gain.gain.setValueAtTime(0.11, now + i * 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + i * 0.015);
        osc.stop(now + 0.9);
      });
    }
  }

  const sound = new SoundEngine();

  /* ==================== COSMIC CANVAS ENGINE ==================== */
  class SkyEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.stars = [];
      this.lanterns = [];
      this.sparks = [];
      this.confetti = [];
      this.lanternTargetCount = 22;
      this.rainingConfetti = false;

      this.resize();
      this.seedStars();
      this.seedLanterns(22);

      window.addEventListener("resize", () => this.resize());
      requestAnimationFrame((t) => this.tick(t));
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    seedStars() {
      this.stars = [];
      const count = 190;
      for (let i = 0; i < count; i++) {
        this.stars.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: Math.random() * 1.7 + 0.4,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.018 + 0.008,
          driftY: -(Math.random() * 0.14 + 0.03),
          gold: Math.random() > 0.58,
        });
      }
    }

    createLantern(startFromBottom = false) {
      const scale = Math.random() * 0.65 + 0.42;
      return {
        x: Math.random() * this.width,
        y: startFromBottom ? this.height + Math.random() * 180 : Math.random() * this.height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -(Math.random() * 0.55 + 0.38) * (0.7 + scale * 0.4),
        scale,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: Math.random() * 0.015 + 0.008,
        alpha: Math.random() * 0.32 + 0.45,
      };
    }

    seedLanterns(count) {
      this.lanterns = [];
      for (let i = 0; i < count; i++) {
        this.lanterns.push(this.createLantern(false));
      }
    }

    setLanternDensity(count) {
      this.lanternTargetCount = count;
    }

    launchFirework(x, y, palette = ["#ffd66b", "#ff9e3b", "#fff5cc"], shape = "circle") {
      sound.playFireworkPop();
      const count = shape === "heart" ? 78 : 68;
      for (let i = 0; i < count; i++) {
        let vx, vy;
        if (shape === "heart") {
          const t = (i / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const speed = 0.24 + Math.random() * 0.04;
          vx = hx * speed;
          vy = hy * speed;
        } else {
          const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
          const speed = (shape === "ring" ? 3.8 : Math.random() * 4.2 + 1.4);
          vx = Math.cos(angle) * speed;
          vy = Math.sin(angle) * speed;
        }
        this.sparks.push({
          x,
          y,
          prevX: x,
          prevY: y,
          vx,
          vy,
          life: 1,
          decay: Math.random() * 0.012 + 0.013,
          color: palette[i % palette.length],
          size: Math.random() * 2.1 + 1.2,
          gravity: shape === "heart" ? 0.024 : 0.048,
        });
      }
    }

    burstConfetti(x, y, count = 48) {
      const colors = ["#ffd66b", "#ff9f43", "#f368e0", "#fff4c7", "#a29bfe"];
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
        const speed = Math.random() * 5.2 + 2.2;
        this.confetti.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          w: Math.random() * 6 + 4,
          h: Math.random() * 4 + 3,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.18,
          color: colors[i % colors.length],
          life: 1,
          decay: Math.random() * 0.008 + 0.007,
        });
      }
    }

    spawnRainConfetti() {
      const colors = ["#ffd66b", "#ff9f43", "#ff7eb6", "#fff1b8", "#c8a2ff"];
      if (this.confetti.length > 130) return;
      this.confetti.push({
        x: Math.random() * this.width,
        y: -12,
        vx: (Math.random() - 0.5) * 1.2,
        vy: Math.random() * 1.8 + 1.1,
        w: Math.random() * 6 + 4,
        h: Math.random() * 4 + 2.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.12,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: 0.0025,
      });
    }

    drawLantern(l) {
      const ctx = this.ctx;
      const w = 22 * l.scale;
      const h = 30 * l.scale;
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.globalAlpha = l.alpha;

      // Ambient halo
      const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, w * 2.1);
      halo.addColorStop(0, "rgba(255, 192, 74, 0.34)");
      halo.addColorStop(1, "rgba(255, 130, 32, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, w * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Paper body
      const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
      grad.addColorStop(0, "#e67322");
      grad.addColorStop(0.5, "#f7ae3c");
      grad.addColorStop(1, "#ffe894");
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.moveTo(-w * 0.44, -h * 0.48);
      ctx.quadraticCurveTo(0, -h * 0.6, w * 0.44, -h * 0.48);
      ctx.lineTo(w * 0.52, h * 0.42);
      ctx.quadraticCurveTo(0, h * 0.52, -w * 0.52, h * 0.42);
      ctx.closePath();
      ctx.fill();

      // Inner bright core
      ctx.fillStyle = "rgba(255, 250, 215, 0.72)";
      ctx.beginPath();
      ctx.ellipse(0, h * 0.36, w * 0.24, h * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    tick() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Stars
      for (const s of this.stars) {
        s.phase += s.speed;
        s.y += s.driftY;
        if (s.y < -4) {
          s.y = this.height + 4;
          s.x = Math.random() * this.width;
        }
        const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = s.gold
          ? `rgba(255, 228, 152, ${alpha})`
          : `rgba(235, 232, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Maintain lantern count
      if (this.lanterns.length < this.lanternTargetCount && Math.random() < 0.08) {
        this.lanterns.push(this.createLantern(true));
      }

      for (let i = this.lanterns.length - 1; i >= 0; i--) {
        const l = this.lanterns[i];
        l.swayPhase += l.swaySpeed;
        l.x += l.vx + Math.sin(l.swayPhase) * 0.22;
        l.y += l.vy;
        this.drawLantern(l);
        if (l.y < -70) {
          if (this.lanterns.length <= this.lanternTargetCount) {
            this.lanterns[i] = this.createLantern(true);
          } else {
            this.lanterns.splice(i, 1);
          }
        }
      }

      // Firework sparks
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        p.prevX = p.x;
        p.prevY = p.y;
        p.vx *= 0.975;
        p.vy = p.vy * 0.975 + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;

        if (p.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.prevX, p.prevY);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.restore();
      }

      // Confetti
      if (this.rainingConfetti && Math.random() < 0.36) {
        this.spawnRainConfetti();
      }
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.vx *= 0.985;
        c.vy = Math.min(c.vy + 0.045, 3.6);
        c.x += c.vx + Math.sin(c.rot) * 0.35;
        c.y += c.vy;
        c.rot += c.vRot;
        c.life -= c.decay;

        if (c.life <= 0 || c.y > this.height + 24) {
          this.confetti.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.globalAlpha = Math.min(1, c.life * 1.4);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      requestAnimationFrame((t) => this.tick(t));
    }
  }

  const sky = new SkyEngine(document.getElementById("sky-canvas"));

  /* ==================== SCENE MANAGEMENT ==================== */
  let activeTimers = [];
  let currentScene = "hero";

  function schedule(fn, delay) {
    const id = window.setTimeout(fn, delay);
    activeTimers.push(id);
    return id;
  }

  function clearTimers() {
    for (const id of activeTimers) {
      clearTimeout(id);
    }
    activeTimers = [];
  }

  function typeText(el, text, speed = 28, onDone) {
    let idx = 0;
    el.textContent = "";
    const caret = document.createElement("span");
    caret.className = "sparkle-caret";
    caret.textContent = "✦";

    function step() {
      idx += 1;
      el.textContent = text.slice(0, idx);
      el.appendChild(caret);
      if (idx < text.length) {
        const ch = text[idx - 1];
        const delay = ch === "\n" ? speed * 6 : ch === "," || ch === "." ? speed * 3.5 : speed;
        schedule(step, delay);
      } else {
        schedule(() => {
          caret.remove();
          if (onDone) onDone();
        }, 280);
      }
    }
    schedule(step, 60);
  }

  function applyCardCopy() {
    document.title = `Happy New Year, ${cardData.to} — 2027`;
    document.getElementById("hero-from").textContent = `FROM ${cardData.from.toUpperCase()}`;
    document.getElementById("hero-name").textContent = cardData.to;
    document.getElementById("note-ps").textContent = cardData.ps;
    document.getElementById("note-sign").textContent = `— ${cardData.from}`;
    document.getElementById("finale-sign").textContent = `— ${cardData.from}`;

    const pillImgs = document.querySelectorAll(".pill-thumbs img");
    pillImgs.forEach((img, i) => {
      if (cardData.photos[i]) img.src = cardData.photos[i];
    });
  }

  function showScene(name) {
    clearTimers();
    sky.rainingConfetti = false;
    currentScene = name;

    document.querySelectorAll(".scene").forEach((s) => {
      s.classList.toggle("active", s.id === `scene-${name}`);
    });

    if (name === "hero") initHeroScene();
    else if (name === "lantern") initLanternScene();
    else if (name === "note") initNoteScene();
    else if (name === "wishes") initWishesScene();
    else if (name === "promises") initPromisesScene();
    else if (name === "toast") initToastScene();
    else if (name === "manifest") initManifestScene();
    else if (name === "finale") initFinaleScene();
  }

  /* ==================== SCENE 1: HERO ==================== */
  function initHeroScene() {
    sky.setLanternDensity(24);
    const fromEl = document.getElementById("hero-from");
    const line1El = document.getElementById("hero-line-1");
    const nameEl = document.getElementById("hero-name");
    const ctaWrap = document.getElementById("hero-cta-wrap");

    fromEl.classList.remove("visible");
    line1El.classList.remove("visible");
    nameEl.classList.remove("visible");
    ctaWrap.classList.remove("visible");

    schedule(() => fromEl.classList.add("visible"), 150);
    schedule(() => line1El.classList.add("visible"), 450);
    schedule(() => nameEl.classList.add("visible"), 920);
    schedule(() => ctaWrap.classList.add("visible"), 1500);
  }

  /* ==================== SCENE 2: HEART LANTERN ==================== */
  function initLanternScene() {
    sky.setLanternDensity(22);
    const label = document.getElementById("lantern-label");
    const wrap = document.getElementById("hero-lantern-wrap");
    const hint = document.getElementById("lantern-hint");

    label.classList.remove("visible");
    wrap.classList.remove("visible", "ascend");
    hint.classList.remove("visible");

    schedule(() => label.classList.add("visible"), 200);
    schedule(() => wrap.classList.add("visible"), 420);
    schedule(() => hint.classList.add("visible"), 900);

    schedule(() => {
      hint.classList.remove("visible");
      label.classList.remove("visible");
      wrap.classList.add("ascend");
    }, 2350);

    schedule(() => {
      sky.launchFirework(sky.width * 0.32, sky.height * 0.28, ["#ffd66b", "#ffae42", "#fff6d6"]);
    }, 3350);

    schedule(() => {
      sky.launchFirework(sky.width * 0.67, sky.height * 0.24, ["#ffd66b", "#ff8ab8", "#ffffff"]);
    }, 3950);

    schedule(() => {
      showScene("note");
    }, 5250);
  }

  /* ==================== SCENE 3: NOTE ==================== */
  function initNoteScene() {
    sky.setLanternDensity(10);
    const body = document.getElementById("note-body");
    const footer = document.getElementById("note-footer");
    const ctaWrap = document.getElementById("note-cta-wrap");

    body.textContent = "";
    footer.classList.remove("visible");
    ctaWrap.classList.remove("visible");

    schedule(() => {
      typeText(body, cardData.note, 26, () => {
        footer.classList.add("visible");
        schedule(() => ctaWrap.classList.add("visible"), 450);
      });
    }, 350);
  }

  /* ==================== SCENE 4: WISHES ROCKETS ==================== */
  function initWishesScene() {
    sky.setLanternDensity(10);
    const wishEl = document.getElementById("wish-sky-text");
    const bow = document.getElementById("rockets-bow");
    const ctaWrap = document.getElementById("wishes-cta-wrap");
    const r1 = document.getElementById("rocket-1");
    const r2 = document.getElementById("rocket-2");
    const r3 = document.getElementById("rocket-3");

    wishEl.textContent = "";
    wishEl.classList.remove("visible");
    bow.classList.remove("fade-out");
    ctaWrap.classList.remove("visible");
    [r1, r2, r3].forEach((r) => r.classList.remove("ignited", "launched"));

    const showWish = (text) => {
      wishEl.classList.remove("visible");
      schedule(() => {
        wishEl.textContent = text;
        wishEl.classList.add("visible");
      }, 150);
    };

    // Rocket 1
    schedule(() => r1.classList.add("ignited"), 500);
    schedule(() => r1.classList.add("launched"), 950);
    schedule(() => {
      sky.launchFirework(sky.width * 0.34, sky.height * 0.28, ["#ffd66b", "#ffb142", "#fff5cc"]);
      showWish(cardData.wishes[0]);
    }, 1650);

    // Rocket 2
    schedule(() => r2.classList.add("ignited"), 2550);
    schedule(() => r2.classList.add("launched"), 3000);
    schedule(() => {
      sky.launchFirework(sky.width * 0.5, sky.height * 0.23, ["#ff7eb6", "#ffd66b", "#ffffff"]);
      showWish(cardData.wishes[1]);
    }, 3700);

    // Rocket 3
    schedule(() => r3.classList.add("ignited"), 4550);
    schedule(() => r3.classList.add("launched"), 5000);
    schedule(() => {
      sky.launchFirework(sky.width * 0.66, sky.height * 0.28, ["#c792ff", "#ffd66b", "#fff5cc"]);
      showWish(cardData.wishes[2]);
    }, 5700);

    schedule(() => bow.classList.add("fade-out"), 6100);
    schedule(() => ctaWrap.classList.add("visible"), 6400);
  }

  /* ==================== SCENE 5: PROMISES ==================== */
  let promiseIdx = 0;
  let viewedAllPromises = false;

  function renderPromiseCard(index) {
    const card = document.getElementById("promise-card");
    const textEl = document.getElementById("promise-card-text");
    const dots = card.querySelectorAll(".p-dot");

    card.classList.add("flipping");
    schedule(() => {
      textEl.textContent = cardData.promises[index];
      dots.forEach((d, i) => d.classList.toggle("active", i === index));
      card.classList.remove("flipping");
    }, 170);
  }

  function initPromisesScene() {
    sky.setLanternDensity(10);
    promiseIdx = 0;
    viewedAllPromises = false;

    const popper = document.getElementById("promise-popper");
    const card = document.getElementById("promise-card");
    const hint = document.getElementById("promise-tap-hint");
    const ctaWrap = document.getElementById("promises-cta-wrap");
    const textEl = document.getElementById("promise-card-text");
    const dots = card.querySelectorAll(".p-dot");

    popper.classList.remove("visible", "popped");
    card.classList.remove("visible", "flipping");
    hint.classList.remove("visible");
    ctaWrap.classList.remove("visible");

    textEl.textContent = cardData.promises[0];
    dots.forEach((d, i) => d.classList.toggle("active", i === 0));

    schedule(() => popper.classList.add("visible"), 200);
    schedule(() => {
      popper.classList.add("popped");
      sky.burstConfetti(sky.width * 0.5, sky.height * 0.45, 42);
      sound.playChime(783.99);
      card.classList.add("visible");
      hint.classList.add("visible");
    }, 1050);

    // Fallback reveal of CTA after 7.5s if user hasn't clicked through all 3
    schedule(() => {
      if (currentScene === "promises") {
        ctaWrap.classList.add("visible");
      }
    }, 7500);
  }

  document.getElementById("promise-card").addEventListener("click", () => {
    if (currentScene !== "promises") return;
    sound.playChime(659.25 + promiseIdx * 90);
    promiseIdx = (promiseIdx + 1) % cardData.promises.length;
    renderPromiseCard(promiseIdx);

    if (promiseIdx === cardData.promises.length - 1) {
      viewedAllPromises = true;
      document.getElementById("promise-tap-hint").classList.remove("visible");
      schedule(() => {
        document.getElementById("promises-cta-wrap").classList.add("visible");
      }, 380);
    } else if (viewedAllPromises) {
      document.getElementById("promises-cta-wrap").classList.add("visible");
    }
  });

  /* ==================== SCENE 6: BATOORA & CHANA MASALA ==================== */
  function initToastScene() {
    sky.setLanternDensity(10);
    const heading = document.querySelector(".toast-heading");
    const stage = document.getElementById("glasses-stage");
    const ctaWrap = document.getElementById("toast-cta-wrap");

    heading.classList.remove("visible");
    stage.classList.remove("enter");
    ctaWrap.classList.remove("visible");

    schedule(() => {
      heading.classList.add("visible");
      stage.classList.add("enter");
      sound.playChime(783.99);
    }, 200);

    schedule(() => {
      const rect = stage.getBoundingClientRect();
      sky.burstConfetti(rect.left + rect.width * 0.5, rect.top + rect.height * 0.35, 22);
    }, 750);

    schedule(() => {
      ctaWrap.classList.add("visible");
    }, 1350);
  }

  /* ==================== SCENE 7: MANIFESTING NOTE ==================== */
  function initManifestScene() {
    sky.setLanternDensity(10);
    const card = document.getElementById("manifest-note-card");
    const ctaWrap = document.getElementById("manifest-cta-wrap");

    card.classList.remove("visible");
    ctaWrap.classList.remove("visible");

    schedule(() => card.classList.add("visible"), 220);
    schedule(() => ctaWrap.classList.add("visible"), 950);
  }

  document.getElementById("btn-to-finale").addEventListener("click", () => {
    sound.playChime(783.99);
    showScene("finale");
  });

  /* ==================== SCENE 8: FINALE ==================== */
  function initFinaleScene() {
    sky.setLanternDensity(12);
    const prelude = document.getElementById("finale-prelude");
    const lines = [1, 2, 3, 4].map((n) => document.getElementById(`pl-${n}`));
    const main = document.getElementById("finale-main");
    const tapBtn = document.getElementById("btn-tap-secret");
    const revealEl = document.getElementById("secret-reveal");

    prelude.classList.remove("collapsed");
    lines.forEach((l) => l.classList.remove("visible"));
    main.classList.remove("visible");
    if (tapBtn) tapBtn.hidden = false;
    if (revealEl) revealEl.hidden = true;

    schedule(() => lines[0].classList.add("visible"), 200);
    schedule(() => lines[1].classList.add("visible"), 720);
    schedule(() => lines[2].classList.add("visible"), 1240);
    schedule(() => lines[3].classList.add("visible"), 1760);

    schedule(() => {
      prelude.classList.add("collapsed");
    }, 2900);

    schedule(() => {
      sky.launchFirework(sky.width * 0.5, sky.height * 0.34, ["#ffd66b", "#ff8ab8", "#fff5cc"], "heart");
      sky.launchFirework(sky.width * 0.24, sky.height * 0.26, ["#ffd66b", "#ffa938", "#ffffff"]);
      sky.launchFirework(sky.width * 0.76, sky.height * 0.26, ["#c792ff", "#ffd66b", "#ffffff"]);
      main.classList.add("visible");
      sky.rainingConfetti = true;
    }, 3300);

    schedule(() => {
      if (currentScene === "finale") {
        sky.launchFirework(sky.width * 0.2, sky.height * 0.22, ["#ffd66b", "#fff5cc"]);
      }
    }, 5800);

    schedule(() => {
      if (currentScene === "finale") {
        sky.launchFirework(sky.width * 0.8, sky.height * 0.24, ["#ff9bd2", "#ffd66b"]);
      }
    }, 8000);
  }

  document.getElementById("btn-tap-secret").addEventListener("click", () => {
    const tapBtn = document.getElementById("btn-tap-secret");
    const revealEl = document.getElementById("secret-reveal");
    tapBtn.hidden = true;
    revealEl.hidden = false;
    sound.playChime(987.77);
    sky.launchFirework(sky.width * 0.5, sky.height * 0.28, ["#ffd66b", "#ff8ab8", "#fff5cc"], "heart");
  });

  /* ==================== BUTTON WIRING & MODAL ==================== */
  document.getElementById("audio-btn").addEventListener("click", () => {
    sound.toggle();
  });

  document.getElementById("btn-to-lantern").addEventListener("click", () => {
    sound.ensureAutoStart();
    sound.playChime(783.99);
    showScene("lantern");
  });

  document.getElementById("btn-to-wishes").addEventListener("click", () => {
    sound.playChime(783.99);
    showScene("wishes");
  });

  document.getElementById("btn-to-promises").addEventListener("click", () => {
    sound.playChime(783.99);
    showScene("promises");
  });

  document.getElementById("btn-to-toast").addEventListener("click", () => {
    sound.playChime(783.99);
    showScene("toast");
  });

  document.getElementById("btn-to-manifest").addEventListener("click", () => {
    sound.playChime(783.99);
    showScene("manifest");
  });

  document.getElementById("btn-watch-again").addEventListener("click", () => {
    sound.playChime(659.25);
    showScene("hero");
  });

  // Personalization Modal
  const modal = document.getElementById("personalize-modal");
  const openModal = () => {
    document.getElementById("input-to").value = cardData.to;
    document.getElementById("input-from").value = cardData.from;
    document.getElementById("input-note").value = cardData.note;
    document.getElementById("input-promises").value = cardData.promises.join("\n");
    modal.hidden = false;
  };
  const closeModal = () => {
    modal.hidden = true;
  };

  document.getElementById("personalize-icon-btn").addEventListener("click", openModal);
  document.getElementById("btn-open-personalize").addEventListener("click", openModal);
  document.getElementById("btn-close-modal").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  function readFileAsDataUrl(file) {
    return new Promise((resolve) => {
      if (!file) return resolve(null);
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  }

  document.getElementById("personalize-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const toVal = document.getElementById("input-to").value.trim() || DEFAULT_DATA.to;
    const fromVal = document.getElementById("input-from").value.trim() || DEFAULT_DATA.from;
    const noteVal = document.getElementById("input-note").value.trim() || DEFAULT_DATA.note;
    const promisesLines = document
      .getElementById("input-promises")
      .value.split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const file1 = document.getElementById("input-photo-1").files[0];
    const file2 = document.getElementById("input-photo-2").files[0];
    const file3 = document.getElementById("input-photo-3").files[0];
    const [p1, p2, p3] = await Promise.all([
      readFileAsDataUrl(file1),
      readFileAsDataUrl(file2),
      readFileAsDataUrl(file3),
    ]);

    cardData = {
      ...cardData,
      to: toVal,
      from: fromVal,
      note: noteVal,
      promises:
        promisesLines.length >= 3
          ? promisesLines.slice(0, 3)
          : [
              promisesLines[0] || DEFAULT_DATA.promises[0],
              promisesLines[1] || DEFAULT_DATA.promises[1],
              promisesLines[2] || DEFAULT_DATA.promises[2],
            ],
      photos: [
        p1 || cardData.photos[0],
        p2 || cardData.photos[1],
        p3 || cardData.photos[2],
      ],
    };

    try {
      localStorage.setItem("ny2027_card_data", JSON.stringify(cardData));
    } catch (_) {
      // Ignore quota errors on large uploaded photos
    }

    applyCardCopy();
    closeModal();
    showScene("hero");
  });

  document.getElementById("btn-reset-defaults").addEventListener("click", () => {
    try {
      localStorage.removeItem("ny2027_card_data");
    } catch (_) {
      // Ignore
    }
    cardData = structuredClone(DEFAULT_DATA);
    applyCardCopy();
    closeModal();
    showScene("hero");
  });

  // Boot
  applyCardCopy();
  showScene("hero");
})();
