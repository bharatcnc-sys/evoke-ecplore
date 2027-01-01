/**
 * EVOKE EXPLORE HOLIDAYS — Client Data Store (Packages, Enquiries, Reviews)
 * Persists changes from Admin Dashboard in localStorage while defaulting cleanly
 * to window.EVOKE_DATA so the site works out of the box with zero build step.
 */
window.EvokeStore = (function () {
  const KEYS = {
    packages: "evoke_packages_v1",
    enquiries: "evoke_enquiries_v1",
    reviews: "evoke_reviews_v1",
    settings: "evoke_settings_v1",
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (e) {
      return false;
    }
  }

  // Packages
  function getPackages() {
    const custom = read(KEYS.packages, null);
    if (Array.isArray(custom) && custom.length > 0) return custom;
    return (window.EVOKE_DATA && window.EVOKE_DATA.packages) ? [...window.EVOKE_DATA.packages] : [];
  }

  function savePackages(list) {
    return write(KEYS.packages, list);
  }

  function upsertPackage(pkg) {
    const list = getPackages();
    const idx = list.findIndex((p) => p.id === pkg.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...pkg };
    } else {
      list.unshift(pkg);
    }
    savePackages(list);
    return list;
  }

  function deletePackage(id) {
    const list = getPackages().filter((p) => p.id !== id);
    savePackages(list);
    return list;
  }

  function resetPackages() {
    localStorage.removeItem(KEYS.packages);
    return getPackages();
  }

  // Enquiries (Leads)
  function getEnquiries() {
    return read(KEYS.enquiries, []);
  }

  function addEnquiry(entry) {
    const list = getEnquiries();
    const record = {
      id: "EVK-" + Date.now().toString(36).toUpperCase(),
      createdAt: new Date().toISOString(),
      status: "New",
      ...entry,
    };
    list.unshift(record);
    write(KEYS.enquiries, list);

    // Optional CRM webhook POST if configured in Admin or config.js
    const settings = getSettings();
    const webhookUrl =
      settings.crmWebhookUrl ||
      (window.EVOKE_CONFIG && window.EVOKE_CONFIG.tracking.crmWebhookUrl) ||
      "";
    if (webhookUrl) {
      fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      }).catch(() => {});
    }

    return record;
  }

  function updateEnquiryStatus(id, status) {
    const list = getEnquiries().map((item) =>
      item.id === id ? { ...item, status } : item
    );
    write(KEYS.enquiries, list);
    return list;
  }

  function deleteEnquiry(id) {
    const list = getEnquiries().filter((item) => item.id !== id);
    write(KEYS.enquiries, list);
    return list;
  }

  // Verified Customer Reviews (STRICTLY empty by default — never invent fake reviews)
  function getReviews() {
    return read(KEYS.reviews, []);
  }

  function addReview(review) {
    const list = getReviews();
    const record = {
      id: "REV-" + Date.now().toString(36).toUpperCase(),
      createdAt: new Date().toISOString(),
      ...review,
    };
    list.unshift(record);
    write(KEYS.reviews, list);
    return list;
  }

  function deleteReview(id) {
    const list = getReviews().filter((r) => r.id !== id);
    write(KEYS.reviews, list);
    return list;
  }

  // Settings (Webhook, GA4, Pixel)
  function getSettings() {
    return read(KEYS.settings, {
      ga4MeasurementId: "",
      metaPixelId: "",
      crmWebhookUrl: "",
    });
  }

  function saveSettings(settings) {
    return write(KEYS.settings, settings);
  }

  function exportAllJson() {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        brand: "Evoke Explore Holidays",
        packages: getPackages(),
        enquiries: getEnquiries(),
        reviews: getReviews(),
      },
      null,
      2
    );
  }

  function formatINR(num) {
    const n = Number(num) || 0;
    return "₹" + n.toLocaleString("en-IN");
  }

  function buildWhatsAppUrl(message) {
    const base =
      (window.EVOKE_CONFIG && window.EVOKE_CONFIG.whatsappDirectBase) ||
      "https://wa.me/917043286843";
    return `${base}?text=${encodeURIComponent(message)}`;
  }

  return {
    getPackages,
    savePackages,
    upsertPackage,
    deletePackage,
    resetPackages,
    getEnquiries,
    addEnquiry,
    updateEnquiryStatus,
    deleteEnquiry,
    getReviews,
    addReview,
    deleteReview,
    getSettings,
    saveSettings,
    exportAllJson,
    formatINR,
    buildWhatsAppUrl,
  };
})();
