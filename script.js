/* ============================================================
   Fluxxy Portfolio — script.js
============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  initReveal();
  initHeroScroll();
  initImageFallback();
  initTerminal();
  initLightbox();
  initPhotoMode();
});

/* ---------- Reveal ---------- */
function initReveal() {
  const targets = document.querySelectorAll(".reveal");
  if (!targets.length) return;
  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
  );
  targets.forEach((el) => io.observe(el));
}

/* ---------- Hero scroll indicator ---------- */
function initHeroScroll() {
  const scrollEl = document.querySelector(".hero__scroll");
  if (!scrollEl || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    ([entry]) => {
      scrollEl.style.opacity = entry.isIntersecting ? "1" : "0";
    },
    { threshold: 0.1 }
  );
  io.observe(scrollEl);
}

/* ---------- Image fallback ---------- */
function initImageFallback() {
  document.querySelectorAll(".gallery__item img").forEach((img) => {
    img.addEventListener(
      "error",
      () => {
        img.style.opacity = "0";
        img.style.display = "none";
      },
      { once: true }
    );
  });
}

/* ============================================================
   TERMINAL
============================================================ */
function initTerminal() {
  const body = document.getElementById("terminalBody");
  const input = document.getElementById("terminalInput");
  const promptEl = document.getElementById("terminalPrompt");
  if (!body || !input || !promptEl) return;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let currentDir = "~";
  const history = [];
  let historyIndex = -1;
  let activeStream = null;

  /* ---------- Helpers ---------- */
  const updatePrompt = () => {
    promptEl.textContent = `fluxxy@portfolio:${currentDir}$`;
  };

  const append = (text, cls = "terminal__line--out") => {
    const line = document.createElement("div");
    line.className = `terminal__line ${cls}`;
    line.textContent = text;
    body.appendChild(line);
    body.scrollTop = body.scrollHeight;
  };

  const appendEmpty = () => append(" ", "");
  const appendCmd = (cmd) => {
    const line = document.createElement("div");
    line.className = "terminal__line terminal__line--cmd";
    line.textContent = `fluxxy@portfolio:${currentDir}$ ${cmd}`;
    body.appendChild(line);
    body.scrollTop = body.scrollHeight;
  };

  const showBanner = () => {
    append("Fluxxy Terminal · v1.5", "terminal__line--info");
    append("──────────────────────────────────────", "terminal__line--dim");
    append('Welcome. Type "help" to see available commands.', "terminal__line--out");
    appendEmpty();
  };

  /* ---------- Filesystem ---------- */
  const fileSystem = {
    "~": [
      { perms: "drwxr-xr-x", links: "2", owner: "fluxxy", group: "fluxxy", size: "4096", date: "Dec 20 12:00", name: "contact-me" },
      { perms: "drwxr-xr-x", links: "2", owner: "fluxxy", group: "fluxxy", size: "4096", date: "Dec 20 12:00", name: "FLUXXINT" },
      { perms: "drwxr-xr-x", links: "2", owner: "fluxxy", group: "fluxxy", size: "4096", date: "Dec 20 12:00", name: "my-device" },
      { perms: "-rwxr-xr-x", links: "1", owner: "fluxxy", group: "fluxxy", size: " 512", date: "Dec 20 12:00", name: "close-cam" },
      { perms: "-rwxr-xr-x", links: "1", owner: "fluxxy", group: "fluxxy", size: " 512", date: "Dec 20 12:00", name: "number-checker" },
      { perms: "-rwxr-xr-x", links: "1", owner: "fluxxy", group: "fluxxy", size: " 512", date: "Dec 20 12:00", name: "open-cam" },
    ],
    "~/contact-me": [
      { perms: "-rw-r--r--", links: "1", owner: "fluxxy", group: "fluxxy", size: " 142", date: "Dec 20 12:00", name: "info.txt" },
    ],
    "~/FLUXXINT": [
      { perms: "-rw-r--r--", links: "1", owner: "fluxxy", group: "fluxxy", size: " 512", date: "Dec 20 12:00", name: "README.md" },
    ],
    "~/my-device": [
      { perms: "-rw-r--r--", links: "1", owner: "fluxxy", group: "fluxxy", size: "dynamic", date: "Dec 20 12:00", name: "system.info" },
    ],
  };

  const formatLong = (e) =>
    `${e.perms}  ${e.links} ${e.owner}  ${e.group}  ${e.size} ${e.date} ${e.name}`;

  /* ---------- Commands ---------- */
  const cmdHelp = () => {
    [
      "Available commands:",
      "  ls                 list files (short)",
      "  ls -la             list files (detailed)",
      "  cd <dir>           change directory (my-device, FLUXXINT, contact-me)",
      "  cd ..              go back to home",
      "  pwd                print working directory",
      "  cat <file>         show file contents",
      "  whoami             who am I",
      "  date               current date",
      "  echo <text>        print text",
      "  open-cam           open live camera + gestures + photo mode",
      "  close-cam          close camera preview",
      "  nc <number>        validate phone number (alias: number-checker)",
      "  clear              clear terminal",
      "  help               show this help",
    ].forEach((l) => append(l, "terminal__line--out"));
  };

  const cmdLs = (args) => {
    const entries = fileSystem[currentDir] || [];
    const verbose = args.includes("-la") || args.includes("-l") || args.includes("-al");
    if (verbose) {
      append(`total ${entries.length}`, "terminal__line--dim");
      entries.forEach((e) => append(formatLong(e), "terminal__line--out"));
    } else {
      append(entries.map((e) => e.name).join("  "), "terminal__line--out");
    }
  };

  const cmdPwd = () => append(`/home/fluxxy${currentDir.slice(1)}`, "terminal__line--out");
  const cmdWhoami = () => append("Fluxxy", "terminal__line--out");
  const cmdDate = () => append(new Date().toString(), "terminal__line--out");

  const cmdClear = () => {
    body.innerHTML = "";
    showBanner();
  };

  const cmdDevice = async () => {
    append("Entering my-device...", "terminal__line--dim");
    append("Fetching system information...", "terminal__line--dim");
    const info = await collectDeviceInfo();
    await sleep(350);
    appendEmpty();
    append("[ system.info ]", "terminal__line--info");
    append("──────────────────────────────────────", "terminal__line--dim");
    append(`IP Address   : ${info.ip}`, "terminal__line--out");
    append(`Device       : ${info.device}`, "terminal__line--out");
    append(`Battery      : ${info.battery}`, "terminal__line--out");
    append(`Browser Stg  : ${info.storage}`, "terminal__line--out");
    if (info.memory) append(`Hardware     : ${info.memory}`, "terminal__line--out");
    append("──────────────────────────────────────", "terminal__line--dim");
    appendEmpty();
  };

  const cmdFluxxint = () => {
    append("Entering FLUXXINT...", "terminal__line--dim");
    appendEmpty();
    append("[ FLUXXINT ]", "terminal__line--info");
    append("──────────────────────────────────────", "terminal__line--dim");
    append("FLUXXINT merupakan tool berbasis Python", "terminal__line--out");
    append("yang dapat dijalankan di lingkungan Linux", "terminal__line--out");
    append("dan Termux.", "terminal__line--out");
    append("", "");
    append("GitHub : github.com/volcano444/FLUXXINT", "terminal__line--out");
    append("──────────────────────────────────────", "terminal__line--dim");
    appendEmpty();
  };

  const cmdContact = () => {
    append("Entering contact-me...", "terminal__line--dim");
    appendEmpty();
    append("[ contact-me ]", "terminal__line--info");
    append("──────────────────────────────────────", "terminal__line--dim");

    const waLine = document.createElement("div");
    waLine.className = "terminal__line terminal__line--out";
    waLine.innerHTML =
      'WhatsApp : <a href="https://whatsapp.com/channel/120363123456789012" ' +
      'target="_blank" rel="noopener">' +
      "whatsapp.com/channel/120363123456789012</a>";
    body.appendChild(waLine);

    const ghLine = document.createElement("div");
    ghLine.className = "terminal__line terminal__line--out";
    ghLine.innerHTML =
      'GitHub   : <a href="https://github.com/volcano444" ' +
      'target="_blank" rel="noopener">' +
      "github.com/volcano444</a>";
    body.appendChild(ghLine);

    const tgLine = document.createElement("div");
    tgLine.className = "terminal__line terminal__line--out";
    tgLine.innerHTML =
      'Telegram : <a href="https://t.me/+hnw_je21UYI4Y2Q9" ' +
      'target="_blank" rel="noopener">' +
      "t.me/+hnw_je21UYI4Y2Q9</a>";
    body.appendChild(tgLine);

    append("──────────────────────────────────────", "terminal__line--dim");
    appendEmpty();
    body.scrollTop = body.scrollHeight;
  };

  const cmdCd = async (args) => {
    const target = args[0];
    if (!target || target === "~") {
      currentDir = "~";
      return;
    }
    if (target === "..") {
      if (currentDir === "~") append("cd: already at home", "terminal__line--err");
      else currentDir = "~";
      return;
    }
    const clean = target.replace(/\/$/, "");
    if (clean === "my-device") {
      currentDir = "~/my-device";
      await cmdDevice();
    } else if (clean === "FLUXXINT") {
      currentDir = "~/FLUXXINT";
      cmdFluxxint();
    } else if (clean === "contact-me") {
      currentDir = "~/contact-me";
      cmdContact();
    } else {
      append(`cd: no such file or directory: ${target}`, "terminal__line--err");
    }
  };

  const cmdCat = (args) => {
    const file = args[0];
    if (!file) return append("cat: missing file operand", "terminal__line--err");
    if (currentDir === "~/FLUXXINT" && file === "README.md") return cmdFluxxint();
    if (currentDir === "~/contact-me" && file === "info.txt") return cmdContact();
    if (currentDir === "~/my-device" && file === "system.info") return cmdDevice();
    append(`cat: ${file}: No such file or directory`, "terminal__line--err");
  };

  /* ---------- Camera ---------- */
  const stopCam = () => {
    stopGestureDetection();
    if (typeof closePhotoMode === "function" && photoActive) closePhotoMode();
    if (activeStream) {
      activeStream.getTracks().forEach((t) => t.stop());
      activeStream = null;
    }
    const modal = document.getElementById("camModal");
    const video = document.getElementById("camVideo");
    if (video) {
      try { video.pause(); } catch (_) {}
      video.srcObject = null;
      video.classList.remove("is-ready");
      video.dataset.flipped = "";
      video.style.transform = "";
    }
    const flipBtn = document.getElementById("camFlipBtn");
    if (flipBtn) flipBtn.classList.remove("is-active");

    if (modal) {
      modal.hidden = true;
      const barTitle = modal.querySelector(".cam-modal__bar .mono");
      if (barTitle) barTitle.textContent = "camera — live preview";
    }
    document.body.removeAttribute("data-camera");
    append("Camera closed.", "terminal__line--dim");
    appendEmpty();
  };

  const openCam = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      append("open-cam: browser tidak mendukung camera API", "terminal__line--err");
      return;
    }
    if (!window.isSecureContext) {
      append("open-cam: butuh HTTPS (atau localhost)", "terminal__line--err");
      return;
    }
    if (activeStream) {
      append("open-cam: kamera sudah aktif — pakai close-cam dulu", "terminal__line--err");
      return;
    }

    const modal = document.getElementById("camModal");
    const video = document.getElementById("camVideo");
    if (!modal || !video) {
      append("open-cam: elemen modal tidak ditemukan", "terminal__line--err");
      return;
    }

    try {
      append("Requesting camera permission...", "terminal__line--dim");

      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: "user" },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
      } catch (_) {
        append("Fallback to basic camera...", "terminal__line--dim");
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      activeStream = stream;
      modal.hidden = false;
      document.body.setAttribute("data-camera", "active");

      video.setAttribute("playsinline", "");
      video.setAttribute("webkit-playsinline", "");
      video.muted = true;
      video.srcObject = stream;

      await new Promise((resolve) => {
        if (video.readyState >= 2) return resolve();
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          video.removeEventListener("loadedmetadata", finish);
          video.removeEventListener("canplay", finish);
          resolve();
        };
        video.addEventListener("loadedmetadata", finish);
        video.addEventListener("canplay", finish);
        setTimeout(finish, 2500);
      });

      try {
        await video.play();
      } catch (e) {
        console.warn("[open-cam] play() rejected:", e);
      }

      video.classList.add("is-ready");

      const isLikelyMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      if (isLikelyMobile) {
        video.dataset.flipped = "true";
        video.style.transform = "scaleX(-1)";
        const flipBtn = document.getElementById("camFlipBtn");
        if (flipBtn) flipBtn.classList.add("is-active");
      } else {
        video.dataset.flipped = "false";
        video.style.transform = "";
      }

      const track = stream.getVideoTracks()[0];
      const settings = track.getSettings ? track.getSettings() : {};
      const label = track.label || "camera";
      const w = settings.width || video.videoWidth || "?";
      const h = settings.height || video.videoHeight || "?";
      const fps = settings.frameRate ? Math.round(settings.frameRate) : "?";

      const barTitle = modal.querySelector(".cam-modal__bar .mono");
      if (barTitle) barTitle.textContent = `camera — ${label}`;

      append("✓ Camera opened", "terminal__line--ok");
      append(`  Device     : ${label}`, "terminal__line--out");
      append(`  Resolution : ${w}×${h}`, "terminal__line--out");
      append(`  Frame rate : ${fps} fps`, "terminal__line--out");
      append(`  Mirror     : ${isLikelyMobile ? "un-mirrored (toggle flip)" : "natural"}`, "terminal__line--dim");

      initGestureDetection(video);
    } catch (err) {
      append(`open-cam: ${err.name || "Error"}: ${err.message}`, "terminal__line--err");

      const hints = {
        NotAllowedError: "Izin kamera ditolak. Klik 🔒 di address bar → Allow camera.",
        NotFoundError: "Tidak ada kamera terdeteksi di device ini.",
        NotReadableError: "Kamera sedang dipakai aplikasi lain (Zoom/OBS/dll).",
        OverconstrainedError: "Constraint kamera tidak terpenuhi.",
        SecurityError: "Butuh HTTPS.",
        AbortError: "Kamera gagal dimulai. Coba reload halaman.",
      };
      if (hints[err.name]) append(`  → ${hints[err.name]}`, "terminal__line--dim");

      modal.hidden = true;
      document.body.removeAttribute("data-camera");
      if (activeStream) {
        activeStream.getTracks().forEach((t) => t.stop());
        activeStream = null;
      }
    }
  };

  /* ---------- Number checker ---------- */
  const cmdNumberChecker = async (args) => {
    const number = (args[0] || "").trim();
    if (!number) {
      append("Usage: nc <08xxxxxxxxxx>", "terminal__line--out");
      append("Example: nc 08123456789", "terminal__line--dim");
      return;
    }
    if (!/^(\+?62|0)\d{8,14}$/.test(number)) {
      append(`nc: invalid format (${number})`, "terminal__line--err");
      return;
    }
    append(`Validating ${number}...`, "terminal__line--dim");
    try {
      const url = `https://fluxx-number-api.netlify.app/api/v1/validate?number=${encodeURIComponent(number)}`;
      const res = await fetch(url);
      if (!res.ok) {
        append(`nc: HTTP ${res.status}`, "terminal__line--err");
        return;
      }
      const data = await res.json();
      const pretty = JSON.stringify(data, null, 2);

      appendEmpty();
      append("[ number-checker ]", "terminal__line--info");
      append("──────────────────────────────────────", "terminal__line--dim");
      append("Response (JSON):", "terminal__line--dim");
      pretty.split("\n").forEach((line) => append(line, "terminal__line--json"));
      append("──────────────────────────────────────", "terminal__line--dim");
      appendEmpty();
    } catch (err) {
      append(`nc: ${err.message}`, "terminal__line--err");
    }
  };

  /* ---------- Dispatcher ---------- */
  const runCommand = async (raw) => {
    const cmd = raw.trim();
    if (!cmd) return;

    appendCmd(cmd);
    history.unshift(cmd);
    historyIndex = -1;

    const parts = cmd.split(/\s+/);
    const [name, ...args] = parts;

    switch (name) {
      case "ls":             cmdLs(args); break;
      case "pwd":            cmdPwd(); break;
      case "cd":             await cmdCd(args); break;
      case "cat":            cmdCat(args); break;
      case "whoami":         cmdWhoami(); break;
      case "date":           cmdDate(); break;
      case "clear":          cmdClear(); break;
      case "help":           cmdHelp(); break;
      case "echo":           append(args.join(" "), "terminal__line--out"); break;
      case "open-cam":       await openCam(); break;
      case "close-cam":      stopCam(); break;
      case "nc":
      case "number-checker": await cmdNumberChecker(args); break;
      default:
        append(`${name}: command not found. Type "help".`, "terminal__line--err");
    }
    appendEmpty();
  };

  /* ---------- Events ---------- */
  input.addEventListener("keydown", async (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const value = input.value;
      input.value = "";
      await runCommand(value);
      updatePrompt();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (historyIndex < history.length - 1) {
        historyIndex++;
        input.value = history[historyIndex];
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex > 0) {
        historyIndex--;
        input.value = history[historyIndex];
      } else {
        historyIndex = -1;
        input.value = "";
      }
    }
  });

  body.addEventListener("click", () => input.focus());

  document.querySelectorAll("#camModal [data-close]").forEach((el) => {
    el.addEventListener("click", () => {
      if (activeStream) stopCam();
      else document.getElementById("camModal").hidden = true;
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activeStream && !photoActive) stopCam();
  });

  /* ---------- Flip button ---------- */
  const flipBtn = document.getElementById("camFlipBtn");
  if (flipBtn) {
    flipBtn.addEventListener("click", () => {
      const video = document.getElementById("camVideo");
      if (!video) return;
      const isFlipped = video.dataset.flipped === "true";
      if (isFlipped) {
        video.dataset.flipped = "false";
        video.style.transform = "";
        flipBtn.classList.remove("is-active");
      } else {
        video.dataset.flipped = "true";
        video.style.transform = "scaleX(-1)";
        flipBtn.classList.add("is-active");
      }
    });
  }

  /* ---------- Expose for gesture module ---------- */
  window.__termAppend = append;
  window.__termCloseCam = () => {
    if (activeStream) stopCam();
    else document.getElementById("camModal").hidden = true;
  };

  /* ---------- Init ---------- */
  updatePrompt();
  showBanner();
}

