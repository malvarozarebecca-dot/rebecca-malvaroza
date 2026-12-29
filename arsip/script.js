// ==========================================================================
// Rebecca Malvaroza — Interactive Personal Branding Logic
// Supports: ID/EN toggle, Achievement filtering + detail modal, Experience
// tabs, portrait image graceful fallback, copy-to-clipboard toast,
// WhatsApp/Email inquiry composer, scroll spy & reveal animations.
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

  // Portrait Image Fallback Handling
  function setupPortraitFallback() {
    const img = $("#heroPortraitImg");
    const mono = $("#portraitMonogram");
    if (!img || !mono) return;

    const handleMissing = () => {
      img.classList.add("is-missing");
      mono.style.display = "flex";
    };

    const handleLoaded = () => {
      img.classList.remove("is-missing");
      mono.style.display = "none";
    };

    img.addEventListener("error", handleMissing);
    img.addEventListener("load", handleLoaded);

    if (img.complete) {
      if (img.naturalWidth > 0) handleLoaded();
      else handleMissing();
    }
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
    const navCta = $("[data-nav-cta]");
    if (navCta) navCta.textContent = t.nav.connect;

    // Hero
    $("#heroAvailability").textContent = t.hero.availability;
    $("#heroRoles").innerHTML = t.hero.roles
      .map((r) => `<span>${escapeHtml(r)}</span>`)
      .join(`<span class="sep" aria-hidden="true">·</span>`);
    $("#heroBio").textContent = t.hero.bio;
    $("#heroCtaPrimaryText").textContent = t.hero.ctaPrimary;
    $("#heroCtaSecondaryText").textContent = t.hero.ctaSecondary;
    $("#heroSocialLabel").textContent = t.hero.socialLabel;
    $("#monogramOrigin").textContent = t.hero.monogramOrigin;
    $("#monogramNote").textContent = t.hero.monogramNote;
    $("#float1Top").textContent = t.hero.float1Top;
    $("#float1Main").textContent = t.hero.float1Main;
    $("#float2Top").textContent = t.hero.float2Top;
    $("#float2Main").textContent = t.hero.float2Main;

    // Impact Stats
    $("#impactGrid").innerHTML = t.stats
      .map(
        (s) => `
        <div class="impact-item">
          <div class="impact-num">${escapeHtml(s.num)}</div>
          <div class="impact-label">${escapeHtml(s.label)}</div>
          <div class="impact-sub">${escapeHtml(s.sub)}</div>
        </div>`
      )
      .join("");

    // About & Pillars
    $("#aboutEyebrow").textContent = t.about.eyebrow;
    $("#aboutTitle").innerHTML = t.about.title;
    $("#aboutSubtitle").textContent = t.about.subtitle;
    $("#aboutStory").innerHTML = t.about.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
    $("#aboutQuote").textContent = t.about.quote;

    $("#pillarsStack").innerHTML = t.about.pillars
      .map(
        (p) => `
        <article class="pillar-card">
          <div class="pillar-icon">${ICONS[p.icon] || ICONS.sparkles}</div>
          <div>
            <h3 class="pillar-title">${escapeHtml(p.title)}</h3>
            <p class="pillar-desc">${escapeHtml(p.desc)}</p>
          </div>
        </article>`
      )
      .join("");

    $("#softSkillsTitle").textContent = t.about.softSkillsTitle;
    $("#hardSkillsTitle").textContent = t.about.hardSkillsTitle;
    $("#softSkillsList").innerHTML = t.about.softSkills
      .map((s) => `<span class="skill-tag">${escapeHtml(s)}</span>`)
      .join("");
    $("#hardSkillsList").innerHTML = t.about.hardSkills
      .map((s) => `<span class="skill-tag hard">${escapeHtml(s)}</span>`)
      .join("");

    // Achievements
    $("#achEyebrow").textContent = t.achievements.eyebrow;
    $("#achTitle").innerHTML = t.achievements.title;
    $("#achSubtitle").textContent = t.achievements.subtitle;
    renderAchievementsFilters();
    renderAchievementsGrid();

    // Experience
    $("#expEyebrow").textContent = t.experience.eyebrow;
    $("#expTitle").innerHTML = t.experience.title;
    $("#expSubtitle").textContent = t.experience.subtitle;
    $("#tabBrandBtn").textContent = t.experience.tabBrand;
    $("#tabOrgBtn").textContent = t.experience.tabOrg;
    renderExperience();

    // Media & Film
    $("#mediaEyebrow").textContent = t.media.eyebrow;
    $("#mediaTitle").innerHTML = t.media.title;
    $("#mediaSubtitle").textContent = t.media.subtitle;
    $("#mediaGrid").innerHTML = data.mediaExperience
      .map(
        (m) => `
        <article class="media-card${m.spotlight ? " spotlight" : ""}">
          <div>
            <div class="media-type">${ICONS[m.icon] || ICONS.mic}<span>${escapeHtml(m.type[state.lang])}</span></div>
            <h3 class="media-title">${escapeHtml(m.title)}</h3>
            <div class="media-role">${escapeHtml(m.role[state.lang])}</div>
            <p class="media-desc">${escapeHtml(m.desc[state.lang])}</p>
          </div>
        </article>`
      )
      .join("");
    $("#topicsLabel").textContent = t.media.topicsLabel;
    $("#topicsList").innerHTML = t.media.topics
      .map((topic) => `<span class="topic-chip">${escapeHtml(topic)}</span>`)
      .join("");

    // Education
    $("#eduEyebrow").textContent = t.education.eyebrow;
    $("#eduTitle").innerHTML = t.education.title;
    $("#eduSubtitle").textContent = t.education.subtitle;
    $("#educationTimeline").innerHTML = data.education
      .map(
        (ed) => `
        <article class="timeline-item">
          <span class="timeline-dot" aria-hidden="true"></span>
          <div class="timeline-head">
            <div>
              <h3 class="timeline-school">${escapeHtml(ed.school)}</h3>
              <div class="timeline-loc">${escapeHtml(ed.location)}</div>
            </div>
            <span class="timeline-badge">${escapeHtml(ed.badge[state.lang])}</span>
          </div>
          <div class="timeline-degree">${escapeHtml(ed.degree[state.lang])}</div>
          <p class="timeline-desc">${escapeHtml(ed.desc[state.lang])}</p>
        </article>`
      )
      .join("");

    // Contact
    $("#contactEyebrow").textContent = t.contact.eyebrow;
    $("#contactTitle").innerHTML = t.contact.title;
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
    $("#backToTopLink").textContent = `${t.contact.backToTop} ↑`;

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
          class="filter-btn${state.achFilter === f.key ? " active" : ""}"
          data-filter="${f.key}"
          role="tab"
          aria-selected="${state.achFilter === f.key}"
        >${escapeHtml(f.label)}</button>`
      )
      .join("");

    container.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.achFilter = btn.dataset.filter;
        renderAchievementsFilters();
        renderAchievementsGrid();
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
    grid.innerHTML = filtered
      .map((a) => {
        const origIdx = data.achievements.indexOf(a);
        const levelLabel = state.lang === "id" ? a.levelId : a.level;
        const levelClass = a.level.toLowerCase();
        const isFeatured = a.featured && state.achFilter === "all";
        return `
        <button
          type="button"
          class="award-card${isFeatured ? " award-featured" : ""}"
          data-award-idx="${origIdx}"
        >
          <div>
            <div class="award-top">
              <span class="award-year">${escapeHtml(a.year)}</span>
              <span class="award-badges">
                <span class="pill ${levelClass}">${escapeHtml(levelLabel)}</span>
              </span>
            </div>
            <h3 class="award-title" style="margin-top:12px;">${escapeHtml(a.title[state.lang])}</h3>
            <div class="award-issuer">${escapeHtml(a.issuer[state.lang])}</div>
            <p class="award-desc">${escapeHtml(a.desc[state.lang])}</p>
          </div>
          <div class="award-foot">
            <span>${escapeHtml(t.detailCta)} ${ICONS.arrowRight}</span>
          </div>
        </button>`;
      })
      .join("");

    grid.querySelectorAll(".award-card").forEach((card) => {
      card.addEventListener("click", () => {
        const idx = Number(card.dataset.awardIdx);
        openAwardModal(data.achievements[idx]);
      });
    });
  }

  function renderExperience() {
    const items = state.expTab === "brand" ? data.brandExperience : data.orgExperience;
    $$("[data-exp-tab]").forEach((btn) => {
      const active = btn.dataset.expTab === state.expTab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    $("#experienceGrid").innerHTML = items
      .map(
        (item) => `
        <article class="exp-card">
          <div class="exp-index">${escapeHtml(item.index)}</div>
          <div class="exp-role">${escapeHtml(item.role[state.lang])}</div>
          <h3 class="exp-org">${escapeHtml(item.org)}</h3>
          <p class="exp-desc">${escapeHtml(item.desc[state.lang])}</p>
          <div class="exp-meta">${escapeHtml(item.meta[state.lang])}</div>
        </article>`
      )
      .join("");
  }

  // Modal Logic
  let lastFocused = null;
  function openAwardModal(award) {
    if (!award) return;
    lastFocused = document.activeElement;
    const modal = $("#awardModal");
    const levelLabel = state.lang === "id" ? award.levelId : award.level;
    const catObj = data.ui[state.lang].achievements.filters.find((f) => f.key === award.category);

    $("#modalYear").textContent = award.year;
    $("#modalTitle").textContent = award.title[state.lang];
    $("#modalIssuer").textContent = award.issuer[state.lang];
    $("#modalBadges").innerHTML = `
      <span class="pill ${award.level.toLowerCase()}">${escapeHtml(levelLabel)}</span>
      ${catObj ? `<span class="pill">${escapeHtml(catObj.label)}</span>` : ""}
    `;
    $("#modalDesc").textContent = award.desc[state.lang];

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    $("#modalClose").focus();
  }

  function closeAwardModal() {
    const modal = $("#awardModal");
    if (!modal.classList.contains("open")) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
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
      menuToggle.classList.remove("open");
      mobileDrawer.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      mobileDrawer.setAttribute("aria-hidden", "true");
    };

    menuToggle.addEventListener("click", () => {
      const isOpen = mobileDrawer.classList.toggle("open");
      menuToggle.classList.toggle("open", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
    });

    mobileDrawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", closeDrawer);
    });

    // Navbar scroll styling & scroll spy
    const navbar = $("#navbar");
    const sections = ["about", "achievements", "experience", "media", "education", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const onScroll = () => {
      navbar.classList.toggle("scrolled", window.scrollY > 24);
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

  // Reveal on Scroll Observer
  function setupReveal() {
    const items = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    items.forEach((el) => observer.observe(el));
  }

  // Boot
  render();
  bindEvents();
  setupPortraitFallback();
  setupReveal();
})();
