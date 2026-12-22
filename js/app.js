/* ======================================================================
   CARTÃO DE NATAL VINTAGE & FRUFRU — INTERATIVIDADE
   Abrir/fechar cartão, lightbox de polaroids, neve suave e brilhos!
   ====================================================================== */

(function () {
  let snowEnabled = true;

  function showToast(text) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const el = document.createElement("div");
    el.className = "toast-msg";
    el.textContent = text;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "all 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, 2800);
  }

  // ── 1. ABRIR / FECHAR O CARTÃO ────────────────────────────────────────
  const coverEl = document.getElementById("card-cover");
  const insideEl = document.getElementById("card-inside");

  document.getElementById("btn-open-card")?.addEventListener("click", () => {
    coverEl.classList.add("hidden");
    insideEl.classList.remove("hidden");
    insideEl.classList.remove("card-reveal");
    void insideEl.offsetWidth;
    insideEl.classList.add("card-reveal");
    window.scrollTo({ top: 0, behavior: "smooth" });
    burstFestive(70);
    showToast("✦ Feliz Natal, pai Alexandre! ✦");
  });

  document.getElementById("btn-back-cover")?.addEventListener("click", () => {
    insideEl.classList.add("hidden");
    coverEl.classList.remove("hidden");
    coverEl.classList.remove("card-reveal");
    void coverEl.offsetWidth;
    coverEl.classList.add("card-reveal");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // ── 2. LIGHTBOX DE POLAROIDS ──────────────────────────────────────────
  const lightbox = document.getElementById("photo-lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbCaption = document.getElementById("lightbox-caption");

  function openLightbox(src, caption) {
    if (!lightbox) return;
    lbImg.src = src;
    lbImg.alt = caption || "";
    lbCaption.textContent = caption || "";
    lightbox.classList.remove("hidden");
  }

  function closeLightbox() {
    lightbox?.classList.add("hidden");
  }

  document.querySelectorAll(".js-zoom-photo").forEach((fig) => {
    fig.addEventListener("click", () => {
      openLightbox(fig.dataset.src, fig.dataset.caption);
    });
  });

  document.getElementById("lightbox-close")?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  // ── 3. NEVE & ESTRELINHAS DOURADAS SUAVES ─────────────────────────────
  function initSnow() {
    const canvas = document.getElementById("snow-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const count = w < 640 ? 30 : 52;
    const flakes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.6 + 1,
      vy: Math.random() * 0.55 + 0.25,
      vx: (Math.random() - 0.5) * 0.35,
      gold: Math.random() > 0.62,
      alpha: Math.random() * 0.55 + 0.25
    }));

    window.addEventListener("resize", () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    function draw() {
      ctx.clearRect(0, 0, w, h);
      if (snowEnabled) {
        for (const f of flakes) {
          f.y += f.vy;
          f.x += f.vx + Math.sin(f.y * 0.012) * 0.16;
          if (f.y > h + 8) { f.y = -8; f.x = Math.random() * w; }
          if (f.x > w + 8) f.x = -8;
          if (f.x < -8) f.x = w + 8;

          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = f.gold
            ? `rgba(229, 193, 106, ${f.alpha})`
            : `rgba(255, 250, 240, ${f.alpha})`;
          ctx.fill();
        }
      }
      requestAnimationFrame(draw);
    }
    draw();
  }

  document.getElementById("btn-toggle-snow")?.addEventListener("click", () => {
    snowEnabled = !snowEnabled;
    document.getElementById("snow-canvas")?.classList.toggle("paused", !snowEnabled);
    document.getElementById("snow-label").textContent = snowEnabled ? "Neve: ON" : "Neve: OFF";
  });

  // ── 4. CONFETE / ESTRELINHAS FESTIVAS ─────────────────────────────────
  let particles = [];
  let running = false;

  function burstFestive(amount = 85) {
    const canvas = document.getElementById("confetti-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#be3133", "#1f5338", "#e5c16a", "#fcf7ec", "#c1933b"];
    const cx = canvas.width / 2;
    const cy = canvas.height * 0.36;

    for (let i = 0; i < amount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = Math.random() * 7 + 2.5;
      particles.push({
        x: cx + (Math.random() - 0.5) * 120,
        y: cy + (Math.random() - 0.5) * 40,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 3,
        size: Math.random() * 7 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: Math.random() * 0.011 + 0.007,
        rot: Math.random() * Math.PI,
        isStar: Math.random() > 0.55
      });
    }

    if (!running) {
      running = true;
      function frame() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles = particles.filter((p) => p.life > 0);
        for (const p of particles) {
          p.vy += 0.14;
          p.x += p.vx;
          p.y += p.vy;
          p.rot += 0.09;
          p.life -= p.decay;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          if (p.isStar) {
            ctx.beginPath();
            ctx.moveTo(0, -p.size);
            ctx.lineTo(p.size * 0.35, -p.size * 0.35);
            ctx.lineTo(p.size, 0);
            ctx.lineTo(p.size * 0.35, p.size * 0.35);
            ctx.lineTo(0, p.size);
            ctx.lineTo(-p.size * 0.35, p.size * 0.35);
            ctx.lineTo(-p.size, 0);
            ctx.lineTo(-p.size * 0.35, -p.size * 0.35);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          }
          ctx.restore();
        }
        if (particles.length > 0) {
          requestAnimationFrame(frame);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          running = false;
        }
      }
      frame();
    }
  }

  document.getElementById("btn-celebrate")?.addEventListener("click", () => {
    burstFestive(100);
    showToast("✦ Um ótimo Natal pra você, Alexandre! ✦");
  });

  initSnow();
})();
