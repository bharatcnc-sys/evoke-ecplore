/**
 * EVOKE EXPLORE HOLIDAYS — Shared UI Components & Interactions
 * Injects header, mobile drawer, footer, floating WhatsApp CTA,
 * reusable enquiry modal, and analytics hooks across all pages.
 */
(function () {
  const cfg = window.EVOKE_CONFIG;

  const NAV_ITEMS = [
    { label: "Home", href: "index.html", key: "home" },
    { label: "Destinations", href: "destinations.html", key: "destinations" },
    { label: "Holiday Packages", href: "packages.html", key: "packages" },
    { label: "Honeymoon", href: "categories.html?type=honeymoon", key: "honeymoon" },
    { label: "Family Holidays", href: "categories.html?type=family", key: "family" },
    { label: "About Us", href: "about.html", key: "about" },
    { label: "Contact Us", href: "contact.html", key: "contact" },
  ];

  const WHATSAPP_ICON = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .1 5.36.1 11.96c0 2.1.55 4.16 1.6 5.97L0 24l6.24-1.64a11.92 11.92 0 0 0 5.82 1.48h.01c6.59 0 11.96-5.37 11.96-11.96 0-3.2-1.24-6.2-3.51-8.4ZM12.06 21.82h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.7.97.99-3.6-.23-.37a9.86 9.86 0 0 1-1.51-5.27c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.86-9.95 9.86Zm5.43-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z"/></svg>`;

  // Simple tracking hook (fires GA4 / Meta Pixel when IDs are supplied)
  window.evokeTrack = function (eventName, params = {}) {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params);
    }
    if (typeof window.fbq === "function") {
      window.fbq("trackCustom", eventName, params);
    }
  };

  function initAnalytics() {
    const settings = window.EvokeStore ? window.EvokeStore.getSettings() : {};
    const gaId = settings.ga4MeasurementId || cfg.tracking.ga4MeasurementId;
    const pixelId = settings.metaPixelId || cfg.tracking.metaPixelId;

    if (gaId && !window.__evokeGaLoaded) {
      window.__evokeGaLoaded = true;
      const s = document.createElement("script");
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", gaId);
    }

    if (pixelId && !window.__evokePixelLoaded) {
      window.__evokePixelLoaded = true;
      !(function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n;
        n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
        t = b.createElement(e); t.async = !0; t.src = v;
        s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("init", pixelId);
      window.fbq("track", "PageView");
    }
  }

  function renderHeader() {
    const target = document.getElementById("site-header");
    if (!target) return;

    const active = document.body.dataset.page || "";
    const isHeroHeader = document.body.dataset.header === "hero";
    target.className = `site-header ${isHeroHeader ? "header--hero" : "header--solid"}`;

    const navHtml = NAV_ITEMS.map(
      (item) =>
        `<a href="${item.href}" class="${active === item.key ? "active" : ""}">${item.label}</a>`
    ).join("");

    target.innerHTML = `
      <div class="container header-inner">
        <a href="index.html" class="brand-logo" aria-label="${cfg.brandName} Home">
          <img src="assets/images/evoke-logo.png" alt="${cfg.brandName} logo" />
        </a>
        <nav class="nav-links" aria-label="Primary Navigation">
          ${navHtml}
        </nav>
        <div class="header-actions">
          <button type="button" class="btn ${isHeroHeader ? "btn-gold" : "btn-primary"} btn-sm" data-open-enquiry>
            Plan My Trip
          </button>
          <button type="button" class="mobile-menu-btn" id="open-mobile-menu" aria-label="Open menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
        </div>
      </div>
    `;

    // Mobile drawer
    const drawer = document.createElement("div");
    drawer.className = "mobile-drawer";
    drawer.id = "mobile-drawer";
    drawer.innerHTML = `
      <div class="mobile-drawer__backdrop" data-close-menu></div>
      <div class="mobile-drawer__panel">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <img src="assets/images/evoke-logo.png" alt="${cfg.brandName}" style="height:46px;background:#fff;border-radius:8px;padding:4px 8px;" />
            <button type="button" data-close-menu aria-label="Close menu" style="color:#fff;font-size:1.8rem;line-height:1;">&times;</button>
          </div>
          <nav class="mobile-drawer__nav" aria-label="Mobile Navigation">
            ${NAV_ITEMS.map((item) => `<a href="${item.href}" class="${active === item.key ? "active" : ""}"><span>${item.label}</span><span>→</span></a>`).join("")}
            <a href="categories.html"><span>All Travel Categories</span><span>→</span></a>
            <a href="blog.html"><span>Travel Inspiration</span><span>→</span></a>
            <a href="faq.html"><span>FAQs</span><span>→</span></a>
          </nav>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;padding-top:24px;">
          <button type="button" class="btn btn-gold" data-open-enquiry data-close-menu>Enquire Now</button>
          <a href="${cfg.whatsappCatalogUrl}" target="_blank" rel="noopener" class="btn btn-whatsapp">${WHATSAPP_ICON} WhatsApp Us</a>
          <a href="tel:${cfg.phones[0].tel}" style="text-align:center;font-size:0.86rem;color:rgba(255,255,255,0.8);margin-top:6px;">${cfg.phones[0].display}</a>
        </div>
      </div>
    `;
    document.body.appendChild(drawer);

    const openBtn = document.getElementById("open-mobile-menu");
    openBtn?.addEventListener("click", () => drawer.classList.add("is-open"));
    drawer.querySelectorAll("[data-close-menu]").forEach((el) =>
      el.addEventListener("click", () => drawer.classList.remove("is-open"))
    );

    if (isHeroHeader) {
      const handleScroll = () => {
        if (window.scrollY > 48) {
          target.classList.add("is-scrolled");
          const cta = target.querySelector("[data-open-enquiry]");
          if (cta) {
            cta.classList.remove("btn-gold");
            cta.classList.add("btn-primary");
          }
        } else {
          target.classList.remove("is-scrolled");
          const cta = target.querySelector("[data-open-enquiry]");
          if (cta) {
            cta.classList.add("btn-gold");
            cta.classList.remove("btn-primary");
          }
        }
      };
      window.addEventListener("scroll", handleScroll, { passive: true });
      handleScroll();
    }
  }

  function renderFooter() {
    const target = document.getElementById("site-footer");
    if (!target) return;
    target.className = "site-footer";
    target.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <img src="assets/images/evoke-logo.png" alt="${cfg.brandName}" />
            <p>Personalized international and domestic holiday planning from Ahmedabad, Gujarat. Curated itineraries for families, honeymooners, groups, and corporate travellers.</p>
            <div class="footer-socials">
              <a href="${cfg.socials.instagram}" target="_blank" rel="noopener" aria-label="Instagram">IG</a>
              <a href="${cfg.socials.facebook}" target="_blank" rel="noopener" aria-label="Facebook">FB</a>
              <a href="${cfg.socials.youtube}" target="_blank" rel="noopener" aria-label="YouTube">YT</a>
              <a href="${cfg.whatsappCatalogUrl}" target="_blank" rel="noopener" aria-label="WhatsApp">WA</a>
            </div>
          </div>

          <div>
            <h4 class="footer-heading">Explore</h4>
            <ul class="footer-links">
              <li><a href="destinations.html">All Destinations</a></li>
              <li><a href="packages.html">Holiday Packages</a></li>
              <li><a href="categories.html?type=honeymoon">Honeymoon Packages</a></li>
              <li><a href="categories.html?type=family">Family Holidays</a></li>
              <li><a href="categories.html?type=luxury">Luxury Holidays</a></li>
              <li><a href="categories.html?type=corporate">Corporate &amp; MICE Travel</a></li>
              <li><a href="blog.html">Travel Inspiration</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-heading">Popular Places</h4>
            <ul class="footer-links">
              <li><a href="destination.html?slug=bali">Bali</a></li>
              <li><a href="destination.html?slug=dubai">Dubai</a></li>
              <li><a href="destination.html?slug=maldives">Maldives</a></li>
              <li><a href="destination.html?slug=europe">Europe</a></li>
              <li><a href="destination.html?slug=kashmir">Kashmir</a></li>
              <li><a href="destination.html?slug=kerala">Kerala</a></li>
              <li><a href="destination.html?slug=rajasthan">Rajasthan</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-heading">Ahmedabad Office</h4>
            <div class="footer-contact-item">
              <span>📍</span>
              <span>${cfg.addressLine1}<br/>${cfg.addressLine2}<br/>${cfg.addressLine3}</span>
            </div>
            <div class="footer-contact-item">
              <span>📞</span>
              <span>
                <a href="tel:${cfg.phones[0].tel}">${cfg.phones[0].display}</a><br/>
                <a href="tel:${cfg.phones[1].tel}">${cfg.phones[1].display}</a>
              </span>
            </div>
            <div class="footer-contact-item">
              <span>✉️</span>
              <a href="mailto:${cfg.email}">${cfg.email}</a>
            </div>
            <a href="${cfg.whatsappCatalogUrl}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm" style="margin-top:8px;">
              ${WHATSAPP_ICON} Chat on WhatsApp
            </a>
          </div>
        </div>

        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} ${cfg.brandName}. All rights reserved.</span>
          <div class="footer-bottom-links">
            <a href="about.html">About Us</a>
            <a href="faq.html">FAQs</a>
            <a href="privacy-policy.html">Privacy Policy</a>
            <a href="terms.html">Terms &amp; Conditions</a>
            <a href="admin.html" style="opacity:0.75;">Admin Portal</a>
          </div>
        </div>
      </div>
    `;
  }

  function renderWhatsAppFab() {
    if (document.querySelector(".whatsapp-fab")) return;
    const fab = document.createElement("a");
    fab.className = "whatsapp-fab";
    fab.href = cfg.whatsappCatalogUrl;
    fab.target = "_blank";
    fab.rel = "noopener";
    fab.setAttribute("aria-label", "Enquire on WhatsApp");
    fab.innerHTML = `${WHATSAPP_ICON}<span>WhatsApp Enquiry</span>`;
    fab.addEventListener("click", () => window.evokeTrack("whatsapp_fab_click"));
    document.body.appendChild(fab);
  }

  // Reusable Enquiry Form Markup
  window.EvokeUI = {
    renderEnquiryForm: function (container, opts = {}) {
      if (!container) return;
      const defaultDest = opts.destination || "";
      const defaultType = opts.holidayType || "";
      const pkgTitle = opts.packageTitle || "";
      const formId = "evk-form-" + Math.random().toString(36).slice(2, 7);

      const destOptions =
        (window.EVOKE_DATA ? window.EVOKE_DATA.destinations : [])
          .map((d) => `<option value="${d.name}" ${d.name.toLowerCase() === defaultDest.toLowerCase() ? "selected" : ""}>${d.name} (${d.region})</option>`)
          .join("") + `<option value="Other / Multiple Destinations">Other / Multiple Destinations</option>`;

      const holidayTypes = [
        "Honeymoon",
        "Family Holiday",
        "Luxury Holiday",
        "Group Tour",
        "Customized Holiday",
        "Corporate & MICE Travel",
        "International Holiday",
        "Weekend Getaway",
      ];

      container.innerHTML = `
        <form id="${formId}" class="form-grid" novalidate>
          ${pkgTitle ? `<div class="form-group form-group--full"><div class="badge badge--teal" style="width:fit-content;">Enquiring for: ${pkgTitle}</div></div>` : ""}
          <div class="form-group">
            <label for="${formId}-name">Customer Name *</label>
            <input id="${formId}-name" name="name" type="text" required placeholder="Your full name" />
          </div>
          <div class="form-group">
            <label for="${formId}-mobile">Mobile Number *</label>
            <input id="${formId}-mobile" name="mobile" type="tel" required placeholder="+91 XXXXX XXXXX" />
          </div>
          <div class="form-group">
            <label for="${formId}-email">Email Address *</label>
            <input id="${formId}-email" name="email" type="email" required placeholder="you@example.com" />
          </div>
          <div class="form-group">
            <label for="${formId}-dest">Destination *</label>
            <select id="${formId}-dest" name="destination" required>
              <option value="">Select destination</option>
              ${destOptions}
            </select>
          </div>
          <div class="form-group">
            <label for="${formId}-date">Travel Date</label>
            <input id="${formId}-date" name="travelDate" type="date" />
          </div>
          <div class="form-group">
            <label for="${formId}-type">Type of Holiday</label>
            <select id="${formId}-type" name="holidayType">
              <option value="">Choose holiday type</option>
              ${holidayTypes.map((t) => `<option value="${t}" ${t.toLowerCase() === defaultType.toLowerCase() ? "selected" : ""}>${t}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label for="${formId}-adults">Number of Adults</label>
            <input id="${formId}-adults" name="adults" type="number" min="1" max="100" value="2" />
          </div>
          <div class="form-group">
            <label for="${formId}-children">Number of Children</label>
            <input id="${formId}-children" name="children" type="number" min="0" max="50" value="0" />
          </div>
          <div class="form-group form-group--full">
            <label for="${formId}-budget">Approximate Budget (Per Person)</label>
            <select id="${formId}-budget" name="budget">
              <option value="">Select approximate budget</option>
              <option value="Under ₹35,000">Under ₹35,000</option>
              <option value="₹35,000 – ₹60,000">₹35,000 – ₹60,000</option>
              <option value="₹60,000 – ₹1,00,000">₹60,000 – ₹1,00,000</option>
              <option value="₹1,00,000 – ₹1,75,000">₹1,00,000 – ₹1,75,000</option>
              <option value="Above ₹1,75,000 (Luxury)">Above ₹1,75,000 (Luxury)</option>
            </select>
          </div>
          <div class="form-group form-group--full">
            <label for="${formId}-req">Additional Requirements</label>
            <textarea id="${formId}-req" name="requirements" placeholder="Tell us about preferred hotel category, flights from Ahmedabad, vegetarian/Jain meal preferences, honeymoon inclusions, or special occasions..."></textarea>
          </div>
          <div class="form-group form-group--full" style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;">
            <button type="submit" class="btn btn-primary btn-lg" style="flex:1;min-width:200px;">Submit Travel Enquiry</button>
            <a href="${cfg.whatsappCatalogUrl}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-lg" style="flex:1;min-width:200px;">${WHATSAPP_ICON} Enquire on WhatsApp</a>
          </div>
          <p class="form-group--full" style="font-size:0.78rem;color:var(--slate);text-align:center;">
            Your enquiry is saved directly for our Ahmedabad travel desk. We will never spam or share your contact details.
          </p>
        </form>
      `;

      const form = document.getElementById(formId);
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const data = {
          name: (fd.get("name") || "").toString().trim(),
          mobile: (fd.get("mobile") || "").toString().trim(),
          email: (fd.get("email") || "").toString().trim(),
          destination: (fd.get("destination") || "").toString().trim(),
          travelDate: (fd.get("travelDate") || "").toString(),
          holidayType: (fd.get("holidayType") || "").toString(),
          adults: Number(fd.get("adults") || 2),
          children: Number(fd.get("children") || 0),
          budget: (fd.get("budget") || "").toString(),
          requirements: (fd.get("requirements") || "").toString().trim(),
          packageTitle: pkgTitle,
          sourcePage: window.location.pathname.split("/").pop() || "index.html",
        };

        if (!data.name || !data.mobile || !data.email || !data.destination) {
          alert("Please fill in your name, mobile number, email address, and preferred destination.");
          return;
        }

        const saved = window.EvokeStore.addEnquiry(data);
        window.evokeTrack("enquiry_submitted", { destination: data.destination, holidayType: data.holidayType });

        const waMsg = [
          `Hello Evoke Explore Holidays,`,
          `I just submitted an enquiry (Ref: ${saved.id}).`,
          `• Name: ${data.name}`,
          `• Mobile: ${data.mobile}`,
          `• Destination: ${data.destination}`,
          data.packageTitle ? `• Package: ${data.packageTitle}` : "",
          data.travelDate ? `• Travel Date: ${data.travelDate}` : "",
          `• Travellers: ${data.adults} Adults, ${data.children} Children`,
          data.holidayType ? `• Holiday Type: ${data.holidayType}` : "",
          data.budget ? `• Budget: ${data.budget}` : "",
          data.requirements ? `• Notes: ${data.requirements}` : "",
        ].filter(Boolean).join("\n");

        const waUrl = window.EvokeStore.buildWhatsAppUrl(waMsg);

        container.innerHTML = `
          <div class="form-success">
            <div style="font-size:2.4rem;margin-bottom:6px;">✈️</div>
            <h3>Thank you, ${data.name}!</h3>
            <p>
              Your travel enquiry for <strong>${data.destination}</strong> has been received (Reference: <strong>${saved.id}</strong>).
              Our Ahmedabad travel team will contact you shortly on <strong>${data.mobile}</strong> or <strong>${data.email}</strong>.
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;">
              <a href="${waUrl}" target="_blank" rel="noopener" class="btn btn-whatsapp">${WHATSAPP_ICON} Send Instant Details on WhatsApp</a>
              <button type="button" class="btn btn-outline" id="${formId}-reset">Submit Another Enquiry</button>
            </div>
          </div>
        `;
        document.getElementById(`${formId}-reset`)?.addEventListener("click", () => {
          window.EvokeUI.renderEnquiryForm(container, opts);
        });
      });
    },

    openEnquiryModal: function (opts = {}) {
      let modal = document.getElementById("evoke-enquiry-modal");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "evoke-enquiry-modal";
        modal.className = "modal";
        modal.innerHTML = `
          <div class="modal__backdrop" data-close-modal></div>
          <div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="modal-enquiry-title">
            <button type="button" class="modal__close" data-close-modal aria-label="Close modal">&times;</button>
            <span class="eyebrow">Personalized Travel Planning</span>
            <h2 id="modal-enquiry-title" class="section-title" style="font-size:2.1rem;margin:8px 0 6px;">Plan Your Holiday</h2>
            <p style="color:var(--slate);font-size:0.92rem;margin-bottom:22px;">Share your travel preferences and receive a tailor-made itinerary from our Ahmedabad team.</p>
            <div id="modal-enquiry-body"></div>
          </div>
        `;
        document.body.appendChild(modal);
        modal.querySelectorAll("[data-close-modal]").forEach((el) =>
          el.addEventListener("click", () => modal.classList.remove("is-open"))
        );
        document.addEventListener("keydown", (e) => {
          if (e.key === "Escape") modal.classList.remove("is-open");
        });
      }
      window.EvokeUI.renderEnquiryForm(modal.querySelector("#modal-enquiry-body"), opts);
      modal.classList.add("is-open");
    },

    renderPackageCard: function (pkg) {
      const priceText = window.EvokeStore.formatINR(pkg.pricePerPerson);
      const waMsg = `Hello Evoke Explore Holidays! I would like details for the "${pkg.title}" package (${pkg.destination}, ${pkg.duration}, starting ${priceText}/person).`;
      const waUrl = window.EvokeStore.buildWhatsAppUrl(waMsg);
      const highlights = (pkg.highlights || []).slice(0, 3);
      return `
        <article class="pkg-card reveal">
          <div class="pkg-card__media">
            <img src="${pkg.image}" alt="${pkg.title}" loading="lazy" onerror="this.style.opacity='0'" />
            <div class="pkg-card__badges">
              <span class="badge badge--navy">${pkg.region}</span>
              ${pkg.featured ? `<span class="badge badge--gold">Featured</span>` : ""}
            </div>
          </div>
          <div class="pkg-card__body">
            <span class="pkg-card__dest">${pkg.destination}</span>
            <h3 class="pkg-card__title">${pkg.title}</h3>
            <p class="pkg-card__hotel">🏨 ${pkg.hotel}</p>
            <div class="pkg-card__highlights">
              ${highlights.map((h) => `<span class="pkg-chip">${h}</span>`).join("")}
            </div>
            <div class="pkg-card__footer">
              <div class="pkg-card__price-row">
                <span class="pkg-price">${priceText} <small>/ person</small></span>
                <span class="pkg-duration">${pkg.duration}</span>
              </div>
              <div class="pkg-card__actions">
                <a href="package-detail.html?id=${encodeURIComponent(pkg.id)}" class="btn btn-outline btn-sm">View Details</a>
                <a href="${waUrl}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm">WhatsApp</a>
              </div>
            </div>
          </div>
        </article>
      `;
    },

    renderDestCard: function (dest) {
      return `
        <a href="destination.html?slug=${encodeURIComponent(dest.slug)}" class="dest-card reveal">
          <img src="${dest.image}" alt="${dest.name} holiday destination" loading="lazy" onerror="this.style.opacity='0'" />
          <div class="dest-card__scrim"></div>
          <div class="dest-card__top">
            <span class="badge badge--glass">${dest.region}</span>
            <span class="badge badge--glass">${dest.bestTimeShort || "Year-Round"}</span>
          </div>
          <div class="dest-card__bottom">
            <h3 class="dest-card__title">${dest.name}</h3>
            <div class="dest-card__meta">
              <span>${dest.tagline}</span>
              <span class="dest-card__arrow" aria-hidden="true">↗</span>
            </div>
          </div>
        </a>
      `;
    },

    initReveals: function () {
      const items = document.querySelectorAll(".reveal:not(.is-visible)");
      if (!("IntersectionObserver" in window)) {
        items.forEach((el) => el.classList.add("is-visible"));
        return;
      }
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
      );
      items.forEach((el) => obs.observe(el));
    },

    initAccordions: function () {
      document.querySelectorAll(".faq-item").forEach((item) => {
        const btn = item.querySelector(".faq-question");
        const ans = item.querySelector(".faq-answer");
        if (!btn || !ans) return;
        btn.addEventListener("click", () => {
          const isOpen = item.classList.contains("is-open");
          item.classList.toggle("is-open", !isOpen);
          ans.style.maxHeight = !isOpen ? ans.scrollHeight + "px" : "0px";
        });
      });
    },
  };

  function bindGlobalTriggers() {
    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-open-enquiry]");
      if (trigger) {
        e.preventDefault();
        window.EvokeUI.openEnquiryModal({
          destination: trigger.dataset.destination || "",
          holidayType: trigger.dataset.holidayType || "",
          packageTitle: trigger.dataset.packageTitle || "",
        });
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initAnalytics();
    renderHeader();
    renderFooter();
    renderWhatsAppFab();
    bindGlobalTriggers();
    window.EvokeUI.initReveals();
    window.EvokeUI.initAccordions();
  });
})();
