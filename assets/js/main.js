// VictorStudios — shared behaviour
(() => {
  const CONTACT_EMAIL = "hello@victorstudios.com"; // TODO: replace with Victor's real email

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // intro: unmask headline lines
  requestAnimationFrame(() => document.documentElement.classList.add("loaded"));

  // header state
  const header = $(".site-header");
  const onScroll = () => header && header.classList.toggle("scrolled", scrollY > 30);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // mobile menu
  const menuBtn = $(".menu-btn");
  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      const open = document.body.classList.toggle("menu-open");
      menuBtn.setAttribute("aria-expanded", open);
      menuBtn.textContent = open ? "Close ×" : "Menu +";
    });
    $$(".nav a").forEach(a => a.addEventListener("click", () => document.body.classList.remove("menu-open")));
  }

  // reveal on scroll
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  $$(".reveal").forEach(el => io.observe(el));

  // film tiles: play muted preview on hover (desktop)
  const canHover = matchMedia("(hover:hover)").matches;
  $$(".film video").forEach(v => {
    const tile = v.closest(".film");
    if (canHover) {
      tile.addEventListener("mouseenter", () => v.play().catch(() => {}));
      tile.addEventListener("mouseleave", () => { v.pause(); });
    }
  });

  // modal (films + photos)
  const modal = $("#modal");
  if (modal) {
    const media = $(".modal-media", modal);
    const title = $(".modal-title", modal);
    const kicker = $(".modal-kicker", modal);
    const desc = $(".modal-desc", modal);
    const close = () => {
      modal.classList.remove("open");
      document.body.style.overflow = "";
      setTimeout(() => { media.innerHTML = ""; }, 400);
    };
    const open = (el) => {
      const { src, type, title: t, kicker: k, desc: d } = el.dataset;
      media.className = "modal-media" + (type === "photo" ? " wide" : "");
      if (type === "photo") {
        media.innerHTML = `<img src="${src}" alt="${t || ""}">`;
      } else {
        media.innerHTML = `<span class="ratio">9:16</span><video src="${src}" controls autoplay playsinline></video>`;
      }
      title.textContent = t || "";
      kicker.textContent = k || "";
      desc.textContent = d || "";
      modal.classList.add("open");
      document.body.style.overflow = "hidden";
    };
    document.addEventListener("click", e => {
      const trg = e.target.closest("[data-open]");
      if (trg) { e.preventDefault(); open(trg); }
    });
    $(".modal-close", modal).addEventListener("click", close);
    modal.addEventListener("click", e => { if (e.target === modal) close(); });
    addEventListener("keydown", e => { if (e.key === "Escape" && modal.classList.contains("open")) close(); });
  }

  // work filters
  $$(".filters").forEach(group => {
    const btns = $$("button", group);
    btns.forEach(b => b.addEventListener("click", () => {
      btns.forEach(x => x.setAttribute("aria-pressed", x === b));
      const f = b.dataset.filter;
      $$("[data-group]").forEach(item => {
        item.hidden = !(f === "all" || item.dataset.group.split(" ").includes(f));
      });
    }));
  });

  // contact form → opens the visitor's email app (GitHub Pages has no server)
  const form = $("#contact-form");
  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const note = $(".form-note", form);
      if (form.website && form.website.value) return; // honeypot
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const d = Object.fromEntries(new FormData(form));
      const subject = `New project enquiry: ${d.type || "General"} (${d.name})`;
      const body =
`Name: ${d.name}
Brand / company: ${d.brand || "-"}
Email: ${d.email}
Project type: ${d.type}
Date / location: ${d.when || "-"}
Budget: ${d.budget || "-"}

${d.message}`;
      location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      note.textContent = "Your email app should open with the message ready to send.";
    });
  }

  // footer year
  $$(".year").forEach(y => (y.textContent = new Date().getFullYear()));
})();
