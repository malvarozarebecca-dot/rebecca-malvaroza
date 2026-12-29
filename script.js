// ==========================================================================
// Rebecca Malvaroza — Interactive Personal Branding Logic
// Supports: ID/EN toggle, Achievement filtering + detail modal, Experience
// tabs, copy-to-clipboard toast,
// WhatsApp/Email inquiry composer, scroll spy.
// ==========================================================================

(() => {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const state = {
    lang: "id",
    achFilter: "all",
    expTab: "brand"
  };

  // Minimal clean monoline SVG icons
  const ICONS = {
    crown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"></path></svg>`,
    mic: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" x2="12" y1="19" y2="22"></line></svg>`,
    sparkles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"></path><path d="M20 3v4"></path><path d="M22 5h-4"></path></svg>`,
    film: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"></rect><path d="M7 3v18"></path><path d="M3 7.5h4"></path><path d="M3 12h18"></path><path d="M3 16.5h4"></path><path d="M17 3v18"></path><path d="M17 7.5h4"></path><path d="M17 16.5h4"></path></svg>`,
    radio: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"></path><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"></path><circle cx="12" cy="12" r="2"></circle><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"></path><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"></path></svg>`,
    arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path><path d="m13 5 7 7-7 7"></path></svg>`
  };

  // One colour per category, shared by the cards and the jewels
  const JEWEL = { scholarship: "#ffc933", leadership: "#ff4f98", creative: "#9a63ff", academic: "#4db4ff" };
  // Which form option each speaking topic belongs to
  const TOPIC_TO_FORM = [1, 1, 1, 0, 2, 0];
  let crown = null;

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // Helpers
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  let toastTimer = null;
  function showToast(msg) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  // Render All Sections for Active Language
  function render() {
    const t = data.ui[state.lang];
    document.documentElement.lang = state.lang;

    // Lang buttons state
    $$(".lang-btn").forEach((btn) => {
      const active = btn.dataset.lang === state.lang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    // Nav labels
    $$("[data-nav]").forEach((el) => {
      const key = el.dataset.nav;
      if (t.nav[key]) el.textContent = t.nav[key];
    });

    // Hero
    $("#heroBio").textContent = t.hero.bio;
    $("#heroCtaPrimaryText").textContent = t.hero.ctaPrimary;
    $("#heroCtaSecondaryText").textContent = t.hero.ctaSecondary;

    // Figures
    $("#impactGrid").innerHTML = t.stats
      .map((s) => `<div><dt>${escapeHtml(s.label)}<small>${escapeHtml(s.sub)}</small></dt><dd>${escapeHtml(s.num)}</dd></div>`)
      .join("");

    // About
    const list = (items) => items.map((s) => `<li>${escapeHtml(s)}</li>`).join("");
    $("#aboutTitle").textContent = t.about.title;
    $("#aboutStory").innerHTML = t.about.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
    $("#aboutQuote").textContent = t.about.quote;
    $("#pillarsStack").innerHTML = t.about.pillars
      .map((p) => `<article>${ICONS[p.icon] || ""}<h3>${escapeHtml(p.title)}</h3><p>${escapeHtml(p.desc)}</p></article>`)
      .join("");
    $("#softSkillsTitle").textContent = t.about.softSkillsTitle;
    $("#hardSkillsTitle").textContent = t.about.hardSkillsTitle;
    $("#softSkillsList").innerHTML = list(t.about.softSkills);
    $("#hardSkillsList").innerHTML = list(t.about.hardSkills);

    // Achievements
    $("#achTitle").textContent = t.achievements.title;
    $("#crownIntro").textContent = t.achievements.crownIntro;
    $("#crownLeft").textContent = t.achievements.turnLeft;
    $("#crownRight").textContent = t.achievements.turnRight;
    $("#crownCanvas").setAttribute("aria-label", t.achievements.crownIntro);
    paintPlay();
    renderAchievementsFilters();
    renderAchievementsGrid();

    // Experience
    $("#expTitle").textContent = t.experience.title;
    $("#expSubtitle").textContent = t.experience.subtitle;
    $("#tabBrandBtn").textContent = t.experience.tabBrand;
    $("#tabOrgBtn").textContent = t.experience.tabOrg;
    renderExperience();

    // Media: the film leads, podcast and radio follow
    $("#mediaTitle").textContent = t.media.title;
    const film = data.mediaExperience.find((m) => m.spotlight);
    $("#mediaLead").innerHTML = film
      ? `<h3 class="film-title">${escapeHtml(film.title)}</h3>
         <div class="film-body">
           <div>
             <p class="film-role">${escapeHtml(film.role[state.lang])}</p>
             <p class="lead">${escapeHtml(film.desc[state.lang])}</p>
           </div>
           ${film.photo ? `<button type="button" class="film-poster" id="filmPoster"><img src="${film.photo}" alt="Poster ${escapeHtml(film.title)}" width="1236" height="695" loading="lazy" /></button>` : ""}
         </div>`
      : "";
    if ($("#filmPoster")) $("#filmPoster").addEventListener("click", () => openAwardModal({ ...film, title: { id: film.title, en: film.title }, issuer: film.role, plain: true }));
    $("#mediaGrid").innerHTML = data.mediaExperience
      .filter((m) => m !== film)
      .map((m) => `<article>${ICONS[m.icon] || ""}<div><h3>${escapeHtml(m.title)}</h3><p>${escapeHtml(m.desc[state.lang])}</p>${m.photo ? `<button type="button" class="exp-proof" data-media-photo="${escapeHtml(m.title)}">${escapeHtml(t.achievements.photoOpen)}</button>` : ""}</div></article>`)
      .join("");
    $$("[data-media-photo]").forEach((b) => b.addEventListener("click", () => {
      const m = data.mediaExperience.find((x) => x.title === b.dataset.mediaPhoto);
      openAwardModal({ ...m, title: { id: m.title, en: m.title }, issuer: m.role, plain: true });
    }));
    $("#tvTitle").textContent = t.media.tvTitle;
    $("#tvLead").textContent = t.media.tvLead;
    $("#tvList").innerHTML = data.tv
      .map((v) => `<li><a href="${v.url}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg><span><b>${escapeHtml(v.title[state.lang])}</b><small>${escapeHtml(v.from)}</small></span></a></li>`)
      .join("");
    $("#topicsLabel").textContent = t.media.topicsLabel;
    $("#topicsList").innerHTML = t.media.topics
      .map((topic, i) => `<li><button type="button" class="topic" data-topic="${i}">${escapeHtml(topic)}</button></li>`)
      .join("");
    $$(".topic").forEach((btn) => btn.addEventListener("click", () => useTopic(Number(btn.dataset.topic))));

    // Education
    // Journey and finale
    $("#jourTitle").textContent = t.journey.title;
    $("#jourLead").textContent = t.journey.lead;
    $("#journeyList").innerHTML = data.journey
      .map((j, i) => `<li><span class="stop-year">${escapeHtml(j.year)}</span><button type="button" class="stop" data-stop="${i}"><img src="${j.photo}" alt="" loading="lazy" /><span><b>${escapeHtml(j.title[state.lang])}</b><span>${escapeHtml(j.text[state.lang])}</span></span></button></li>`)
      .join("");
    const blank = { id: "", en: "" };
    $$("[data-stop]").forEach((b) => b.addEventListener("click", () => {
      const j = data.journey[Number(b.dataset.stop)];
      openAwardModal({ photo: j.photo, title: j.title, desc: j.text, issuer: blank, year: j.year, plain: true });
    }));
    $("#finTitle").textContent = t.finale.title;
    $("#finLead").textContent = t.finale.lead;
    $("#clapBtn").textContent = t.finale.clap;
    $("#againBtn").textContent = t.finale.again;

    // Trophy cabinet: built once, because the 3D pictures live in its canvases
    $("#cabTitle").textContent = t.cabinet.title;
    $("#cabLead").textContent = t.cabinet.lead;
    const trophies = data.achievements.filter((a) => a.trophy).sort((a, b) => a.trophy.slot - b.trophy.slot);
    if (!$("#cabinetList").children.length) {
      $("#cabinetList").innerHTML = trophies
        .map((a) => `<li><canvas class="accent trophy" data-accent="${a.trophy.model}" data-kind="${a.trophy.kind}" data-shelf aria-hidden="true"></canvas><button type="button" class="plaque"></button></li>`)
        .join("");
      $$(".plaque").forEach((b, i) => b.addEventListener("click", () => openAwardModal(trophies[i])));
    }
    $$(".plaque").forEach((b, i) => { b.textContent = trophies[i].trophy.label[state.lang]; });

    // Gallery
    $("#galTitle").textContent = t.gallery.title;
    $("#galLead").textContent = t.gallery.lead;
    $("#galleryList").innerHTML = data.gallery
      .map((p, i) => `<li><button type="button" class="photo" data-photo="${i}"><img src="${p.photo}" alt="" width="${p.w}" height="${p.h}" loading="lazy" style="--ratio:${(p.w / p.h).toFixed(3)}" /><span>${escapeHtml(p.title[state.lang])}</span></button></li>`)
      .join("");
    const none = { id: "", en: "" };
    $$("[data-photo]").forEach((b) => b.addEventListener("click", () => openAwardModal({ ...data.gallery[Number(b.dataset.photo)], issuer: none, desc: none, plain: true })));

    $("#eduTitle").textContent = t.education.title;
    $("#educationTimeline").innerHTML = [...data.education].reverse()
      .map(
        (ed) => `
        <li>
          <div class="edu-top">
            <h3>${escapeHtml(ed.school)}</h3>
            <span class="edu-badge">${escapeHtml(ed.badge[state.lang])}</span>
          </div>
          <p class="edu-degree">${escapeHtml(ed.degree[state.lang])}</p>
          <p class="edu-desc">${escapeHtml(ed.desc[state.lang])}</p>
        </li>`
      )
      .join("");

    // Contact
    $("#contactTitle").textContent = t.contact.title;
    $("#contactLead").textContent = t.contact.lead;
    $("#formTitle").textContent = t.contact.formTitle;
    $("#formSub").textContent = t.contact.formSub;
    $("#labelName").textContent = t.contact.labelName;
    $("#senderName").placeholder = t.contact.placeholderName;
    $("#labelTopic").textContent = t.contact.labelTopic;
    $("#collabTopic").innerHTML = t.contact.topics
      .map((opt) => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`)
      .join("");
    $("#labelMessage").textContent = t.contact.labelMessage;
    $("#senderMessage").placeholder = t.contact.placeholderMessage;
    $("#sendWaBtn").textContent = t.contact.btnWa;
    $("#sendMailBtn").textContent = t.contact.btnMail;
    $("#printCvBtn").textContent = t.contact.printCv;
    $("#backToTopLink").textContent = t.contact.backToTop;

    $("#modalClose").textContent = state.lang === "id" ? "Tutup" : "Close";

    $$(".copy-btn[data-copy]").forEach((btn) => {
      btn.textContent = t.contact.copyBtn;
    });
  }

  function renderAchievementsFilters() {
    const t = data.ui[state.lang].achievements;
    const container = $("#achFilters");
    container.innerHTML = t.filters
      .map(
        (f) => `
        <button
          type="button"
          class="chip cat-${f.key}${state.achFilter === f.key ? " active" : ""}"
          data-filter="${f.key}"
          aria-pressed="${state.achFilter === f.key}"
        >${escapeHtml(f.label)}</button>`
      )
      .join("");

    container.querySelectorAll(".chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.achFilter = btn.dataset.filter;
        renderAchievementsFilters();
        renderAchievementsGrid();
        container.querySelector(".chip.active").focus();
        if (crown) crown.filter(matches, true);
      });
    });
  }

  function renderAchievementsGrid() {
    const t = data.ui[state.lang].achievements;
    const total = data.achievements.length;
    const filtered =
      state.achFilter === "all"
        ? data.achievements
        : data.achievements.filter((a) => a.category === state.achFilter);

    $("#achCount").textContent = t.showingLabel(filtered.length, total);

    const grid = $("#achievementsGrid");
    grid.classList.toggle("filtered", state.achFilter !== "all");
    grid.classList.toggle("pairs", state.achFilter !== "all" && filtered.length % 3 !== 0);
    grid.innerHTML = filtered
      .map((a) => {
        const origIdx = data.achievements.indexOf(a);
        const levelLabel = state.lang === "id" ? a.levelId : a.level;
        return `
        <li>
          <button type="button" class="award-card cat-${a.category}" data-award-idx="${origIdx}">
            <span class="award-top"><span class="award-year">${escapeHtml(a.year)}</span><span>${escapeHtml(levelLabel)}</span></span>
            <span class="award-title">${escapeHtml(a.title[state.lang])}</span>
            <span class="award-issuer">${escapeHtml(a.issuer[state.lang])}</span>
            ${a.photo || a.link ? `<span class="award-proof">${escapeHtml(data.ui[state.lang].achievements[!a.photo ? "proofVideo" : a.photoKind === "photo" ? "proofPhoto" : "proof"])}</span>` : ""}
          </button>
        </li>`;
      })
      .join("");

    grid.querySelectorAll(".award-card").forEach((card) => {
      card.addEventListener("click", () => {
        const idx = Number(card.dataset.awardIdx);
        openAwardModal(data.achievements[idx]);
      });
    });
  }

  // Crown: loaded only when the section is near the screen; the still picture stays if WebGL is missing
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let playing = !calm;
  const matches = (i) => state.achFilter === "all" || data.achievements[i].category === state.achFilter;

  function paintPlay() {
    const t = data.ui[state.lang].achievements;
    $("#crownPlay").textContent = playing ? t.pause : t.play;
  }

  // The 3D file is shared by the crown and the small accents, and fetched once
  let file3d = null;
  function load3d(done) {
    file3d ||= new Promise((ok, no) => {
      const tag = document.createElement("script");
      tag.src = "assets/crown.js";
      tag.onload = ok;
      tag.onerror = no;
      document.body.append(tag);
    });
    file3d.then(done).catch(() => {});
  }

  // Accents: decoration only, so they wait until the page itself has loaded
  function setupAccents() {
    const go = () => load3d(() => {
      try {
        window.createAccents($$(".accent"), { calm });
        document.documentElement.classList.add("has-3d");
      } catch { /* no WebGL: the page stays as it is */ }
    });
    const later = () => ("requestIdleCallback" in window ? requestIdleCallback(go, { timeout: 2000 }) : setTimeout(go, 300));
    if (document.readyState === "complete") later();
    else addEventListener("load", later, { once: true });
  }

  // The plane flies down the road as the page scrolls
  function setupRoad() {
    const road = $("#road");
    let queued = false;
    const place = () => {
      queued = false;
      const b = road.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (innerHeight * 0.5 - b.top) / b.height));
      road.style.setProperty("--fly", p.toFixed(4));
      const li = $$("#journeyList li");
      li.forEach((el) => el.classList.toggle("passed", el.offsetTop + 60 < p * b.height + 40));
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(place); } };
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    place();
  }

  // Confetti in the colours of the page
  const confetti = (() => {
    const colors = ["#FFB3D1", "#FF5F9F", "#7A4FCB", "#CDB8FF", "#FFE08A", "#BFE3FF", "#FDFEFF"];
    let bits = [], raf = 0, last = 0;
    const cv = $("#confetti"), ctx = cv.getContext("2d");
    function frame(ms) {
      const dt = Math.min(0.04, (ms - last) / 1000 || 0.016); last = ms;
      ctx.clearRect(0, 0, cv.width, cv.height);
      bits = bits.filter((b) => b.y < innerHeight + 30);
      for (const b of bits) {
        b.vy += 620 * dt; b.vx *= Math.pow(0.35, dt); b.vy = Math.min(b.vy, b.fall);
        b.x += (b.vx + Math.sin(ms / 400 + b.s) * 26) * dt; b.y += b.vy * dt; b.a += b.va * dt;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.scale(1, Math.cos(ms / 180 + b.s)); ctx.fillStyle = b.c;
        if (b.round) { ctx.beginPath(); ctx.arc(0, 0, b.w * 0.5, 0, 7); ctx.fill(); } else ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        ctx.restore();
      }
      if (bits.length) raf = requestAnimationFrame(frame); else { raf = 0; cv.hidden = true; }
    }
    return (count = 130) => {
      if (calm) return;
      cv.hidden = false; cv.width = innerWidth; cv.height = innerHeight;
      for (let i = 0; i < count && bits.length < 420; i++) {
        const left = i % 2, r = Math.random;
        bits.push({ x: left ? innerWidth * 0.06 : innerWidth * 0.94, y: innerHeight * 0.72, vx: (left ? 1 : -1) * (160 + r() * innerWidth * 0.75), vy: -(420 + r() * 620), fall: 130 + r() * 130, w: 8 + r() * 8, h: 6 + r() * 12, a: r() * 6, va: r() * 8 - 4, s: r() * 9, round: r() < 0.25, c: colors[(r() * colors.length) | 0] });
      }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };
  })();

  function setupFinale() {
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { io.disconnect(); confetti(150); } }, { threshold: 0.45 });
      io.observe($(".finale-in"));
    }
    $("#clapBtn").addEventListener("click", () => { confetti(110); showToast(data.ui[state.lang].finale.clapped); });
    // Encore: the curtain closes, the page returns to the top, the curtain opens
    $("#againBtn").addEventListener("click", () => {
      const top = () => { const r = document.documentElement; r.style.scrollBehavior = "auto"; scrollTo(0, 0); r.style.scrollBehavior = ""; };
      if (calm) return top();
      const e = $("#encore");
      if (e.className !== "encore") return;
      e.classList.add("closing");
      setTimeout(() => { top(); e.classList.replace("closing", "opening"); setTimeout(() => (e.className = "encore"), 1300); }, 1000);
    });
  }

  // The stage leans a little towards the pointer
  function setupStage() {
    if (calm || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const hero = $("#hero");
    hero.addEventListener("pointermove", (e) => {
      const b = hero.getBoundingClientRect();
      hero.style.setProperty("--shift-x", (((e.clientX - b.left) / b.width) * 2 - 1).toFixed(3));
      hero.style.setProperty("--shift-y", (((e.clientY - b.top) / b.height) * 2 - 1).toFixed(3));
    });
  }

  function setupCrown() {
    const box = $("#crownBox");
    const tools = $(".crown-tools");
    tools.hidden = true;
    const start = () => {
      const canvas = $("#crownCanvas");
      canvas.hidden = false;
      try {
        crown = window.createCrown(canvas, data.achievements.map((a) => ({ color: JEWEL[a.category] || JEWEL.scholarship })), {
          autoplay: playing,
          onHover: (i) => {
            $("#crownLabel").textContent = i < 0 ? "" : data.achievements[i].title[state.lang];
          },
          onSelect: (i) => openAwardModal(data.achievements[i])
        });
      } catch {
        canvas.hidden = true;
        return;
      }
      $("#crownStill").hidden = true;
      tools.hidden = false;
      // If the device drops the 3D picture (low graphics memory), the still crown takes its place
      canvas.addEventListener("webglcontextlost", () => {
        canvas.hidden = true;
        $("#crownStill").hidden = false;
        tools.hidden = true;
      });
      crown.filter(matches);
    };
    const load = () => load3d(start);
    if (!("IntersectionObserver" in window)) return load();
    const io = new IntersectionObserver((en) => {
      if (!en[0].isIntersecting) return;
      io.disconnect();
      load();
    }, { rootMargin: "600px 0px" });
    io.observe(box);

    $("#crownLeft").addEventListener("click", () => crown && crown.turn(-0.6));
    $("#crownRight").addEventListener("click", () => crown && crown.turn(0.6));
    $("#crownPlay").addEventListener("click", () => {
      playing = !playing;
      if (crown) crown.play(playing);
      paintPlay();
    });
  }

  function useTopic(i) {
    const t = data.ui[state.lang];
    const select = $("#collabTopic");
    select.selectedIndex = TOPIC_TO_FORM[i] ?? 0;
    const box = $("#senderMessage");
    const known = Object.values(data.ui).flatMap((u) => u.media.topics);
    if (!box.value.trim() || known.includes(box.value.trim())) box.value = t.media.topics[i];
    $("#inquiryForm").scrollIntoView({ block: "center" });
    $("#senderName").focus({ preventScroll: true });
  }

  function renderExperience() {
    const items = state.expTab === "brand" ? data.brandExperience : data.orgExperience;
    $$("[data-exp-tab]").forEach((btn) => {
      const active = btn.dataset.expTab === state.expTab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    $("#experienceGrid").innerHTML = items
      .map(
        (item, i) => `
        <article${item.photo && item.photoKind === "photo" ? ' class="with-photo"' : ""}>
          ${item.photo && item.photoKind === "photo" ? `<img class="exp-photo" src="${item.photo}" alt="" loading="lazy" />` : ""}
          <h3>${escapeHtml(item.org)}</h3>
          <p class="exp-role">${escapeHtml(item.role[state.lang])}</p>
          <p class="exp-desc">${escapeHtml(item.desc[state.lang])}</p>
          ${item.photo ? `<button type="button" class="exp-proof" data-exp-proof="${i}">${escapeHtml(data.ui[state.lang].achievements[item.photoKind === "photo" ? "photoOpen" : "proofOpen"])}</button>` : ""}
        </article>`
      )
      .join("");

    $$("[data-exp-proof]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = items[Number(btn.dataset.expProof)];
        openAwardModal({ ...item, title: item.role, issuer: { id: item.org, en: item.org } });
      });
    });
  }

  // Modal Logic
  let lastFocused = null;
  function openAwardModal(award) {
    if (!award) return;
    lastFocused = document.activeElement;
    const modal = $("#awardModal");
    const levelLabel = state.lang === "id" ? award.levelId : award.level;

    $("#modalTitle").textContent = award.title[state.lang];
    $("#modalMeta").textContent = [award.issuer[state.lang], levelLabel, award.year].filter(Boolean).join(", ");
    $("#modalDesc").textContent = award.desc[state.lang];

    // Proof: only shown when `photo` or `link` is filled in data.js
    const photo = $("#modalPhoto");
    photo.textContent = "";
    if (award.photo) {
      const img = document.createElement("img");
      img.className = "modal-photo";
      img.src = award.photo;
      img.alt = award.plain || award.photoKind === "photo" ? award.title[state.lang] : `${data.ui[state.lang].achievements.proofAlt}: ${award.title[state.lang]}`;
      photo.append(img);
    }
    const link = $("#modalLink");
    link.hidden = !award.link;
    if (award.link) {
      link.href = award.link;
      link.textContent = /youtube/.test(award.link) ? (state.lang === "id" ? "Tonton videonya di YouTube" : "Watch the video on YouTube") : state.lang === "id" ? "Buka bukti atau liputannya" : "Open the proof or coverage";
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    $("#modalClose").focus();
  }

  function closeAwardModal() {
    const modal = $("#awardModal");
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused) lastFocused.focus();
  }

  // Inquiry Composer (WhatsApp / Email)
  function buildInquiry(channel) {
    const t = data.ui[state.lang].contact;
    const name = $("#senderName").value.trim();
    const topic = $("#collabTopic").value;
    const msg = $("#senderMessage").value.trim();

    if (!name || !msg) {
      showToast(t.validationMsg);
      (!name ? $("#senderName") : $("#senderMessage")).focus();
      return;
    }

    const bodyText =
      state.lang === "id"
        ? `Halo Rebecca,\n\nPerkenalkan saya ${name}.\nSaya ingin berdiskusi terkait kolaborasi: ${topic}.\n\nDetail:\n${msg}\n\nTerima kasih!`
        : `Hi Rebecca,\n\nI'm ${name}.\nI would like to discuss a collaboration regarding: ${topic}.\n\nDetails:\n${msg}\n\nThank you!`;

    if (channel === "wa") {
      const url = `https://wa.me/${data.profile.phoneRaw}?text=${encodeURIComponent(bodyText)}`;
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      const subject = `[Collaboration] ${topic} — ${name}`;
      const mailto = `mailto:${data.profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
      window.location.href = mailto;
    }
  }

  // Initialize Event Listeners
  function bindEvents() {
    // Language switchers (desktop + mobile)
    $$(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.lang === state.lang) return;
        state.lang = btn.dataset.lang;
        render();
      });
    });

    // Experience tabs
    $$("[data-exp-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.expTab = btn.dataset.expTab;
        renderExperience();
      });
    });

    // Mobile drawer toggle
    const menuToggle = $("#menuToggle");
    const mobileDrawer = $("#mobileDrawer");
    const closeDrawer = () => {
      mobileDrawer.hidden = true;
      menuToggle.setAttribute("aria-expanded", "false");
    };

    menuToggle.addEventListener("click", () => {
      mobileDrawer.hidden = !mobileDrawer.hidden;
      menuToggle.setAttribute("aria-expanded", String(!mobileDrawer.hidden));
    });

    mobileDrawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", closeDrawer);
    });

    // Navbar scroll styling & scroll spy
    const sections = ["about", "journey", "achievements", "cabinet", "gallery", "experience", "media", "education", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const onScroll = () => {
      const scrollPos = window.scrollY + 140;
      let currentId = "";
      for (const sec of sections) {
        if (sec.offsetTop <= scrollPos) currentId = sec.id;
      }
      $$("#navLinks a").forEach((a) => {
        a.classList.toggle("active", a.getAttribute("href") === `#${currentId}`);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Modal close events
    $("#modalClose").addEventListener("click", closeAwardModal);
    $("#awardModal").addEventListener("click", (e) => {
      if (e.target.id === "awardModal") closeAwardModal();
    });
    document.addEventListener("keydown", (e) => {
      const modal = $("#awardModal");
      if (e.key === "Tab" && !modal.hidden) {
        const stops = [$("#modalClose"), $("#modalLink")].filter((el) => !el.hidden);
        e.preventDefault();
        stops[(stops.indexOf(document.activeElement) + 1) % stops.length].focus();
      }
      if (e.key === "Escape") {
        closeAwardModal();
        closeDrawer();
      }
    });

    // Copy to clipboard buttons
    $$(".copy-btn[data-copy]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const value = btn.dataset.copy;
        const t = data.ui[state.lang].contact;
        try {
          await navigator.clipboard.writeText(value);
          btn.textContent = t.copiedBtn;
          showToast(`${t.copiedBtn} ${value}`);
          setTimeout(() => {
            btn.textContent = t.copyBtn;
          }, 1800);
        } catch {
          showToast(value);
        }
      });
    });

    // Inquiry buttons
    $("#sendWaBtn").addEventListener("click", () => buildInquiry("wa"));
    $("#sendMailBtn").addEventListener("click", () => buildInquiry("mail"));

    // Print CV summary
    $("#printCvBtn").addEventListener("click", () => window.print());

    // Footer year
    const yearEl = $("#yearNow");
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  // Boot
  render();
  bindEvents();
  setupCrown();
  setupAccents();
  setupStage();
  setupRoad();
  setupFinale();
})();