/* ============================================================
   LIGHTBOX
============================================================ */
function initLightbox() {
  const figures = Array.from(document.querySelectorAll("[data-lightbox]"));
  const lightbox = document.getElementById("lightbox");
  const img = document.getElementById("lightboxImg");
  const loader = document.getElementById("lightboxLoader");
  const counter = document.getElementById("lightboxCounter");
  const caption = document.getElementById("lightboxCaption");
  if (!figures.length || !lightbox || !img) return;

  const items = figures.map((fig) => {
    const image = fig.querySelector("img");
    const cap = fig.querySelector("figcaption");
    return {
      full: image.dataset.full || image.currentSrc || image.src,
      alt: image.alt || "",
      caption: cap ? cap.textContent.trim() : "",
    };
  });

  let index = 0;

  const show = (i) => {
    index = (i + items.length) % items.length;
    const item = items[index];

    img.classList.remove("is-loaded");
    loader.hidden = false;
    loader.textContent = "Loading…";
    img.alt = item.alt;
    counter.textContent = `${index + 1} / ${items.length}`;
    caption.textContent = item.caption;

    const targetHref = new URL(item.full, location.href).href;
    const sameSrc =
      img.src &&
      img.src === targetHref &&
      img.complete &&
      img.naturalWidth > 0;

    if (sameSrc) {
      loader.hidden = true;
      img.classList.add("is-loaded");
      return;
    }
    img.src = item.full;
  };

  img.addEventListener("load", () => {
    loader.hidden = true;
    img.classList.add("is-loaded");
  });
  img.addEventListener("error", () => {
    loader.hidden = false;
    loader.textContent = "Failed to load";
  });

  const open = (i) => {
    lightbox.hidden = false;
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    show(i);
  };
  const close = () => {
    lightbox.hidden = true;
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    img.classList.remove("is-loaded");
  };

  figures.forEach((fig, i) => {
    fig.addEventListener("click", () => open(i));
    fig.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open(i);
      }
    });
  });

  lightbox
    .querySelectorAll("[data-lb-close]")
    .forEach((el) => el.addEventListener("click", close));
  lightbox
    .querySelector("[data-lb-prev]")
    .addEventListener("click", () => show(index - 1));
  lightbox
    .querySelector("[data-lb-next]")
    .addEventListener("click", () => show(index + 1));

  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(index - 1);
    else if (e.key === "ArrowRight") show(index + 1);
  });

  let touchStartX = 0;
  lightbox.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.touches[0].clientX;
    },
    { passive: true }
  );
  lightbox.addEventListener(
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 60) show(index + (dx < 0 ? 1 : -1));
    },
    { passive: true }
  );
}

