(function () {
  const data = window.JEMNA_PAUZA_DATA;
  if (!data) return;

  const state = {
    city: "liberec",
    filter: "featured",
    selectedServiceId: "regenerace"
  };

  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    document.querySelectorAll("[data-set-theme]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.setTheme === theme);
    });
  }

  function renderStaticSections() {
    // Empatie
    const empathyGrid = document.getElementById("empathy-grid");
    empathyGrid.innerHTML = data.empathyPoints
      .map(
        (item) => `
        <article class="card">
          <h3>${item.title}</h3>
          <p>${item.text}</p>
        </article>`
      )
      .join("");

    // Pomůcky
    const toolsGrid = document.getElementById("tools-grid");
    toolsGrid.innerHTML = data.sensoryTools
      .map(
        (tool) => `
        <article class="card">
          <span class="card-tag">${tool.tag}</span>
          <h3>${tool.title}</h3>
          <p>${tool.text}</p>
        </article>`
      )
      .join("");

    // Kroky rituálu
    const ritualSteps = document.getElementById("ritual-steps");
    ritualSteps.innerHTML = data.ritualSteps
      .map(
        (step) => `
        <div>
          <div class="ritual-num">${step.num}</div>
          <h3>${step.title}</h3>
          <p>${step.text}</p>
        </div>`
      )
      .join("");

    // O mně
    const aboutContent = document.getElementById("about-content");
    aboutContent.innerHTML = `
      <p class="eyebrow">${data.about.eyebrow}</p>
      <h2>${data.about.name}</h2>
      <p class="about-role">${data.about.role}</p>
      ${data.about.paragraphs.map((p) => `<p>${p}</p>`).join("")}
      <ul class="about-list">
        ${data.about.highlights.map((h) => `<li>${h}</li>`).join("")}
      </ul>
    `;

    // Recenze
    const reviewsGrid = document.getElementById("reviews-grid");
    reviewsGrid.innerHTML = data.reviews
      .map(
        (r) => `
        <article class="card">
          <p class="review-quote">„${r.quote}“</p>
          <div class="review-author">${r.author} · ${r.source}</div>
        </article>`
      )
      .join("");

    // Poukaz
    const voucherLink = document.getElementById("voucher-link");
    voucherLink.href = data.brand.voucherUrl;

    // FAQ
    const faqList = document.getElementById("faq-list");
    faqList.innerHTML = data.faqs
      .map(
        (item, idx) => `
        <details class="faq-item"${idx === 0 ? " open" : ""}>
          <summary>${item.q}</summary>
          <p>${item.a}</p>
        </details>`
      )
      .join("");

    // Salony
    const locationsGrid = document.getElementById("locations-grid");
    locationsGrid.innerHTML = Object.values(data.locations)
      .map(
        (loc) => `
        <article class="location-card">
          <div>
            <p class="eyebrow">${loc.district}</p>
            <h3>${loc.title}</h3>
            <p><strong>${loc.street}</strong><br>${loc.cityZip}</p>
            <p>${loc.parking}</p>
            <p>${loc.access}</p>
          </div>
          <div class="location-links">
            <a href="${loc.reservioUrl}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Rezervovat (${loc.name}) ↗</a>
            <a href="${loc.mapUrl}" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">Google Mapy ↗</a>
          </div>
        </article>`
      )
      .join("");

    // Kontakty & patička
    const phoneEl = document.getElementById("contact-phone");
    phoneEl.href = `tel:${data.brand.phoneHref}`;
    phoneEl.textContent = `Telefon: ${data.brand.phoneDisplay}`;

    const waEl = document.getElementById("contact-wa");
    waEl.href = data.brand.whatsappHref;

    const emailEl = document.getElementById("contact-email");
    emailEl.href = `mailto:${data.brand.email}`;
    emailEl.textContent = data.brand.email;

    const igEl = document.getElementById("contact-ig");
    igEl.href = data.brand.instagramUrl;
    igEl.textContent = `Instagram ${data.brand.instagramHandle} ↗`;

    document.getElementById("footer-legal").textContent = data.brand.legalNote;
    document.getElementById("footer-operator").textContent =
      `Provozovatel: ${data.brand.operatorName} · IČO: ${data.brand.ico}`;
  }

  function renderServices() {
    const grid = document.getElementById("services-grid");
    const filtered = data.services.filter((s) => {
      if (state.filter === "all") return true;
      if (state.filter === "featured") return s.featured;
      return s.category === state.filter;
    });

    grid.innerHTML = filtered
      .map((s) => {
        const isSelected = s.id === state.selectedServiceId;
        return `
          <article class="service-card ${isSelected ? "is-selected" : ""}">
            <div>
              <div class="service-top">
                <h3>${s.name}</h3>
                ${s.badge ? `<span class="card-tag">${s.badge}</span>` : ""}
              </div>
              <p>${s.description}</p>
            </div>
            <div>
              <div class="service-meta">
                <span class="service-duration">${s.duration}</span>
                <span class="service-price">${s.price}</span>
              </div>
              <button type="button" class="btn ${isSelected ? "btn-primary" : "btn-ghost"} btn-sm" style="width:100%; margin-top:0.85rem;" data-select-service="${s.id}">
                ${isSelected ? "Vybráno k rezervaci ✓" : "Vybrat tuto pauzu"}
              </button>
            </div>
          </article>`;
      })
      .join("");

    grid.querySelectorAll("[data-select-service]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedServiceId = btn.dataset.selectService;
        renderServices();
        updateBookingBar();
      });
    });
  }

  function updateBookingBar() {
    const loc = data.locations[state.city];
    const svc = data.services.find((s) => s.id === state.selectedServiceId) || data.services[0];

    document.getElementById("selected-service-title").textContent =
      `${svc.name} · ${svc.duration} (${svc.price})`;
    document.getElementById("selected-location-detail").textContent =
      `${loc.title} — ${loc.street}, ${loc.cityZip} · ${loc.priceNote}`;

    const reservioBtn = document.getElementById("book-reservio-btn");
    reservioBtn.href = loc.reservioUrl;
    reservioBtn.textContent = `Rezervovat v ${loc.name === "Liberec" ? "Liberci" : "Praze"} ↗`;

    document.getElementById("book-wa-btn").href = data.brand.whatsappHref;
    document.getElementById("book-call-btn").href = `tel:${data.brand.phoneHref}`;
    document.getElementById("book-call-btn").textContent = data.brand.phoneDisplay;
  }

  function bindControls() {
    document.querySelectorAll("[data-city-select]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.city = btn.dataset.citySelect;
        document.querySelectorAll("[data-city-select]").forEach((b) => {
          b.classList.toggle("is-active", b.dataset.citySelect === state.city);
        });
        updateBookingBar();
      });
    });

    document.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filter = btn.dataset.filter;
        document.querySelectorAll("[data-filter]").forEach((b) => {
          b.classList.toggle("is-active", b.dataset.filter === state.filter);
        });
        renderServices();
      });
    });

    const previewBar = document.getElementById("theme-preview-bar");
    if (data.showThemePreviewBar && previewBar) {
      previewBar.hidden = false;
      previewBar.querySelectorAll("[data-set-theme]").forEach((btn) => {
        btn.addEventListener("click", () => setTheme(btn.dataset.setTheme));
      });
    }
  }

  setTheme(data.defaultTheme || "light");
  renderStaticSections();
  renderServices();
  updateBookingBar();
  bindControls();
})();