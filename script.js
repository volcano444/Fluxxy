/* ============================================================
   Fluxxxy Portfolio — script.js (with gesture detection)
============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  initReveal();
  initHeroScroll();
  initImageFallback();
  initTerminal();
  initLightbox();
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
    promptEl.textContent = `fluxxxy@portfolio:${currentDir}$`;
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
    line.textContent = `fluxxxy@portfolio:${currentDir}$ ${cmd}`;
    body.appendChild(line);
    body.scrollTop = body.scrollHeight;
  };

  const showBanner = () => {
    append("Fluxxxy Terminal · v1.3", "terminal__line--info");
    append("──────────────────────────────────────", "terminal__line--dim");
    append('Welcome. Type "help" to see available commands.', "terminal__line--out");
    appendEmpty();
  };

  /* ---------- Filesystem ---------- */
  const fileSystem = {
    "~": [
      { perms: "drwxr-xr-x", links: "2", owner: "fluxxxy", group: "fluxxxy", size: "4096", date: "Dec 20 12:00", name: "contact-me" },
      { perms: "drwxr-xr-x", links: "2", owner: "fluxxxy", group: "fluxxxy", size: "4096", date: "Dec 20 12:00", name: "FLUXXINT" },
      { perms: "drwxr-xr-x", links: "2", owner: "fluxxxy", group: "fluxxxy", size: "4096", date: "Dec 20 12:00", name: "my-device" },
      { perms: "-rwxr-xr-x", links: "1", owner: "fluxxxy", group: "fluxxxy", size: " 512", date: "Dec 20 12:00", name: "close-cam" },
      { perms: "-rwxr-xr-x", links: "1", owner: "fluxxxy", group: "fluxxxy", size: " 512", date: "Dec 20 12:00", name: "number-checker" },
      { perms: "-rwxr-xr-x", links: "1", owner: "fluxxxy", group: "fluxxxy", size: " 512", date: "Dec 20 12:00", name: "open-cam" },
    ],
    "~/contact-me": [
      { perms: "-rw-r--r--", links: "1", owner: "fluxxxy", group: "fluxxxy", size: " 142", date: "Dec 20 12:00", name: "info.txt" },
    ],
    "~/FLUXXINT": [
      { perms: "-rw-r--r--", links: "1", owner: "fluxxxy", group: "fluxxxy", size: " 512", date: "Dec 20 12:00", name: "README.md" },
    ],
    "~/my-device": [
      { perms: "-rw-r--r--", links: "1", owner: "fluxxxy", group: "fluxxxy", size: "dynamic", date: "Dec 20 12:00", name: "system.info" },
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
      "  open-cam           open live camera + gesture detection",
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

  const cmdPwd = () => append(`/home/fluxxxy${currentDir.slice(1)}`, "terminal__line--out");
  const cmdWhoami = () => append("Fluxxxy", "terminal__line--out");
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
    append(`Storage      : ${info.storage}`, "terminal__line--out");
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
    append("GitHub : github.com/volcano444", "terminal__line--out");
    append("──────────────────────────────────────", "terminal__line--dim");
    appendEmpty();
  };

  const cmdContact = () => {
    append("Entering contact-me...", "terminal__line--dim");
    appendEmpty();
    append("[ contact-me ]", "terminal__line--info");
    append("──────────────────────────────────────", "terminal__line--dim");
    append("Email    : hello@fluxxxy.dev", "terminal__line--out");
    append("GitHub   : github.com/volcano444", "terminal__line--out");
    append("Telegram : t.me/+hnw_je21UYI4Y2Q9", "terminal__line--out");
    append("──────────────────────────────────────", "terminal__line--dim");
    appendEmpty();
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
    }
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
    if (e.key === "Escape" && activeStream) stopCam();
  });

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

