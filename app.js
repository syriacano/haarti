(function () {
  const OWNER_EMAIL = "syriacano@gmail.com";
  const DEFAULT_PRICE_EUR = 1200;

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
      formSubtitle: "Fill the form and your email client will open with a prepared message.",
      name: "Name",
      email: "Email",
      offer: "Offer amount",
      phone: "Phone (optional)",
      message: "Message",
      openEmail: "Send offer",
      reset: "Reset",
      formError: "Add an offer, email, or message before sending.",
      fallbackTitle: "If your email app does not open, copy and send this message:",
      copyFallback: "Copy message",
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
      formSubtitle: "املأ النموذج وسيتم فتح تطبيق البريد مع رسالة جاهزة.",
      name: "الاسم",
      email: "البريد الإلكتروني",
      offer: "قيمة العرض",
      phone: "الهاتف (اختياري)",
      message: "الرسالة",
      openEmail: "إرسال العرض",
      reset: "إعادة ضبط",
      formError: "أضِف عرضاً أو بريداً إلكترونياً أو رسالة قبل الإرسال.",
      fallbackTitle: "إذا لم يفتح تطبيق البريد، انسخ وأرسل هذه الرسالة:",
      copyFallback: "نسخ الرسالة",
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
    safeSetText("resetBtn", t.reset);
    safeSetText("hintText", t.hint);
    safeSetText("formError", t.formError);
    safeSetText("fallbackTitle", t.fallbackTitle);
    safeSetText("copyFallback", t.copyFallback);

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

  function buildEmailBody(fields, options = {}) {
    const lines = [];
    const domain = state.domain;
    const t = i18n[state.lang];

    lines.push(`Domain: ${domain}`);
    if (state.buyNowPrice) lines.push(`Listed price: ${state.buyNowPrice}`);
    if (fields.name) lines.push(`Name: ${fields.name}`);
    if (fields.email) lines.push(`Email: ${fields.email}`);
    if (fields.phone) lines.push(`Phone: ${fields.phone}`);
    if (fields.offer) lines.push(`Offer: ${fields.offer}`);
    if (options.autoAccepted) lines.push(t.autoAcceptNote);
    lines.push("");
    lines.push("Message:");
    lines.push(fields.message || "");
    lines.push("");
    lines.push("—");
    lines.push("Sent from the domain landing page.");

    return lines.join("\n");
  }

  function makeMailtoLink(fields, options = {}) {
    const t = i18n[state.lang];
    let subject = t.emailSubject(state.domain);
    if (options.autoAccepted) {
      subject = `${t.autoAcceptPrefix} ${subject}`;
    }

    const body = buildEmailBody(fields, options);

    const params = new URLSearchParams();
    params.set("subject", subject);
    params.set("body", body);

    return `mailto:${OWNER_EMAIL}?${params.toString()}`;
  }

  function updateMailtoCtas() {
    // CTA uses a minimal default body
    const t = i18n[state.lang];
    const link = makeMailtoLink({ message: state.lang === "ar" ? "مرحباً، أود تقديم عرض." : "Hi, I would like to make an offer." });
    safeSetHref("emailCta", link);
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

  function showFormError(text) {
    const el = $("formError");
    if (!el) return;
    el.textContent = text;
    el.hidden = !text;
  }

  function showFallback(subject, body) {
    const block = $("fallbackBlock");
    const ta = $("fallbackText");
    if (!block || !ta) return;
    block.hidden = false;
    ta.value = `Subject: ${subject}\n\n${body}`;
  }

  function attachFallbackCopy() {
    const btn = $("copyFallback");
    const ta = $("fallbackText");
    if (!btn || !ta) return;
    btn.addEventListener("click", () => {
      const text = ta.value || "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      } else {
        const helper = document.createElement("textarea");
        helper.value = text;
        document.body.appendChild(helper);
        helper.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(helper);
      }
    });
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

    if (hasEl("resetBtn")) {
      $("resetBtn").addEventListener("click", () => {
        $("offerForm").reset();
        showFormError("");
        const block = $("fallbackBlock");
        if (block) block.hidden = true;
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

        const allEmpty = !fields.offer && !fields.email && !fields.message;
        if (allEmpty) {
          const t = i18n[state.lang];
          showFormError(t.formError);
          return;
        }

        showFormError("");

        const offerAmount = parseOfferAmount(fields.offer);
        const autoAccepted = offerAmount !== null && offerAmount >= 1000;

        const mailto = makeMailtoLink(fields, { autoAccepted });
        const subject = i18n[state.lang].emailSubject(state.domain);
        const finalSubject = autoAccepted ? `${i18n[state.lang].autoAcceptPrefix} ${subject}` : subject;
        const body = buildEmailBody(fields, { autoAccepted });

        showFallback(finalSubject, body);
        window.location.href = mailto;
      });
    }

    attachFallbackCopy();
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
