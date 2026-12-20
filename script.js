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
    append("GitHub : github.com/volcano444", "terminal__line--out");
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
      'WhatsApp : <a href="whatsapp.com/channel/120363123456789012" ' +
      'target="_blank" rel="noopener">' +
      "whatsapp.com/channel/0029VbDsPB4C1FuJcFjbgV1t</a>";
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
      'Telegram : <a href="t.me/fluxxy_444" ' +
      'target="_blank" rel="noopener">' +
      "t.me/fluxxy_444</a>";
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
  window.__termCloseCam