const COOLDOWNS = { fist: 2000, heart: 1500, rock: 2800, wave: 1000 };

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
          logTerm("  👊 fist · 🫶 heart · 🤘 rock · 👋 wave", "terminal__line--dim");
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
  const indexTip = landmarks[8];
  const tiDist = Math.hypot(
    thumbTip.x - indexTip.x,
    thumbTip.y - indexTip.y
  );

  // Fist — all 4 fingers folded
  if (!index && !middle && !ring && !pinky) return "fist";

  // Rock / Metal — index + pinky up, middle + ring folded
  if (index && !middle && !ring && pinky) return "rock";

  // Heart (finger heart) — thumb & index tips close, middle + ring up
  if (tiDist < 0.055 && middle && ring) return "heart";

  // Open palm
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

  const emojiMap = { fist: "👊", heart: "🫶", rock: "🤘", wave: "👋" };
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
  }
}

/* ============================================================
   EFFECTS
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

function triggerFistEffect() {
  const layer = getEffectLayer();
  if (!layer) return;

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.classList.add("crack-svg");
  const w = window.innerWidth;
  const h = window.innerHeight;
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.setAttribute("preserveAspectRatio", "xMidYMid slice");

  const cx = w * (0.35 + Math.random() * 0.3);
  const cy = h * (0.35 + Math.random() * 0.3);
  const rays = 12 + Math.floor(Math.random() * 6);

  for (let i = 0; i < rays; i++) {
    const angle = (i / rays) * Math.PI * 2 + Math.random() * 0.4;
    const segLen = Math.min(w, h) * (0.15 + Math.random() * 0.35);
    const steps = 4 + Math.floor(Math.random() * 3);
    let d = `M ${cx.toFixed(1)} ${cy.toFixed(1)}`;
    for (let s = 1; s <= steps; s++) {
      const r = segLen * (s / steps);
      const jitter = (Math.random() - 0.5) * 24;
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
  setTimeout(() => svg.remove(), 1600);

  for (let i = 0; i < 3; i++) {
    setTimeout(() => {
      spawnEmoji("👊", {
        x: 20 + Math.random() * 60,
        y: -5,
        dx: (Math.random() - 0.5) * 20,
        dy: 110,
        duration: 800 + Math.random() * 300,
        size: 42 + Math.random() * 18,
      });
    }, i * 100);
  }
}

function triggerHeartEffect() {
  const count = 28;
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      spawnEmoji("❤️", {
        x: 5 + Math.random() * 90,
        y: 105,
        dx: (Math.random() - 0.5) * 15,
        dy: -115,
        duration: 2200 + Math.random() * 1200,
        size: 22 + Math.random() * 22,
      });
    }, i * 70);
  }
}

function triggerRockEffect() {
  const layer = getEffectLayer();
  if (!layer) return;

  const disco = document.createElement("div");
  disco.className = "disco-laser";
  layer.appendChild(disco);

  let strobes = 0;
  const strobeInterval = setInterval(() => {
    const f = document.createElement("div");
    f.className = "disco-flash";
    layer.appendChild(f);
    setTimeout(() => f.remove(), 400);
    if (++strobes >= 7) clearInterval(strobeInterval);
  }, 340);

  setTimeout(() => {
    disco.remove();
    clearInterval(strobeInterval);
  }, 2800);

  for (let i = 0; i < 6; i++) {
    setTimeout(() => {
      spawnEmoji(Math.random() < 0.5 ? "🤘" : "🤟", {
        x: 10 + Math.random() * 80,
        y: 50 + Math.random() * 30,
        dx: (Math.random() - 0.5) * 30,
        dy: -30 - Math.random() * 30,
        duration: 1400 + Math.random() * 600,
        size: 38 + Math.random() * 20,
      });
    }, i * 120);
  }
}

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
   Device info
============================================================ */
async function collectDeviceInfo() {
  const info = {
    ip: "unavailable",
    device: "unknown",
    battery: "not supported",
    storage: "unavailable",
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
      const total = est.quota / 1024 ** 3;
      const used = est.usage / 1024 ** 3;
      const free = total - used;
      info.storage = `${free.toFixed(2)} GB free / ${total.toFixed(
        2
      )} GB total`;
    }
  } catch (_) {}

  return info;
}