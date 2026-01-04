(function () {
  const OWNER_EMAIL = "syriacano@gmail.com";
  const DEFAULT_PRICE_EUR = 1200;
  const FORMSPREE_ENDPOINT = "https://formspree.io/f/maqnazzy";

  const $ = (id) => document.getElementById(id);
  const hasEl = (id) => Boolean($(id));
  const safeSetText = (id, text) => {
    const el = $(id);
    if (el && text !== undefined && text !== null) el.textContent = text;
  };
  const safeSetHref = (id, href) => {
    const el = $(id);
    if (el && href) el.setAttribute("href", href);
  };
  const safeSetValue = (id, value) => {
    const el = $(id);
    if (el) el.value = value;
  };

  const state = {
    lang: "en",
    domain: "",
    buyNowPrice: null,
  };

  const i18n = {
    en: {
      portfolio: "Domain Portfolio",
      forSale: "For Sale",
      subtitle: (price) => `Buy now via PayPal for ${price} or make an offer.`,
      buyNow: "Buy now",
      makeOffer: "Make an offer",
      copyDomain: "Copy domain",
      paypalCta: (price) => `Pay ${price} with PayPal`,
      fineprint: "Secure transfer. Fast response. No intermediaries required.",
      fast: "Fast",
      response: "response",
      secure: "Secure",
      transfer: "transfer",
      direct: "Direct",
      purchase: "purchase",
      interested: "Interested?",
      note: "Send your best offer. Include your preferred payment method and timeline.",
      formTitle: "Send an offer",
      formSubtitle: "Fill the form and we will email you back soon.",
      name: "Name",
      email: "Email",
      offer: "Offer amount",
      phone: "Phone (optional)",
      message: "Message",
      openEmail: "Send offer",
      reset: "Reset",
      statusValidation: "Provide email or phone, and an offer or message.",
      statusSending: "Sending...",
      statusSuccess: "Sent. Thank you — we will contact you soon.",
      statusError: "Failed to send. Please try again later.",
      hint: "Tip: If you prefer WhatsApp later, it can be added without changing the layout.",
      placeholders: {
        name: "Your name",
        email: "you@example.com",
        offer: "e.g. 5000 EUR",
        phone: "+49 ...",
        message: "Tell me your timeline and preferred payment method.",
      },
      emailSubject: (domain) => `Offer for ${domain}`,
      autoAcceptPrefix: "[AUTO-ACCEPT]",
      autoAcceptNote: "Auto-accept rule met (>= 1000 EUR).",
      checkBadge: "Payment",
      checkSubtitle: "Before paying, please use PayPal as a friend to avoid extra fees, then proceed.",
      proceedPayPal: "Proceed to PayPal",
      cancelPayPal: "Cancel",
      thankMessage: "Thank you for proceeding the payment. Once the payment is confirmed received, we will transfer the domain ownership certificate and contact you to finish the process.",
      backHome: "Back to home",
    },

    ar: {
      portfolio: "معروض للبيع",
      forSale: "للبيع",
      subtitle: (price) => `اشترِ الآن عبر باي بال مقابل ${price} أو قدّم عرضاً.`,
      buyNow: "شراء الآن",
      makeOffer: "قدّم عرضاً",
      copyDomain: "نسخ النطاق",
      paypalCta: (price) => `ادفع ${price} عبر PayPal`,
      fineprint: "نقل آمن. رد سريع. بدون وسطاء.",
      fast: "سريع",
      response: "الرد",
      secure: "آمن",
      transfer: "النقل",
      direct: "مباشر",
      purchase: "الشراء",
      interested: "مهتم؟",
      note: "أرسل أفضل عرض لديك، مع طريقة الدفع والمدة الزمنية.",
      formTitle: "إرسال عرض",
      formSubtitle: "املأ النموذج وسنتواصل معك عبر البريد قريباً.",
      name: "الاسم",
      email: "البريد الإلكتروني",
      offer: "قيمة العرض",
      phone: "الهاتف (اختياري)",
      message: "الرسالة",
      openEmail: "إرسال العرض",
      reset: "إعادة ضبط",
      statusValidation: "يرجى إضافة بريد إلكتروني أو هاتف، وعرض أو رسالة على الأقل.",
      statusSending: "جارٍ الإرسال...",
      statusSuccess: "تم الإرسال. شكراً لك — سنتواصل معك قريباً.",
      statusError: "تعذر الإرسال. يرجى المحاولة لاحقاً.",
      hint: "ملاحظة: يمكن إضافة واتساب لاحقاً دون تغيير التصميم.",
      placeholders: {
        name: "اسمك",
        email: "you@example.com",
        offer: "مثال: 5000 EUR",
        phone: "+49 ...",
        message: "اذكر المدة الزمنية وطريقة الدفع المفضلة.",
      },
      emailSubject: (domain) => `عرض لشراء ${domain}`,
      autoAcceptPrefix: "[مقبول تلقائياً]",
      autoAcceptNote: "تم استيفاء قاعدة القبول التلقائي (>= 1000 يورو).",
      checkBadge: "الدفع",
      checkSubtitle: "قبل الدفع، يُرجى استخدام باي بال كـ \"صديق\" لتجنب الرسوم إن أمكن، ثم المتابعة.",
      proceedPayPal: "المتابعة إلى باي بال",
      cancelPayPal: "إلغاء",
      thankMessage: "شكراً لك على إتمام الدفع. بعد تأكيد استلام المبلغ سننقل شهادة ملكية النطاق ونتواصل معك لإكمال الإجراءات.",
      backHome: "العودة للصفحة الرئيسية",
    },
  };

  function getDomain() {
    const host = (window.location.hostname || "").toLowerCase();
    // Remove common prefixes like www.
    const cleaned = host.replace(/^www\./, "");
    return cleaned || "example.com";
  }

  function formatEur(amount) {
    return `€${Number(amount).toLocaleString("en-US")}`;
  }

  function detectLang() {
    const stored = localStorage.getItem("lang");
    if (stored === "en" || stored === "ar") return stored;

    const nav = (navigator.language || "en").toLowerCase();
    if (nav.startsWith("ar")) return "ar";
    return "en";
  }

  function setLang(lang) {
    state.lang = lang;
    localStorage.setItem("lang", lang);

    const t = i18n[lang];
    const isAr = lang === "ar";

    document.documentElement.lang = isAr ? "ar" : "en";
    document.documentElement.dir = isAr ? "rtl" : "ltr";

    safeSetText("brandText", t.portfolio);
    safeSetText("badgeText", t.forSale);
    const heroSubtitle = typeof t.subtitle === "function" ? t.subtitle(state.buyNowPrice) : t.subtitle;
    safeSetText("heroSubtitle", heroSubtitle);

    safeSetText("buyNowLabel", t.buyNow);
    safeSetText("emailCta", t.makeOffer);
    safeSetText("copyCta", t.copyDomain);
    const paypalLabel = typeof t.paypalCta === "function" ? t.paypalCta(state.buyNowPrice) : t.paypalCta;
    safeSetText("paypalCta", paypalLabel);
    safeSetText("fineprint", t.fineprint);

    safeSetText("stat1k", t.fast);
    safeSetText("stat1v", t.response);
    safeSetText("stat2k", t.secure);
    safeSetText("stat2v", t.transfer);
    safeSetText("stat3k", t.direct);
    safeSetText("stat3v", t.purchase);

    safeSetText("noteTitle", t.interested);
    safeSetText("noteText", t.note);

    safeSetText("formTitle", t.formTitle);
    safeSetText("formSubtitle", t.formSubtitle);

    safeSetText("nameLabel", t.name);
    safeSetText("emailLabel", t.email);
    safeSetText("offerLabel", t.offer);
    safeSetText("phoneLabel", t.phone);
    safeSetText("messageLabel", t.message);

    safeSetText("submitBtn", t.openEmail);
    safeSetText("hintText", t.hint);

    safeSetText("checkBadge", t.checkBadge);
    safeSetText("checkSubtitle", t.checkSubtitle);
    safeSetText("proceedPayPal", t.proceedPayPal);
    safeSetText("cancelPayPal", t.cancelPayPal);

    safeSetText("thankMessage", t.thankMessage);
    safeSetText("backHome", t.backHome);

    // placeholders
    const form = $("offerForm");
    if (form && form.elements) {
      form.elements.name.placeholder = t.placeholders.name;
      form.elements.email.placeholder = t.placeholders.email;
      form.elements.offer.placeholder = t.placeholders.offer;
      form.elements.phone.placeholder = t.placeholders.phone;
      form.elements.message.placeholder = t.placeholders.message;
    }

    // lang toggle button label
    safeSetText("langToggle", isAr ? "English" : "العربية");

    updateMailtoCtas();
    updatePaypalLinks();
    updateSeo();
  }

  function updateSeo() {
    const domain = state.domain;
    const t = i18n[state.lang];

    // Title + H1
    safeSetText("domainTitle", domain);

    // SEO title: domain + for sale
    const title = state.lang === "ar"
      ? `${domain} للبيع`
      : `${domain} is for sale`;

    document.title = title;

    // Meta description (generic, but more relevant)
    const desc = state.lang === "ar"
      ? `النطاق ${domain} معروض للبيع. اشترِ عبر باي بال أو قدّم عرضاً.`
      : `The domain ${domain} is for sale. Buy now via PayPal or make an offer.`;

    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", desc);
  }

  function setFixedPrice() {
    state.buyNowPrice = formatEur(DEFAULT_PRICE_EUR);
    safeSetText("buyNowPrice", state.buyNowPrice);
    const row = $("priceRow");
    if (row) row.hidden = false;
  }
  function updateMailtoCtas() {
    safeSetHref("emailCta", "#offerForm");
    safeSetHref("footerEmail", `mailto:${OWNER_EMAIL}`);
    safeSetText("footerEmail", OWNER_EMAIL);
  }

  function buildPaypalUrl(domain) {
    const itemName = `Domain purchase: ${domain}`;
    const origin = window.location.origin || "";
    const returnUrl = `${origin}/thank-you.html`;
    const cancelUrl = `${origin}/`;
    const params = new URLSearchParams({
      cmd: "_xclick",
      business: OWNER_EMAIL,
      currency_code: "EUR",
      amount: String(DEFAULT_PRICE_EUR),
      item_name: itemName,
      return: returnUrl,
      cancel_return: cancelUrl,
    });
    return `https://www.paypal.com/cgi-bin/webscr?${params.toString()}`;
  }

  function updatePaypalLinks() {
    const payLink = buildPaypalUrl(state.domain);
    if (hasEl("paypalCta")) {
      const checkLink = `check-up.html?d=${encodeURIComponent(state.domain)}`;
      safeSetHref("paypalCta", checkLink);
    }
    if (hasEl("proceedPayPal")) {
      safeSetHref("proceedPayPal", payLink);
    }
  }

  function copyDomain() {
    const text = state.domain;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  function parseOfferAmount(raw) {
    if (!raw) return null;
    const match = String(raw).match(/[\d]+(?:[\s.,][\d]+)*/);
    if (!match) return null;

    const fragment = match[0].replace(/\s+/g, "");
    const cleaned = fragment.replace(/[^0-9.,]/g, "");
    if (!cleaned) return null;

    const lastComma = cleaned.lastIndexOf(",");
    const lastDot = cleaned.lastIndexOf(".");
    const lastSep = Math.max(lastComma, lastDot);

    if (lastSep !== -1 && cleaned.length - lastSep - 1 <= 2) {
      const intPart = cleaned.slice(0, lastSep).replace(/[.,]/g, "");
      const frac = cleaned.slice(lastSep + 1);
      const value = Number(`${intPart}.${frac}`);
      return Number.isNaN(value) ? null : value;
    }

    const value = Number(cleaned.replace(/[.,]/g, ""));
    return Number.isNaN(value) ? null : value;
  }

  function setFormStatus(text, variant) {
    const el = $("formStatus");
    if (!el) return;
    el.textContent = text || "";
    el.classList.remove("formStatus--error", "formStatus--success");
    if (variant) el.classList.add(`formStatus--${variant}`);
  }

  function detectPage() {
    if (hasEl("offerForm")) return "index";
    if (hasEl("proceedPayPal")) return "check";
    if (hasEl("thankMessage")) return "thank";
    return "index";
  }

  function initIndexPage() {
    setFixedPrice();
    updatePaypalLinks();

    if (hasEl("copyCta")) {
      $("copyCta").addEventListener("click", (e) => {
        e.preventDefault();
        copyDomain();
      });
    }

    if (hasEl("offerForm")) {
      $("offerForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const form = e.currentTarget;

        const fields = {
          name: (form.elements.name.value || "").trim(),
          email: (form.elements.email.value || "").trim(),
          offer: (form.elements.offer.value || "").trim(),
          phone: (form.elements.phone.value || "").trim(),
          message: (form.elements.message.value || "").trim(),
        };

        const t = i18n[state.lang];
        const hasContact = Boolean(fields.email || fields.phone);
        const hasContent = Boolean(fields.offer || fields.message);
        if (!hasContact || !hasContent) {
          setFormStatus(t.statusValidation, "error");
          return;
        }

        const offerAmount = parseOfferAmount(fields.offer);
        const autoAccepted = offerAmount !== null && offerAmount >= 1000;

        const payload = {
          domain: state.domain,
          lang: state.lang,
          name: fields.name,
          email: fields.email,
          phone: fields.phone,
          offerRaw: fields.offer,
          offerValue: offerAmount,
          autoAccept: autoAccepted,
          message: fields.message,
        };

        const submitBtn = $("submitBtn");
        if (submitBtn) submitBtn.disabled = true;
        setFormStatus(t.statusSending);

        fetch(FORMSPREE_ENDPOINT, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        })
          .then((resp) => {
            if (resp.ok) {
              setFormStatus(t.statusSuccess, "success");
              form.reset();
            } else {
              setFormStatus(t.statusError, "error");
            }
          })
          .catch(() => {
            setFormStatus(t.statusError, "error");
          })
          .finally(() => {
            if (submitBtn) submitBtn.disabled = false;
          });
      });
    }
  }

  function initCheckPage() {
    updatePaypalLinks();
    safeSetHref("cancelPayPal", "index.html");
  }

  function initThankPage() {
    safeSetHref("backHome", "index.html");
  }

  function init() {
    state.domain = getDomain();
    safeSetText("year", String(new Date().getFullYear()));
    setFixedPrice();

    const page = detectPage();
    if (hasEl("langToggle")) {
      $("langToggle").addEventListener("click", () => {
        setLang(state.lang === "ar" ? "en" : "ar");
      });
    }

    if (page === "index") initIndexPage();
    if (page === "check") initCheckPage();
    if (page === "thank") initThankPage();

    setLang(detectLang());
  }

  init();
})();