/* ============================================================
   GESTURE DETECTION (MediaPipe Hands)
============================================================ */
let handsInstance = null;
let detecting = false;
let sending = false;
let gestureArmedAt = 0;
let gestureCooldowns = {};
const wristHistory = [];

const COOLDOWNS = {
  fist: 2000,
  heart: 1500,
  rock: 3200,
  thumbsdown: 3600,
  wave: 1000,
};

function logTerm(text, cls) {
  if (typeof window.__termAppend === "function") {
    window.__termAppend(text, cls);
  }
}

function initGestureDetection(videoEl) {
  if (!window.Hands) {
    logTerm("⚠ Gesture detection unavailable (MediaPipe failed to load)", "terminal__line--err");
    return;
  }

  if (!handsInstance) {
    logTerm("Loading MediaPipe Hands...", "terminal__line--dim");
    handsInstance = new window.Hands({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/${file}`,
    });
    handsInstance.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.6,
      minTrackingConfidence: 0.6,
    });
    handsInstance.onResults(onHandResults);
  }

  detecting = true;
  gestureArmedAt = Date.now() + 1500;

  let firstSend = true;
  const loop = async () => {
    if (!detecting) return;
    if (!sending && videoEl && videoEl.readyState >= 2) {
      sending = true;
      try {
        await handsInstance.send({ image: videoEl });
        if (firstSend) {
          firstSend = false;
          logTerm("✓ Gesture detection ready", "terminal__line--ok");
          logTerm("  👊 fist · 🫶 heart · 🤘 rock · 👎 thumbsdown · 👋 wave", "terminal__line--dim");
        }
      } catch (e) {
        // ignore transient
      }
      sending = false;
    }
    if (detecting) requestAnimationFrame(loop);
  };
  loop();
}

function stopGestureDetection() {
  detecting = false;
  sending = false;
  wristHistory.length = 0;
  gestureCooldowns = {};
  if (handsInstance) {
    try {
      handsInstance.close();
    } catch (_) {}
    handsInstance = null;
  }
}

function onHandResults(results) {
  if (photoActive) return;
  if (Date.now() < gestureArmedAt) return;

  const landmarks =
    results.multiHandLandmarks && results.multiHandLandmarks[0];
  if (!landmarks) {
    wristHistory.length = 0;
    return;
  }

  const gesture = classifyGesture(landmarks);

  if (gesture === "open") {
    trackWrist(landmarks);
    if (isWaving()) triggerGesture("wave");
    return;
  }

  if (gesture && gesture !== "unknown") {
    triggerGesture(gesture);
  }
}

function classifyGesture(landmarks) {
  const ext = (tipIdx, pipIdx) => landmarks[tipIdx].y < landmarks[pipIdx].y;

  const index = ext(8, 6);
  const middle = ext(12, 10);
  const ring = ext(16, 14);
  const pinky = ext(20, 18);

  const thumbTip = landmarks[4];
  const thumbMCP = landmarks[2];
  const wrist = landmarks[0];
  const indexTip = landmarks[8];
  const tiDist = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y);

  if (!index && !middle && !ring && !pinky) {
    if (thumbTip.y > thumbMCP.y + 0.02 && thumbTip.y > wrist.y + 0.03) {
      return "thumbsdown";
    }
    return "fist";
  }

  if (index && !middle && !ring && pinky) return "rock";
  if (tiDist < 0.055 && middle && ring) return "heart";
  if (index && middle && ring && pinky) return "open";

  return "unknown";
}

function trackWrist(landmarks) {
  const now = Date.now();
  wristHistory.push({ x: landmarks[0].x, t: now });
  while (wristHistory.length && now - wristHistory[0].t > 1200) {
    wristHistory.shift();
  }
}

function isWaving() {
  if (wristHistory.length < 8) return false;
  let changes = 0;
  let lastSign = 0;
  for (let i = 1; i < wristHistory.length; i++) {
    const dx = wristHistory[i].x - wristHistory[i - 1].x;
    if (Math.abs(dx) < 0.006) continue;
    const sign = Math.sign(dx);
    if (lastSign && sign !== lastSign) changes++;
    lastSign = sign;
  }
  return changes >= 3;
}

function triggerGesture(gesture) {
  const now = Date.now();
  const cd = COOLDOWNS[gesture] || 1500;
  if (gestureCooldowns[gesture] && now - gestureCooldowns[gesture] < cd) return;
  gestureCooldowns[gesture] = now;

  const emojiMap = {
    fist: "👊",
    heart: "🫶",
    rock: "🤘",
    thumbsdown: "👎",
    wave: "👋",
  };
  const em = emojiMap[gesture] || "✨";

  if (gesture === "wave") {
    logTerm(`[gesture] ${em} wave — closing camera...`, "terminal__line--info");
    detecting = false;
    triggerWaveEffect();
  } else {
    logTerm(`[gesture] ${em} ${gesture} detected`, "terminal__line--info");
    if (gesture === "fist") triggerFistEffect();
    else if (gesture === "heart") triggerHeartEffect();
    else if (gesture === "rock") triggerRockEffect();
    else if (gesture === "thumbsdown") triggerStormEffect();
  }
}

/* ============================================================
   EFFECT HELPERS
============================================================ */
function getEffectLayer() {
  return document.getElementById("effectLayer");
}

function spawnEmoji(emoji, opts) {
  const layer = getEffectLayer();
  if (!layer) return;

  const el = document.createElement("span");
  el.className = "fx-emoji";
  el.textContent = emoji;
  el.style.left = opts.x + "%";
  el.style.top = opts.y + "%";
  el.style.fontSize = (opts.size || 40) + "px";
  el.style.setProperty("--dx", (opts.dx || 0) + "vw");
  el.style.setProperty("--dy", (opts.dy || 0) + "vh");
  const duration = opts.duration || 1500;
  el.style.animationDuration = duration + "ms";
  layer.appendChild(el);
  setTimeout(() => el.remove(), duration + 200);
}

/* FIST */
function spawnCrack() {
  const layer = getEffectLayer();
  if (!layer) return;

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.classList.add("crack-svg");
  const w = window.innerWidth;
  const h = window.innerHeight;
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.setAttribute("preserveAspectRatio", "xMidYMid slice");

  const cx = w * (0.3 + Math.random() * 0.4);
  const cy = h * (0.3 + Math.random() * 0.4);
  const rays = 14 + Math.floor(Math.random() * 8);

  for (let i = 0; i < rays; i++) {
    const angle = (i / rays) * Math.PI * 2 + Math.random() * 0.4;
    const segLen = Math.min(w, h) * (0.2 + Math.random() * 0.4);
    const steps = 5 + Math.floor(Math.random() * 3);
    let d = `M ${cx.toFixed(1)} ${cy.toFixed(1)}`;
    for (let s = 1; s <= steps; s++) {
      const r = segLen * (s / steps);
      const jitter = (Math.random() - 0.5) * 26;
      const perp = angle + Math.PI / 2;
      const px = cx + Math.cos(angle) * r + Math.cos(perp) * jitter;
      const py = cy + Math.sin(angle) * r + Math.sin(perp) * jitter;
      d += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
    }
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", d);
    svg.appendChild(path);
  }

  layer.appendChild(svg);
  setTimeout(() => svg.remove(), 1900);
}

function triggerFistEffect() {
  const layer = getEffectLayer();
  if (!layer) return;

  spawnCrack();
  setTimeout(spawnCrack, 140);

  const flash = document.createElement("div");
  flash.className = "fist-flash";
  layer.appendChild(flash);
  setTimeout(() => flash.remove(), 650);

  const modal = document.querySelector(".cam-modal");
  if (modal) {
    modal.classList.add("is-shaking");
    setTimeout(() => modal.classList.remove("is-shaking"), 600);
  }

  for (let i = 0; i < 40; i++) {
    setTimeout(() => {
      const dust = document.createElement("div");
      dust.className = "dust";
      dust.style.left = (Math.random() * 100) + "%";
      dust.style.top = (Math.random() * 100) + "%";
      dust.style.animationDuration = (0.6 + Math.random() * 0.7) + "s";
      dust.style.setProperty("--dx", ((Math.random() - 0.5) * 40) + "px");
      dust.style.setProperty("--dy", ((Math.random() - 0.5) * 40) + "px");
      layer.appendChild(dust);
      setTimeout(() => dust.remove(), 1400);
    }, i * 8);
  }

  for (let i = 0; i < 6; i++) {
    setTimeout(() => {
      spawnEmoji("👊", {
        x: 10 + Math.random() * 80,
        y: -5,
        dx: (Math.random() - 0.5) * 25,
        dy: 110,
        duration: 850 + Math.random() * 400,
        size: 42 + Math.random() * 24,
      });
    }, i * 80);
  }
}

/* HEART */
function triggerHeartEffect() {
  const layer = getEffectLayer();
  if (!layer) return;

  const glow = document.createElement("div");
  glow.className = "heart-glow";
  layer.appendChild(glow);
  setTimeout(() => glow.remove(), 2300);

  const count = 50;
  const heartTypes = ["❤️", "💖", "💕", "💗", "💝", "💘"];
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      spawnEmoji(heartTypes[Math.floor(Math.random() * heartTypes.length)], {
        x: 2 + Math.random() * 96,
        y: 105,
        dx: (Math.random() - 0.5) * 20,
        dy: -110 - Math.random() * 30,
        duration: 2000 + Math.random() * 1500,
        size: 18 + Math.random() * 30,
      });
    }, i * 40);
  }

  for (let i = 0; i < 24; i++) {
    setTimeout(() => {
      const sparkle = document.createElement("div");
      sparkle.className = "sparkle";
      sparkle.textContent = "✨";
      sparkle.style.left = (Math.random() * 100) + "%";
      sparkle.style.top = (Math.random() * 100) + "%";
      sparkle.style.animationDuration = (0.9 + Math.random() * 0.7) + "s";
      layer.appendChild(sparkle);
      setTimeout(() => sparkle.remove(), 1700);
    }, i * 50);
  }
}

/* ROCK */
function triggerRockEffect() {
  const layer = getEffectLayer();
  if (!layer) return;

  const disco = document.createElement("div");
  disco.className = "disco-laser";
  layer.appendChild(disco);

  const disco2 = document.createElement("div");
  disco2.className = "disco-laser disco-laser--reverse";
  layer.appendChild(disco2);

  const ball = document.createElement("div");
  ball.className = "mirror-ball";
  ball.textContent = "🪩";
  layer.appendChild(ball);

  const eq = document.createElement("div");
  eq.className = "equalizer";
  for (let i = 0; i < 24; i++) {
    const bar = document.createElement("div");
    bar.className = "equalizer__bar";
    bar.style.animationDelay = (i * 0.05) + "s";
    bar.style.animationDuration = (0.35 + Math.random() * 0.45) + "s";
    eq.appendChild(bar);
  }
  layer.appendChild(eq);

  const colors = ["#ff0080", "#00ffff", "#ff00ff", "#ffff00", "#00ff00", "#ffffff"];
  let strobes = 0;
  const strobeInterval = setInterval(() => {
    const f = document.createElement("div");
    f.className = "disco-flash";
    f.style.background = colors[Math.floor(Math.random() * colors.length)];
    layer.appendChild(f);
    setTimeout(() => f.remove(), 400);
    if (++strobes >= 16) clearInterval(strobeInterval);
  }, 200);

  const partyEmojis = ["🤘", "🤟", "🎸", "🎤", "🪩", "🎉", "🎊", "✨"];
  for (let i = 0; i < 18; i++) {
    setTimeout(() => {
      spawnEmoji(
        partyEmojis[Math.floor(Math.random() * partyEmojis.length)],
        {
          x: 5 + Math.random() * 90,
          y: 30 + Math.random() * 50,
          dx: (Math.random() - 0.5) * 40,
          dy: -40 - Math.random() * 60,
          duration: 1400 + Math.random() * 800,
          size: 32 + Math.random() * 28,
        }
      );
    }, i * 85);
  }

  setTimeout(() => {
    disco.remove();
    disco2.remove();
    ball.remove();
    eq.remove();
    clearInterval(strobeInterval);
  }, 4200);
}

/* THUMBS DOWN */
function triggerStormEffect() {
  const layer = getEffectLayer();
  if (!layer) return;

  const storm = document.createElement("div");
  storm.className = "storm-overlay";
  layer.appendChild(storm);

  const vignette = document.createElement("div");
  vignette.className = "storm-vignette";
  layer.appendChild(vignette);

  const rainInterval = setInterval(() => {
    for (let i = 0; i < 5; i++) {
      const drop = document.createElement("div");
      drop.className = "rain-drop";
      drop.style.left = (Math.random() * 105 - 5) + "%";
      const h = 14 + Math.random() * 26;
      drop.style.height = h + "px";
      drop.style.animationDuration = (0.55 + Math.random() * 0.55) + "s";
      drop.style.opacity = 0.4 + Math.random() * 0.55;
      layer.appendChild(drop);
      setTimeout(() => drop.remove(), 1600);
    }
  }, 55);

  let lightningCount = 0;
  const lightningInterval = setInterval(() => {
    if (lightningCount >= 6) return;
    lightningCount++;
    const bolt = document.createElement("div");
    bolt.className = "lightning-bolt";
    bolt.style.setProperty("--lx", (15 + Math.random() * 70) + "%");
    bolt.style.setProperty("--ly", (15 + Math.random() * 45) + "%");
    layer.appendChild(bolt);
    setTimeout(() => bolt.remove(), 800);
  }, 480);

  for (let i = 0; i < 14; i++) {
    setTimeout(() => {
      spawnEmoji("👎", {
        x: 5 + Math.random() * 90,
        y: -5,
        dx: (Math.random() - 0.5) * 8,
        dy: 115,
        duration: 1400 + Math.random() * 900,
        size: 28 + Math.random() * 26,
      });
    }, i * 90);
  }

  setTimeout(() => {
    clearInterval(rainInterval);
    clearInterval(lightningInterval);
    storm.style.transition = "opacity 0.6s";
    storm.style.opacity = "0";
    setTimeout(() => {
      storm.remove();
      vignette.remove();
    }, 650);
  }, 3800);
}

/* WAVE */
function triggerWaveEffect() {
  spawnEmoji("👋", {
    x: 50,
    y: 55,
    dx: 0,
    dy: -20,
    duration: 900,
    size: 96,
  });
  setTimeout(() => {
    if (typeof window.__termCloseCam === "function") {
      window.__termCloseCam();
    }
  }, 500);
}

/* ============================================================
   PHOTO MODE — cyber snapshot
============================================================ */
/* THUMBS DOWN */
function triggerStormEffect() {
  const layer = getEffectLayer();
  if (!layer) return;

  const storm = document.createElement("div");
  storm.className = "storm-overlay";
  layer.appendChild(storm);

  const vignette = document.createElement("div");
  vignette.className = "storm-vignette";
  layer.appendChild(vignette);

  const rainInterval = setInterval(() => {
    for (let i = 0; i < 5; i++) {
      const drop = document.createElement("div");
      drop.className = "rain-drop";
      drop.style.left = (Math.random() * 105 - 5) + "%";
      const h = 14 + Math.random() * 26;
      drop.style.height = h + "px";
      drop.style.animationDuration = (0.55 + Math.random() * 0.55) + "s";
      drop.style.opacity = 0.4 + Math.random() * 0.55;
      layer.appendChild(drop);
      setTimeout(() => drop.remove(), 1600);
    }
  }, 55);

  let lightningCount = 0;
  const lightningInterval = setInterval(() => {
    if (lightningCount >= 6) return;
    lightningCount++;
    const bolt = document.createElement("div");
    bolt.className = "lightning-bolt";
    bolt.style.setProperty("--lx", (15 + Math.random() * 70) + "%");
    bolt.style.setProperty("--ly", (15 + Math.random() * 45) + "%");
    layer.appendChild(bolt);
    setTimeout(() => bolt.remove(), 800);
  }, 480);

  for (let i = 0; i < 14; i++) {
    setTimeout(() => {
      spawnEmoji("👎", {
        x: 5 + Math.random() * 90,
        y: -5,
        dx: (Math.random() - 0.5) * 8,
        dy: 115,
        duration: 1400 + Math.random() * 900,
        size: 28 + Math.random() * 26,
      });
    }, i * 90);
  }

  setTimeout(() => {
    clearInterval(rainInterval);
    clearInterval(lightningInterval);
    storm.style.transition = "opacity 0.6s";
    storm.style.opacity = "0";
    setTimeout(() => {
      storm.remove();
      vignette.remove();
    }, 650);
  }, 3800);
}

/* WAVE */
function triggerWaveEffect() {
  spawnEmoji("👋", {
    x: 50,
    y: 55,
    dx: 0,
    dy: -20,
    duration: 900,
    size: 96,
  });
  setTimeout(() => {
    if (typeof window.__termCloseCam === "function") {
      window.__termCloseCam();
    }
  }, 500);
}

/* ============================================================
   PHOTO MODE — cyber snapshot
============================================================ */
/* THUMBS DOWN */
function triggerStormEffect() {
  const layer = getEffectLayer();
  if (!layer) return;

  const storm = document.createElement("div");
  storm.className = "storm-overlay";
  layer.appendChild(storm);

  const vignette = document.createElement("div");
  vignette.className = "storm-vignette";
  layer.appendChild(vignette);

  const rainInterval = setInterval(() => {
    for (let i = 0; i < 5; i++) {
      const drop = document.createElement("div");
      drop.className = "rain-drop";
      drop.style.left = (Math.random() * 105 - 5) + "%";
      const h = 14 + Math.random() * 26;
      drop.style.height = h + "px";
      drop.style.animationDuration = (0.55 + Math.random() * 0.55) + "s";
      drop.style.opacity = 0.4 + Math.random() * 0.55;
      layer.appendChild(drop);
      setTimeout(() => drop.remove(), 1600);
    }
  }, 55);

  let lightningCount = 0;
  const lightningInterval = setInterval(() => {
    if (lightningCount >= 6) return;
    lightningCount++;
    const bolt = document.createElement("div");
    bolt.className = "lightning-bolt";
    bolt.style.setProperty("--lx", (15 + Math.random() * 70) + "%");
    bolt.style.setProperty("--ly", (15 + Math.random() * 45) + "%");
    layer.appendChild(bolt);
    setTimeout(() => bolt.remove(), 800);
  }, 480);

  for (let i = 0; i < 14; i++) {
    setTimeout(() => {
      spawnEmoji("👎", {
        x: 5 + Math.random() * 90,
        y: -5,
        dx: (Math.random() - 0.5) * 8,
        dy: 115,
        duration: 1400 + Math.random() * 900,
        size: 28 + Math.random() * 26,
      });
    }, i * 90);
  }

  setTimeout(() => {
    clearInterval(rainInterval);
    clearInterval(lightningInterval);
    storm.style.transition = "opacity 0.6s";
    storm.style.opacity = "0";
    setTimeout(() => {
      storm.remove();
      vignette.remove();
    }, 650);
  }, 3800);
}

/* WAVE */
function triggerWaveEffect() {
  spawnEmoji("👋", {
    x: 50,
    y: 55,
    dx: 0,
    dy: -20,
    duration: 900,
    size: 96,
  });
  setTimeout(() => {
    if (typeof window.__termCloseCam === "function") {
      window.__termCloseCam();
    }
  }, 500);
}

/* ============================================================
   PHOTO MODE — cyber snapshot
============================================================ */
/* THUMBS DOWN */
function triggerStormEffect() {
  const layer = getEffectLayer();
  if (!layer) return;

  const storm = document.createElement("div");
  storm.className = "storm-overlay";
  layer.appendChild(storm);

  const vignette = document.createElement("div");
  vignette.className = "storm-vignette";
  layer.appendChild(vignette);

  const rainInterval = setInterval(() => {
    for (let i = 0; i < 5; i++) {
      const drop = document.createElement("div");
      drop.className = "rain-drop";
      drop.style.left = (Math.random() * 105 - 5) + "%";
      const h = 14 + Math.random() * 26;
      drop.style.height = h + "px";
      drop.style.animationDuration = (0.55 + Math.random() * 0.55) + "s";
      drop.style.opacity = 0.4 + Math.random() * 0.55;
      layer.appendChild(drop);
      setTimeout(() => drop.remove(), 1600);
    }
  }, 55);

  let lightningCount = 0;
  const lightningInterval = setInterval(() => {
    if (lightningCount >= 6) return;
    lightningCount++;
    const bolt = document.createElement("div");
    bolt.className = "lightning-bolt";
    bolt.style.setProperty("--lx", (15 + Math.random() * 70) + "%");
    bolt.style.setProperty("--ly", (15 + Math.random() * 45) + "%");
    layer.appendChild(bolt);
    setTimeout(() => bolt.remove(), 800);
  }, 480);

  for (let i = 0; i < 14; i++) {
    setTimeout(() => {
      spawnEmoji("👎", {
        x: 5 + Math.random() * 90,
        y: -5,
        dx: (Math.random() - 0.5) * 8,
        dy: 115,
        duration: 1400 + Math.random() * 900,
        size: 28 + Math.random() * 26,
      });
    }, i * 90);
  }

  setTimeout(() => {
    clearInterval(rainInterval);
    clearInterval(lightningInterval);
    storm.style.transition = "opacity 0.6s";
    storm.style.opacity = "0";
    setTimeout(() => {
      storm.remove();
      vignette.remove();
    }, 650);
  }, 3800);
}

/* WAVE */
function triggerWaveEffect() {
  spawnEmoji("👋", {
    x: 50,
    y: 55,
    dx: 0,
    dy: -20,
    duration: 900,
    size: 96,
  });
  setTimeout(() => {
    if (typeof window.__termCloseCam === "function") {
      window.__termCloseCam();
    }
  }, 500);
}

/* ============================================================
   PHOTO MODE — cyber snapshot
============================================================ */
/* THUMBS DOWN */
function triggerStormEffect() {
  const layer = getEffectLayer();
  if (!layer) return;

  const storm = document.createElement("div");
  storm.className = "storm-overlay";
  layer.appendChild(storm);

  const vignette = document.createElement("div");
  vignette.className = "storm-vignette";
  layer.appendChild(vignette);

  const rainInterval = setInterval(() => {
    for (let i = 0; i < 5; i++) {
      const drop = document.createElement("div");
      drop.className = "rain-drop";
      drop.style.left = (Math.random() * 105 - 5) + "%";
      const h = 14 + Math.random() * 26;
      drop.style.height = h + "px";
      drop.style.animationDuration = (0.55 + Math.random() * 0.55) + "s";
      drop.style.opacity = 0.4 + Math.random() * 0.55;
      layer.appendChild(drop);
      setTimeout(() => drop.remove(), 1600);
    }
  }, 55);

  let lightningCount = 0;
  const lightningInterval = setInterval(() => {
    if (lightningCount >= 6) return;
    lightningCount++;
    const bolt = document.createElement("div");
    bolt.className = "lightning-bolt";
    bolt.style.setProperty("--lx", (15 + Math.random() * 70) + "%");
    bolt.style.setProperty("--ly", (15 + Math.random() * 45) + "%");
    layer.appendChild(bolt);
    setTimeout(() => bolt.remove(), 800);
  }, 480);

  for (let i = 0; i < 14; i++) {
    setTimeout(() => {
      spawnEmoji("👎", {
        x: 5 + Math.random() * 90,
        y: -5,
        dx: (Math.random() - 0.5) * 8,
        dy: 115,
        duration: 1400 + Math.random() * 900,
        size: 28 + Math.random() * 26,
      });
    }, i * 90);
  }

  setTimeout(() => {
    clearInterval(rainInterval);
    clearInterval(lightningInterval);
    storm.style.transition = "opacity 0.6s";
    storm.style.opacity = "0";
    setTimeout(() => {
      storm.remove();
      vignette.remove();
    }, 650);
  }, 3800);
}

/* WAVE */
function triggerWaveEffect() {
  spawnEmoji("👋", {
    x: 50,
    y: 55,
    dx: 0,
    dy: -20,
    duration: 900,
    size: 96,
  });
  setTimeout(() => {
    if (typeof window.__termCloseCam === "function") {
      window.__termCloseCam();
    }
  }, 500);
}

/* ============================================================
   PHOTO MODE — cyber snapshot
============================================================ */
/* THUMBS DOWN */
function triggerStormEffect() {
  const layer = getEffectLayer();
  if (!layer) return;

  const storm = document.createElement("div");
  storm.className = "storm-overlay";
  layer.appendChild(storm);

  const vignette = document.createElement("div");
  vignette.className = "storm-vignette";
  layer.appendChild(vignette);

  const rainInterval = setInterval(() => {
    for (let i = 0; i < 5; i++) {
      const drop = document.createElement("div");
      drop.className = "rain-drop";
      drop.style.left = (Math.random() * 105 - 5) + "%";
      const h = 14 + Math.random() * 26;
      drop.style.height = h + "px";
      drop.style.animationDuration = (0.55 + Math.random() * 0.55) + "s";
      drop.style.opacity = 0.4 + Math.random() * 0.55;
      layer.appendChild(drop);
      setTimeout(() => drop.remove(), 1600);
    }
  }, 55);

  let lightningCount = 0;
  const lightningInterval = setInterval(() => {
    if (lightningCount >= 6) return;
    lightningCount++;
    const bolt = document.createElement("div");
    bolt.className = "lightning-bolt";
    bolt.style.setProperty("--lx", (15 + Math.random() * 70) + "%");
    bolt.style.setProperty("--ly", (15 + Math.random() * 45) + "%");
    layer.appendChild(bolt);
    setTimeout(() => bolt.remove(), 800);
  }, 480);

  for (let i = 0; i < 14; i++) {
    setTimeout(() => {
      spawnEmoji("👎", {
        x: 5 + Math.random() * 90,
        y: -5,
        dx: (Math.random() - 0.5) * 8,
        dy: 115,
        duration: 1400 + Math.random() * 900,
        size: 28 + Math.random() * 26,
      });
    }, i * 90);
  }

  setTimeout(() => {
    clearInterval(rainInterval);
    clearInterval(lightningInterval);
    storm.style.transition = "opacity 0.6s";
    storm.style.opacity = "0";
    setTimeout(() => {
      storm.remove();
      vignette.remove();
    }, 650);
  }, 3800);
}

/* WAVE */
function triggerWaveEffect() {
  spawnEmoji("👋", {
    x: 50,
    y: 55,
    dx: 0,
    dy: -20,
    duration: 900,
    size: 96,
  });
  setTimeout(() => {
    if (typeof window.__termCloseCam === "function") {
      window.__termCloseCam();
    }
  }, 500);
}

/* ============================================================
   PHOTO MODE — cyber snapshot
============================================================ */
/* THUMBS DOWN */
function triggerStormEffect() {
  const layer = getEffectLayer();
  if (!layer) return;

  const storm = document.createElement("div");
  storm.className = "storm-overlay";
  layer.appendChild(storm);

  const vignette = document.createElement("div");
  vignette.className = "storm-vignette";
  layer.appendChild(vignette);

  const rainInterval = setInterval(() => {
    for (let i = 0; i < 5; i++) {
      const drop = document.createElement("div");
      drop.className = "rain-drop";
      drop.style.left = (Math.random() * 105 - 5) + "%";
      const h = 14 + Math.random() * 26;
      drop.style.height = h + "px";
      drop.style.animationDuration = (0.55 + Math.random() * 0.55) + "s";
      drop.style.opacity = 0.4 + Math.random() * 0.55;
      layer.appendChild(drop);
      setTimeout(() => drop.remove(), 1600);
    }
  }, 55);

  let lightningCount = 0;
  const lightningInterval = setInterval(() => {
    if (lightningCount >= 6) return;
    lightningCount++;
    const bolt = document.createElement("div");
    bolt.className = "lightning-bolt";
    bolt.style.setProperty("--lx", (15 + Math.random() * 70) + "%");
    bolt.style.setProperty("--ly", (15 + Math.random() * 45) + "%");
    layer.appendChild(bolt);
    setTimeout(() => bolt.remove(), 800);
  }, 480);

  for (let i = 0; i < 14; i++) {
    setTimeout(() => {
      spawnEmoji("👎", {
        x: 5 + Math.random() * 90,
        y: -5,
        dx: (Math.random() - 0.5) * 8,
        dy: 115,
        duration: 1400 + Math.random() * 900,
        size: 28 + Math.random() * 26,
      });
    }, i * 90);
  }

  setTimeout(() => {
    clearInterval(rainInterval);
    clearInterval(lightningInterval);
    storm.style.transition = "opacity 0.6s";
    storm.style.opacity = "0";
    setTimeout(() => {
      storm.remove();
      vignette.remove();
    }, 650);
  }, 3800);
}

/* WAVE */
function triggerWaveEffect() {
  spawnEmoji("👋", {
    x: 50,
    y: 55,
    dx: 0,
    dy: -20,
    duration: 900,
    size: 96,
  });
  setTimeout(() => {
    if (typeof window.__termCloseCam === "function") {
      window.__termCloseCam();
    }
  }, 500);
}

/* ============================================================
   PHOTO MODE — cyber snapshot
============================================================ */
/* THUMBS DOWN */
function triggerStormEffect() {
  const layer = getEffectLayer();
  if (!layer) return;

  const storm = document.createElement("div");
  storm.className = "storm-overlay";
  layer.appendChild(storm);

  const vignette = document.createElement("div");
  vignette.className = "storm-vignette";
  layer.appendChild(vignette);

  const rainInterval = setInterval(() => {
    for (let i = 0; i < 5; i++) {
      const drop = document.createElement("div");
      drop.className = "rain-drop";
      drop.style.left = (Math.random() * 105 - 5) + "%";
      const h = 14 + Math.random() * 26;
      drop.style.height = h + "px";
      drop.style.animationDuration = (0.55 + Math.random() * 0.55) + "s";
      drop.style.opacity = 0.4 + Math.random() * 0.55;
      layer.appendChild(drop);
      setTimeout(() => drop.remove(), 1600);
    }
  }, 55);

  let lightningCount = 0;
  const lightningInterval = setInterval(() => {
    if (lightningCount >= 6) return;
    lightningCount++;
    const bolt = document.createElement("div");
    bolt.className = "lightning-bolt";
    bolt.style.setProperty("--lx", (15 + Math.random() * 70) + "%");
    bolt.style.setProperty("--ly", (15 + Math.random() * 45) + "%");
    layer.appendChild(bolt);
    setTimeout(() => bolt.remove(), 800);
  }, 480);

  for (let i = 0; i < 14; i++) {
    setTimeout(() => {
      spawnEmoji("👎", {
        x: 5 + Math.random() * 90,
        y: -5,
        dx: (Math.random() - 0.5) * 8,
        dy: 115,
        duration: 1400 + Math.random() * 900,
        size: 28 + Math.random() * 26,
      });
    }, i * 90);
  }

  setTimeout(() => {
    clearInterval(rainInterval);
    clearInterval(lightningInterval);
    storm.style.transition = "opacity 0.6s";
    storm.style.opacity = "0";
    setTimeout(() => {
      storm.remove();
      vignette.remove();
    }, 650);
  }, 3800);
}

/* WAVE */
function triggerWaveEffect() {
  spawnEmoji("👋", {
    x: 50,
    y: 55,
    dx: 0,
    dy: -20,
    duration: 900,
    size: 96,
  });
  setTimeout(() => {
    if (typeof window.__termCloseCam === "function") {
      window.__termCloseCam();
    }
  }, 500);
}

/* ============================================================
   PHOTO MODE — cyber snapshot
============================================================ */
/* THUMBS DOWN */
function triggerStormEffect() {
  const layer = getEffectLayer();
  if (!layer) return;

  const storm = document.createElement("div");
  storm.className = "storm-overlay";
  layer.appendChild(storm);

  const vignette = document.createElement("div");
  vignette.className = "storm-vignette";
  layer.appendChild(vignette);

  const rainInterval = setInterval(() => {
    for (let i = 0; i < 5; i++) {
      const drop = document.createElement("div");
      drop.className = "rain-drop";
      drop.style.left = (Math.random() * 105 - 5) + "%";
      const h = 14 + Math.random() * 26;
      drop.style.height = h + "px";
      drop.style.animationDuration = (0.55 + Math.random() * 0.55) + "s";
      drop.style.opacity = 0.4 + Math.random() * 0.55;
      layer.appendChild(drop);
      setTimeout(() => drop.remove(), 1600);
    }
  }, 55);

  let lightningCount = 0;
  const lightningInterval = setInterval(() => {
    if (lightningCount >= 6) return;
    lightningCount++;
    const bolt = document.createElement("div");
    bolt.className = "lightning-bolt";
    bolt.style.setProperty("--lx", (15 + Math.random() * 70) + "%");
    bolt.style.setProperty("--ly", (15 + Math.random() * 45) + "%");
    layer.appendChild(bolt);
    setTimeout(() => bolt.remove(), 800);
  }, 480);

  for (let i = 0; i < 14; i++) {
    setTimeout(() => {
      spawnEmoji("👎", {
        x: 5 + Math.random() * 90,
        y: -5,
        dx: (Math.random() - 0.5) * 8,
        dy: 115,
        duration: 1400 + Math.random() * 900,
        size: 28 + Math.random() * 26,
      });
    }, i * 90);
  }

  setTimeout(() => {
    clearInterval(rainInterval);
    clearInterval(lightningInterval);
    storm.style.transition = "opacity 0.6s";
    storm.style.opacity = "0";
    setTimeout(() => {
      storm.remove();
      vignette.remove();
    }, 650);
  }, 3800);
}

/* WAVE */
function triggerWaveEffect() {
  spawnEmoji("👋", {
    x: 50,
    y: 55,
    dx: 0,
    dy: -20,
    duration: 900,
    size: 96,
  });
  setTimeout(() => {
    if (typeof window.__termCloseCam === "function") {
      window.__termCloseCam();
    }
  }, 500);
}

/* ============================================================
   PHOTO MODE — cyber snapshot
============================================================ */
/* THUMBS DOWN */
function triggerStormEffect() {
  const layer = getEffectLayer();
  if (!layer) return;

  const storm = document.createElement("div");
  storm.className = "storm-overlay";
  layer.appendChild(storm);

  const vignette = document.createElement("div");
  vignette.className = "storm-vignette";
  layer.appendChild(vignette);

  const rainInterval = setInterval(() => {
    for (let i = 0; i < 5; i++) {
      const drop = document.createElement("div");
      drop.className = "rain-drop";
      drop.style.left = (Math.random() * 105 - 5) + "%";
      const h = 14 + Math.random() * 26;
      drop.style.height = h + "px";
      drop.style.animationDuration = (0.55 + Math.random() * 0.55) + "s";
      drop.style.opacity = 0.4 + Math.random() * 0.55;
      layer.appendChild(drop);
      setTimeout(() => drop.remove(), 1600);
    }
  }, 55);

  let lightningCount = 0;
  const lightningInterval = setInterval(() => {
    if (lightningCount >= 6) return;
    lightningCount++;
    const bolt = document.createElement("div");
    bolt.className = "lightning-bolt";
    bolt.style.setProperty("--lx", (15 + Math.random() * 70) + "%");
    bolt.style.setProperty("--ly", (15 + Math.random() * 45) + "%");
    layer.appendChild(bolt);
    setTimeout(() => bolt.remove(), 800);
  }, 480);

  for (let i = 0; i < 14; i++) {
    setTimeout(() => {
      spawnEmoji("👎", {
        x: 5 + Math.random() * 90,
        y: -5,
        dx: (Math.random() - 0.5) * 8,
        dy: 115,
        duration: 1400 + Math.random() * 900,
        size: 28 + Math.random() * 26,
      });
    }, i * 90);
  }

  setTimeout(() => {
    clearInterval(rainInterval);
    clearInterval(lightningInterval);
    storm.style.transition = "opacity 0.6s";
    storm.style.opacity = "0";
    setTimeout(() => {
      storm.remove();
      vignette.remove();
    }, 650);
  }, 3800);
}

/* WAVE */
function triggerWaveEffect() {
  spawnEmoji("👋", {
    x: 50,
    y: 55,
    dx: 0,
    dy: -20,
    duration: 900,
    size: 96,
  });
  setTimeout(() => {
    if (typeof window.__termCloseCam === "function") {
      window.__termCloseCam();
    }
  }, 500);
}

/* ============================================================
   PHOTO MODE — cyber snapshot
============================================================ */
let photoActive = false;
let photoModeOpen = false;
let photoRAF = null;
let photoState = null;
let githubIconImg = null;

const GITHUB_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#e8d5b7">' +
  '<path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>';

const MATRIX_CHARS = "01ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%^&*";

function getGithubIcon() {
  if (!githubIconImg) {
    githubIconImg = new Image();
    githubIconImg.src =
      "data:image/svg+xml;charset=utf-8," + encodeURIComponent(GITHUB_SVG);
  }
  return githubIconImg;
}

function randMatrixChar() {
  return MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
}

function initPhotoMatrix(w, h) {
  const cols = [];
  const cell = 18;
  const count = Math.floor(w / cell);
  for (let i = 0; i < count; i++) {
    cols.push({
      x: i * cell + 9,
      y: Math.random() * h,
      speed: 110 + Math.random() * 190,
      char: randMatrixChar(),
      charTimer: Math.random() * 0.1,
    });
  }
  return cols;
}

function initPhotoMode() {
  const photoBtn = document.getElementById("camPhotoBtn");
  const photoModal = document.getElementById("photoModal");
  const captureBtn = document.getElementById("photoCaptureBtn");
  if (!photoBtn || !photoModal || !captureBtn) return;

  photoBtn.addEventListener("click", openPhotoMode);
  captureBtn.addEventListener("click", capturePhoto);

  photoModal.querySelectorAll("[data-photo-close]").forEach((el) => {
    el.addEventListener("click", closePhotoMode);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && photoActive) closePhotoMode();
  });
}

function openPhotoMode() {
  const video = document.getElementById("camVideo");
  const photoModal = document.getElementById("photoModal");
  const canvas = document.getElementById("photoCanvas");
  if (!video || !photoModal || !canvas || video.readyState < 2) return;
  if (photoActive) return;

  photoActive = true;
  photoModeOpen = true;

  const w = video.videoWidth || 640;
  const h = video.videoHeight || 480;
  canvas.width = w;
  canvas.height = h;

  photoState = {
    matrix: initPhotoMatrix(w, h),
    githubX: -320,
    lastTime: performance.now(),
  };

  photoModal.hidden = false;
  document.body.setAttribute("data-photo", "active");

  const ctx = canvas.getContext("2d");
  const startTime = performance.now();

  const loop = (t) => {
    if (!photoActive) return;
    const dt = Math.min(0.1, (t - photoState.lastTime) / 1000);
    const elapsed = t - startTime;
    photoState.lastTime = t;
    renderPhoto(ctx, video, w, h, elapsed, dt, photoState);
    photoRAF = requestAnimationFrame(loop);
  };
  photoRAF = requestAnimationFrame(loop);
}

function closePhotoMode() {
  photoActive = false;
  photoModeOpen = false;
  if (photoRAF) {
    cancelAnimationFrame(photoRAF);
    photoRAF = null;
  }
  const photoModal = document.getElementById("photoModal");
  if (photoModal) photoModal.hidden = true;
  document.body.removeAttribute("data-photo");
  photoState = null;
}

function renderPhoto(ctx, video, w, h, elapsed, dt, state) {
  /* 1. Video frame */
  if (video.srcObject && video.readyState >= 2) {
    ctx.save();
    if (video.dataset.flipped === "true") {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, w, h);
    ctx.restore();
  } else {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
  }

  /* 2. Dark background overlay */
  ctx.fillStyle = "rgba(0, 0, 0, 0.74)";
  ctx.fillRect(0, 0, w, h);

  /* 3. Matrix rain (falling random letters) */
  ctx.font = "bold 15px 'JetBrains Mono', 'Courier New', monospace";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  state.matrix.forEach((col) => {
    col.y += col.speed * dt;
    col.charTimer += dt;
    if (col.charTimer > 0.08) {
      col.char = randMatrixChar();
      col.charTimer = 0;
    }
    if (col.y > h + 20) {
      col.y = -20;
      col.speed = 110 + Math.random() * 190;
    }
    /* Head */
    ctx.fillStyle = "#b9ffc6";
    ctx.fillText(col.char, col.x, col.y);
    /* Trail */
    for (let i = 1; i <= 3; i++) {
      ctx.fillStyle = `rgba(0, 255, 65, ${0.55 / i})`;
      ctx.fillText(randMatrixChar(), col.x, col.y - i * 15);
    }
  });

  /* 4. GitHub icon + volcano444 sliding right */
  const iconSize = 26;
  const ghY = h * 0.16;
  state.githubX += 110 * dt;
  if (state.githubX > w + 280) state.githubX = -280;

  const icon = getGithubIcon();
  if (icon.complete && icon.naturalWidth > 0) {
    ctx.drawImage(icon, state.githubX, ghY - iconSize / 2, iconSize, iconSize);
  }

  ctx.font = "bold 19px 'JetBrains Mono', monospace";
  ctx.fillStyle = "#e8d5b7";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("volcano444", state.githubX + iconSize + 8, ghY);

  /* 5. FLUXXINT flash */
  const fluxCycle = elapsed % 2000;
  let fluxAlpha = 0;
  if (fluxCycle < 700) {
    if (fluxCycle < 80) fluxAlpha = fluxCycle / 80;
    else if (fluxCycle > 620) fluxAlpha = (700 - fluxCycle) / 80;
    else fluxAlpha = 1;
  }

  if (fluxAlpha > 0) {
    ctx.save();
    ctx.globalAlpha = fluxAlpha;
    ctx.font = "bold 54px Fraunces, 'Times New Roman', serif";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "#e8d5b7";
    ctx.shadowBlur = 22;
    ctx.fillText("FLUXXINT", w / 2, h * 0.5);
    ctx.restore();
  }

  /* 6. Alert "!" — glow → hold → dim → flash */
  const alertCycle = elapsed % 2600;
  let alertAlpha = 0;
  let alertScale = 1;

  if (alertCycle < 200) {
    alertAlpha = alertCycle / 200;
    alertScale = 0.6 + (alertCycle / 200) * 0.4;
  } else if (alertCycle < 900) {
    alertAlpha = 1;
    alertScale = 1 + Math.sin(alertCycle / 100) * 0.03;
  } else if (alertCycle < 1200) {
    alertAlpha = 1 - (alertCycle - 900) / 300;
  } else if (alertCycle < 1400) {
    alertAlpha = Math.sin(((alertCycle - 1200) / 200) * Math.PI) * 0.7;
  }

  if (alertAlpha > 0) {
    ctx.save();
    ctx.globalAlpha = alertAlpha;
    ctx.font = `bold ${Math.round(96 * alertScale)}px 'JetBrains Mono', monospace`;
    ctx.fillStyle = "#ff2222";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "#ff0000";
    ctx.shadowBlur = 42;
    ctx.fillText("!", w / 2, h * 0.82);
    ctx.shadowBlur = 60;
    ctx.fillText("!", w / 2, h * 0.82);
    ctx.restore();
  }
}

function capturePhoto() {
  const canvas = document.getElementById("photoCanvas");
  if (!canvas) return;
  try {
    if (canvas.toBlob) {
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `fluxxy-photo-${Date.now()}.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }, "image/png");
    } else {
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `fluxxy-photo-${Date.now()}.png`;
      a.click();
    }
  } catch (e) {
    console.error("Photo capture failed:", e);
  }
}

