/*
 * Mersin Transfer VIP - dönüşüm takibi
 * Telefon (tel:) ve WhatsApp (wa.me / rezervasyon formu) tıklamalarını
 * Google Ads dönüşümü ve GA4 etkinliği olarak gönderir.
 *
 * Kurulum: aşağıdaki CONFIG değerlerini Google Ads'ten aldığınız
 * kimlik ve etiketlerle doldurun. ADS_ID boşken hiçbir kod yüklenmez.
 */
(() => {
  const CONFIG = {
    ADS_ID: "AW-18497164137", // Google Ads etiketi
    PHONE_LABEL: "",       // Telefon tıklaması dönüşüm etiketi, ör. "AbCdEfGhIjK"
    WHATSAPP_LABEL: "",    // WhatsApp tıklaması dönüşüm etiketi
    GA4_ID: "",            // İsteğe bağlı, ör. "G-XXXXXXXXXX"
    VALUE: 1,              // Dönüşüm değeri (TRY)
    CURRENCY: "TRY"
  };

  if (!CONFIG.ADS_ID && !CONFIG.GA4_ID) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  const loader = document.createElement("script");
  loader.async = true;
  loader.src = "https://www.googletagmanager.com/gtag/js?id=" + (CONFIG.ADS_ID || CONFIG.GA4_ID);
  document.head.appendChild(loader);

  window.gtag("js", new Date());
  if (CONFIG.ADS_ID) window.gtag("config", CONFIG.ADS_ID);
  if (CONFIG.GA4_ID) window.gtag("config", CONFIG.GA4_ID);

  const sectionOf = (el) => {
    const host = el.closest("section[id], header, footer, nav, [data-track-area]");
    if (!host) return "sayfa";
    return host.getAttribute("data-track-area") || host.id || host.tagName.toLowerCase();
  };

  const track = (type, location) => {
    const label = type === "phone" ? CONFIG.PHONE_LABEL : CONFIG.WHATSAPP_LABEL;
    if (CONFIG.ADS_ID && label) {
      window.gtag("event", "conversion", {
        send_to: CONFIG.ADS_ID + "/" + label,
        value: CONFIG.VALUE,
        currency: CONFIG.CURRENCY,
        transport_type: "beacon"
      });
    }
    if (CONFIG.GA4_ID) {
      window.gtag("event", type === "phone" ? "phone_click" : "whatsapp_click", {
        link_location: location,
        page_path: window.location.pathname,
        transport_type: "beacon"
      });
    }
  };

  const WHATSAPP_RE = /(^|\/\/)(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\b|^whatsapp:/i;

  document.addEventListener("click", (event) => {
    const link = event.target.closest && event.target.closest("a[href]");
    if (!link) return;
    const href = link.getAttribute("href") || "";
    if (/^tel:/i.test(href)) track("phone", sectionOf(link));
    else if (WHATSAPP_RE.test(href)) track("whatsapp", sectionOf(link));
  }, true);

  document.addEventListener("submit", (event) => {
    if (event.target && event.target.id === "booking-form") track("whatsapp", "rezervasyon-formu");
  }, true);
})();
