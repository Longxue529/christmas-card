(function () {
  "use strict";

  const config = window.CARD_CONFIG || {};
  const stage = document.getElementById("stage");
  const giftBox = document.getElementById("gift-box");
  const foldedLetter = document.getElementById("folded-letter");
  const letterSheet = document.getElementById("letter-sheet");
  const letterScroll = document.getElementById("letter-scroll");
  const closeLetterBtn = document.getElementById("close-letter");
  const salutationEl = document.getElementById("letter-salutation");
  const bodyEl = document.getElementById("letter-body");
  const signatureEl = document.getElementById("letter-signature");
  const dateEl = document.getElementById("letter-date");
  const musicToggle = document.getElementById("music-toggle");
  const musicStatus = document.getElementById("music-status");
  const musicToast = document.getElementById("music-toast");
  const bgm = document.getElementById("bgm");
  const starsHost = document.getElementById("stars");
  const snowCanvas = document.getElementById("snow-canvas");

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const TIMING = prefersReducedMotion
    ? { riseMs: 120, unfoldMs: 120, closeMs: 120 }
    : { riseMs: 880, unfoldMs: 420, closeMs: 480 };

  let currentState = "idle";
  let activeTimer = null;

  function setState(nextState) {
    currentState = nextState;
    stage.dataset.state = nextState;

    const isLetterReady = nextState === "letter_ready";
    const isReading = nextState === "reading";
    const isIdle = nextState === "idle";

    giftBox.disabled = !isIdle;
    giftBox.setAttribute("aria-disabled", String(!isIdle));

    foldedLetter.tabIndex = isLetterReady ? 0 : -1;
    foldedLetter.setAttribute("aria-hidden", String(!isLetterReady && nextState !== "opening"));

    letterSheet.setAttribute("aria-hidden", String(!isReading && nextState !== "unfolding"));
  }

  function clearPendingTimer() {
    if (activeTimer !== null) {
      window.clearTimeout(activeTimer);
      activeTimer = null;
    }
  }

  function hydrateLetter() {
    if (config.pageTitle) {
      document.title = config.pageTitle;
    }

    const salutation = typeof config.salutation === "string" ? config.salutation.trim() : "";
    if (salutation) {
      salutationEl.textContent = salutation;
      salutationEl.hidden = false;
    } else {
      salutationEl.textContent = "";
      salutationEl.hidden = true;
    }

    bodyEl.innerHTML = "";
    const paragraphs = Array.isArray(config.paragraphs) && config.paragraphs.length > 0
      ? config.paragraphs
      : ["圣诞快乐！Merry Christmas!"];

    paragraphs.forEach(function (text) {
      const p = document.createElement("p");
      p.textContent = text;
      bodyEl.appendChild(p);
    });

    signatureEl.textContent = config.signature || "藤井树";

    const dateLabel = typeof config.dateLabel === "string" ? config.dateLabel.trim() : "";
    if (dateLabel) {
      dateEl.textContent = dateLabel;
      dateEl.hidden = false;
    } else {
      dateEl.textContent = "";
      dateEl.hidden = true;
    }
  }

  function handleOpenGift() {
    if (currentState !== "idle") {
      return;
    }
    clearPendingTimer();
    setState("opening");

    activeTimer = window.setTimeout(function () {
      activeTimer = null;
      if (currentState !== "opening") {
        return;
      }
      setState("letter_ready");
      foldedLetter.focus({ preventScroll: true });
    }, TIMING.riseMs);
  }

  function handleUnfoldLetter() {
    if (currentState !== "letter_ready") {
      return;
    }
    clearPendingTimer();
    letterScroll.scrollTop = 0;
    setState("unfolding");

    activeTimer = window.setTimeout(function () {
      activeTimer = null;
      if (currentState !== "unfolding") {
        return;
      }
      setState("reading");
      closeLetterBtn.focus({ preventScroll: true });
    }, TIMING.unfoldMs);
  }

  function handleCloseLetter() {
    if (currentState !== "reading") {
      return;
    }
    clearPendingTimer();
    setState("closing");

    activeTimer = window.setTimeout(function () {
      activeTimer = null;
      if (currentState !== "closing") {
        return;
      }
      setState("idle");
      giftBox.focus({ preventScroll: true });
    }, TIMING.closeMs);
  }

  giftBox.addEventListener("click", handleOpenGift);
  foldedLetter.addEventListener("click", handleUnfoldLetter);
  closeLetterBtn.addEventListener("click", handleCloseLetter);

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && currentState === "reading") {
      handleCloseLetter();
    }
  });

  /* Background Music (default muted, resilient on load failure) */
  let audioPlaying = false;
  let audioFailed = false;
  let toastTimer = null;

  const musicConfig = config.music || {};
  const musicSrc = musicConfig.src || "./assets/jingle-bells.mp3";
  bgm.src = musicSrc;
  bgm.volume = typeof musicConfig.volume === "number" ? musicConfig.volume : 0.42;

  function showMusicToast(message) {
    musicToast.textContent = message;
    musicToast.classList.add("is-visible");
    if (toastTimer !== null) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      musicToast.classList.remove("is-visible");
      toastTimer = null;
    }, 3200);
  }

  function updateMusicUI() {
    musicToggle.classList.toggle("is-playing", audioPlaying && !audioFailed);
    musicToggle.classList.toggle("is-error", audioFailed);
    musicToggle.setAttribute("aria-pressed", String(audioPlaying && !audioFailed));

    if (audioFailed) {
      musicStatus.textContent = "音乐暂不可用";
      musicToggle.setAttribute("aria-label", "背景音乐加载失败，可继续正常读信");
    } else if (audioPlaying) {
      musicStatus.textContent = "音乐 · 开";
      musicToggle.setAttribute("aria-label", "暂停圣诞音乐 Jingle Bells");
    } else {
      musicStatus.textContent = "音乐 · 关";
      musicToggle.setAttribute("aria-label", "开启圣诞音乐 Jingle Bells");
    }
  }

  function markAudioUnavailable(notifyUser) {
    audioPlaying = false;
    audioFailed = true;
    updateMusicUI();
    if (notifyUser) {
      showMusicToast("音乐加载失败，仍可安心读信");
    }
  }

  bgm.addEventListener("error", function () {
    markAudioUnavailable(audioPlaying);
  });

  bgm.addEventListener("pause", function () {
    if (!bgm.ended && audioPlaying) {
      audioPlaying = false;
      updateMusicUI();
    }
  });

  musicToggle.addEventListener("click", function () {
    if (audioFailed) {
      showMusicToast("音乐加载失败，仍可安心读信");
      return;
    }

    if (audioPlaying) {
      bgm.pause();
      audioPlaying = false;
      updateMusicUI();
      return;
    }

    if (bgm.error) {
      markAudioUnavailable(true);
      return;
    }

    const playPromise = bgm.play();
    if (playPromise && typeof playPromise.then === "function") {
      audioPlaying = true;
      updateMusicUI();
      playPromise.catch(function (err) {
        if (err && err.name === "NotAllowedError") {
          audioPlaying = false;
          updateMusicUI();
          showMusicToast("轻触一次即可开启音乐");
        } else {
          markAudioUnavailable(true);
        }
      });
    } else {
      audioPlaying = true;
      updateMusicUI();
    }
  });

  /* Night sky stars */
  function buildStars() {
    const frag = document.createDocumentFragment();
    const count = 34;
    for (let i = 0; i < count; i += 1) {
      const dot = document.createElement("span");
      dot.className = "star-dot";
      const size = 1.4 + ((i * 19) % 10) * 0.18;
      const left = ((i * 29 + 7) % 96) + 2;
      const top = ((i * 17 + 5) % 88) + 4;
      const dur = 4.2 + ((i * 13) % 7) * 0.55;
      const delay = -((i * 11) % 6) * 0.7;
      dot.style.width = size.toFixed(1) + "px";
      dot.style.height = size.toFixed(1) + "px";
      dot.style.left = left + "%";
      dot.style.top = top + "%";
      dot.style.setProperty("--dur", dur.toFixed(2) + "s");
      dot.style.setProperty("--delay", delay.toFixed(2) + "s");
      frag.appendChild(dot);
    }
    starsHost.appendChild(frag);
  }

  /* Gentle Canvas Snowfall (rendered behind the open letter paper) */
  function initSnowfall() {
    const ctx = snowCanvas.getContext("2d");
    if (!ctx) {
      return;
    }

    let width = 0;
    let height = 0;
    let flakes = [];
    let lastTime = 0;

    function createFlake(randomY) {
      const layer = Math.random();
      const radius = layer < 0.55 ? 0.9 + Math.random() * 1.3 : 2.1 + Math.random() * 2.0;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -radius * 3,
        r: radius,
        vy: 14 + radius * 11 + Math.random() * 10,
        driftAmp: 6 + Math.random() * 16,
        driftSpeed: 0.35 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.28 + (radius / 4.2) * 0.54
      };
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      snowCanvas.width = Math.floor(width * dpr);
      snowCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.max(36, Math.min(95, Math.floor((width * height) / 14500)));
      if (flakes.length === 0) {
        for (let i = 0; i < targetCount; i += 1) {
          flakes.push(createFlake(true));
        }
      } else if (flakes.length < targetCount) {
        while (flakes.length < targetCount) {
          flakes.push(createFlake(true));
        }
      } else {
        flakes = flakes.slice(0, targetCount);
      }
    }

    function drawStaticSnow() {
      ctx.clearRect(0, 0, width, height);
      flakes.forEach(function (f) {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(242, 248, 255, " + f.alpha.toFixed(2) + ")";
        ctx.fill();
      });
    }

    function tick(now) {
      if (!lastTime) {
        lastTime = now;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.y += f.vy * dt;
        f.phase += f.driftSpeed * dt;
        const xPos = f.x + Math.sin(f.phase) * f.driftAmp;

        if (f.y > height + f.r * 2) {
          flakes[i] = createFlake(false);
          continue;
        }

        ctx.beginPath();
        ctx.arc(xPos, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(242, 248, 255, " + f.alpha.toFixed(2) + ")";
        ctx.fill();
      }

      window.requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener("resize", resize);

    if (prefersReducedMotion) {
      drawStaticSnow();
    } else {
      window.requestAnimationFrame(tick);
    }
  }

  hydrateLetter();
  buildStars();
  updateMusicUI();
  setState("idle");
  initSnowfall();
})();