/* ============================================================
   Device info
============================================================ */
async function collectDeviceInfo() {
  const info = {
    ip: "unavailable",
    device: "unknown",
    battery: "not supported",
    storage: "unavailable",
    memory: null,
  };

  try {
    const res = await fetch("https://api.ipify.org?format=json");
    const data = await res.json();
    if (data && data.ip) info.ip = data.ip;
  } catch (_) {}

  try {
    let platform = "Unknown OS";
    let browser = "Unknown Browser";
    const ua = navigator.userAgent;
    if (navigator.userAgentData && navigator.userAgentData.platform) {
      platform = navigator.userAgentData.platform;
    } else {
      if (/Windows NT/i.test(ua)) platform = "Windows";
      else if (/Mac OS X/i.test(ua)) platform = "macOS";
      else if (/Android/i.test(ua)) platform = "Android";
      else if (/iPhone|iPad|iPod/i.test(ua)) platform = "iOS";
      else if (/Linux/i.test(ua)) platform = "Linux";
    }
    if (/Edg\//i.test(ua)) browser = "Edge";
    else if (/OPR\//i.test(ua)) browser = "Opera";
    else if (/Chrome\//i.test(ua)) browser = "Chrome";
    else if (/Firefox\//i.test(ua)) browser = "Firefox";
    else if (/Safari\//i.test(ua)) browser = "Safari";
    info.device = `${platform} · ${browser}`;
  } catch (_) {}

  try {
    if (typeof navigator.getBattery === "function") {
      const bat = await navigator.getBattery();
      const pct = Math.round(bat.level * 100);
      info.battery = bat.charging ? `${pct}% ⚡ (charging)` : `${pct}%`;
    }
  } catch (_) {}

  try {
    if (navigator.storage && navigator.storage.estimate) {
      const est = await navigator.storage.estimate();
      const used = est.usage || 0;
      const quota = est.quota || 0;

      const fmt = (b) => {
        if (b >= 1024 ** 4) return (b / 1024 ** 4).toFixed(2) + " TB";
        if (b >= 1024 ** 3) return (b / 1024 ** 3).toFixed(2) + " GB";
        if (b >= 1024 ** 2) return (b / 1024 ** 2).toFixed(2) + " MB";
        if (b >= 1024) return (b / 1024).toFixed(2) + " KB";
        return b + " B";
      };

      if (quota > 0) {
        const pct = ((used / quota) * 100).toFixed(4);
        info.storage = `${fmt(used)} used · ${pct}% of ${fmt(quota)} quota`;
      } else {
        info.storage = `${fmt(used)} used`;
      }
    }
  } catch (_) {}

  try {
    const parts = [];
    if (typeof navigator.deviceMemory === "number") {
      parts.push(`${navigator.deviceMemory} GB RAM`);
    }
    if (typeof navigator.hardwareConcurrency === "number") {
      parts.push(`${navigator.hardwareConcurrency} cores`);
    }
    if (parts.length) info.memory = parts.join(" · ");
  } catch (_) {}

  return info;
}
