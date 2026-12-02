/**
 * Main UI controller for Carver Pathways Evaluations.
 * Handles navigation, i18n, evaluation tabs/accordions, FAQ accordion,
 * consultation & attorney referral forms, privacy modal, and calm reveals.
 */

import {
  submitAttorneyReferral,
  submitConsultation,
} from "./api-client.js?v=20261201c";
import {
  SUPPORTED_LANGUAGES,
  applyTranslations,
  getCurrentLanguage,
  getTranslation,
} from "./i18n.js?v=20261201c";

const LANG_STORAGE_KEY = "carver_pathways_lang";
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let clientLanguageManuallyEdited = false;
const formFeedbackState = new Map();

function detectInitialLanguage() {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && SUPPORTED_LANGUAGES.some((item) => item.code === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return "en";
}

function setLanguage(langCode) {
  const activeLang = applyTranslations(langCode);
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, activeLang);
  } catch {
    // Ignore storage access errors
  }

  const shortBadge = document.getElementById("activeLangShort");
  const langMeta = SUPPORTED_LANGUAGES.find((item) => item.code === activeLang);
  if (shortBadge && langMeta) {
    shortBadge.textContent = langMeta.short;
  }

  document.querySelectorAll(".lang-option").forEach((btn) => {
    const isSelected = btn.getAttribute("data-lang") === activeLang;
    btn.setAttribute("aria-checked", isSelected ? "true" : "false");
  });

  const clientLangSelect = document.getElementById("clientLanguage");
  if (clientLangSelect && !clientLanguageManuallyEdited) {
    clientLangSelect.value = activeLang;
  }
  syncAllConditionalFormFields();
  refreshVisibleFormFeedback();
}

function trapFocusInContainer(container, event) {
  if (event.key !== "Tab" || !container) return;
  const focusables = Array.from(
    container.querySelectorAll(FOCUSABLE_SELECTOR)
  ).filter((el) => {
    if (el.closest("[hidden]")) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden";
  });

  if (focusables.length === 0) {
    event.preventDefault();
    return;
  }

  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey) {
    if (
      document.activeElement === first ||
      !container.contains(document.activeElement)
    ) {
      event.preventDefault();
      last.focus();
    }
  } else if (
    document.activeElement === last ||
    !container.contains(document.activeElement)
  ) {
    event.preventDefault();
    first.focus();
  }
}

/* ==========================================================================
   Sticky Header & Active Section Nav
   ========================================================================== */
function initHeaderAndScrollSpy() {
  const header = document.getElementById("siteHeader");
  const navLinks = Array.from(document.querySelectorAll(".primary-nav .nav-link"));

  const updateHeaderScrolled = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  updateHeaderScrolled();
  window.addEventListener("scroll", updateHeaderScrolled, { passive: true });

  if (navLinks.length === 0) {
    return;
  }

  const sectionIds = navLinks
    .map((link) => link.getAttribute("href"))
    .filter((href) => href && href.startsWith("#"))
    .map((href) => href.slice(1));

  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (sections.length === 0) {
    return;
  }

  let currentActiveId = null;

  const setActiveNav = (id) => {
    if (id === currentActiveId) return;
    currentActiveId = id;
    navLinks.forEach((link) => {
      const targetId = (link.getAttribute("href") || "").slice(1);
      const isActive = Boolean(id) && targetId === id;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const updateActiveSection = () => {
    const headerHeight = header ? header.getBoundingClientRect().height : 110;
    const probeY = headerHeight + Math.min(window.innerHeight * 0.22, 140);

    let activeId = "";
    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom > probeY) {
        activeId = section.id;
        break;
      }
    }

    setActiveNav(activeId);
  };

  let rafPending = false;
  const scheduleUpdate = () => {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(() => {
      rafPending = false;
      updateActiveSection();
    });
  };

  updateActiveSection();
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
}

/* ==========================================================================
   Language Switcher Dropdown
   ========================================================================== */
function initLanguageSwitcher() {
  const toggleBtn = document.getElementById("langToggleBtn");
  const menu = document.getElementById("langMenu");
  if (!toggleBtn || !menu) return;

  const openMenu = () => {
    menu.hidden = false;
    toggleBtn.setAttribute("aria-expanded", "true");
  };

  const closeMenu = ({ restoreFocus = false } = {}) => {
    menu.hidden = true;
    toggleBtn.setAttribute("aria-expanded", "false");
    if (restoreFocus) {
      toggleBtn.focus();
    }
  };

  toggleBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    const isExpanded = toggleBtn.getAttribute("aria-expanded") === "true";
    if (isExpanded) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  menu.querySelectorAll(".lang-option").forEach((optionBtn) => {
    optionBtn.addEventListener("click", () => {
      const nextLang = optionBtn.getAttribute("data-lang");
      if (nextLang) {
        setLanguage(nextLang);
      }
      closeMenu({ restoreFocus: true });
    });
  });

  document.addEventListener("click", (event) => {
    if (!menu.hidden && !menu.contains(event.target) && !toggleBtn.contains(event.target)) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menu.hidden) {
      closeMenu({ restoreFocus: true });
    }
  });
}

/* ==========================================================================
   Mobile Navigation Drawer
   ========================================================================== */
function initMobileDrawer() {
  const openBtn = document.getElementById("mobileMenuBtn");
  const drawer = document.getElementById("mobileDrawer");
  const closeBtn = document.getElementById("drawerCloseBtn");
  if (!openBtn || !drawer || !closeBtn) return;

  const openDrawer = () => {
    drawer.hidden = false;
    requestAnimationFrame(() => {
      drawer.classList.add("is-open");
    });
    openBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  };

  const closeDrawer = ({ restoreFocus = true } = {}) => {
    drawer.classList.remove("is-open");
    openBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    window.setTimeout(() => {
      if (!drawer.classList.contains("is-open")) {
        drawer.hidden = true;
      }
    }, 220);
    if (restoreFocus) {
      openBtn.focus();
    }
  };

  openBtn.addEventListener("click", openDrawer);
  closeBtn.addEventListener("click", () => closeDrawer({ restoreFocus: true }));

  drawer.addEventListener("click", (event) => {
    if (event.target === drawer) {
      closeDrawer({ restoreFocus: true });
    }
  });

  drawer.querySelectorAll("a[href^='#']").forEach((link) => {
    link.addEventListener("click", () => {
      closeDrawer({ restoreFocus: false });
    });
  });

  document.addEventListener("keydown", (event) => {
    if (drawer.hidden) return;
    if (event.key === "Escape") {
      closeDrawer({ restoreFocus: true });
      return;
    }
    trapFocusInContainer(drawer, event);
  });
}

/* ==========================================================================
   Section 6: Unified Responsive Evaluation Showcase + Pre-fill CTA
   ========================================================================== */
function initEvaluations() {
  const triggers = Array.from(document.querySelectorAll(".eval-trigger"));
  const panels = Array.from(document.querySelectorAll(".eval-panel"));
  const desktopMedia = window.matchMedia("(min-width: 900px)");
  let lastActiveKey =
    triggers
      .find((btn) => btn.getAttribute("aria-expanded") === "true")
      ?.getAttribute("data-eval") ||
    triggers[0]?.getAttribute("data-eval") ||
    "extreme-hardship";

  const activateEvaluation = (evalKey, { focusTrigger = false } = {}) => {
    if (!evalKey) return;
    lastActiveKey = evalKey;

    triggers.forEach((btn) => {
      const selected = btn.getAttribute("data-eval") === evalKey;
      btn.setAttribute("aria-expanded", selected ? "true" : "false");
      if (selected && focusTrigger) {
        btn.focus();
      }
    });

    panels.forEach((panel) => {
      const matches = panel.getAttribute("data-eval-panel") === evalKey;
      panel.hidden = !matches;
    });
  };

  const collapseAllEvaluations = () => {
    triggers.forEach((btn) => {
      btn.setAttribute("aria-expanded", "false");
    });
    panels.forEach((panel) => {
      panel.hidden = true;
    });
  };

  const ensureDesktopPanelOpen = () => {
    if (!desktopMedia.matches) return;
    const hasExpanded = triggers.some(
      (btn) => btn.getAttribute("aria-expanded") === "true"
    );
    if (!hasExpanded) {
      activateEvaluation(lastActiveKey);
    }
  };

  triggers.forEach((btn, index) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-eval");
      if (!key) return;
      const isExpanded = btn.getAttribute("aria-expanded") === "true";

      if (!desktopMedia.matches && isExpanded) {
        collapseAllEvaluations();
      } else {
        activateEvaluation(key);
      }
    });

    btn.addEventListener("keydown", (event) => {
      let nextIndex = null;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        nextIndex = (index + 1) % triggers.length;
      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        nextIndex = (index - 1 + triggers.length) % triggers.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = triggers.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        const targetTrigger = triggers[nextIndex];
        const targetKey = targetTrigger?.getAttribute("data-eval");
        if (desktopMedia.matches && targetKey) {
          activateEvaluation(targetKey, { focusTrigger: true });
        } else if (targetTrigger) {
          targetTrigger.focus();
        }
      }
    });
  });

  if (typeof desktopMedia.addEventListener === "function") {
    desktopMedia.addEventListener("change", ensureDesktopPanelOpen);
  } else if (typeof desktopMedia.addListener === "function") {
    desktopMedia.addListener(ensureDesktopPanelOpen);
  }
  ensureDesktopPanelOpen();

  // Contextual CTAs inside evaluation panels -> select client mode, pre-fill dropdown, scroll to #contact
  document.querySelectorAll("[data-book-eval]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const evalKey = btn.getAttribute("data-book-eval");
      const clientForm = document.getElementById("consultationForm");
      const clientStatus = document.getElementById("consultationStatus");
      if (clientForm && formFeedbackState.get(clientForm.id)?.successData) {
        resetSubmissionForm(clientForm, clientStatus);
      }
      switchContactAudience("client");
      const evalSelect = document.getElementById("clientEvaluationType");
      if (evalSelect && evalKey) {
        evalSelect.value = evalKey;
      }
      const contactSection = document.getElementById("contact");
      const prefersReduced =
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (contactSection) {
        contactSection.scrollIntoView({
          behavior: prefersReduced ? "auto" : "smooth",
        });
      }
      const focusNameInput = () => {
        const nameInput = document.getElementById("clientFullName");
        if (nameInput && clientForm && !clientForm.hidden) {
          try {
            nameInput.focus({ preventScroll: true });
          } catch {
            nameInput.focus();
          }
        }
      };
      if (prefersReduced) {
        focusNameInput();
      } else {
        window.setTimeout(focusNameInput, 450);
      }
    });
  });

  // Footer evaluation deep links -> select evaluation and scroll to #evaluations
  document.querySelectorAll("[data-jump-eval]").forEach((link) => {
    link.addEventListener("click", () => {
      const evalKey = link.getAttribute("data-jump-eval");
      if (evalKey) {
        activateEvaluation(evalKey);
      }
    });
  });
}

/* ==========================================================================
   Section 9: FAQ Accordion
   ========================================================================== */
function initFaqAccordion() {
  const triggers = Array.from(document.querySelectorAll(".faq-trigger"));
  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      const panelId = trigger.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      trigger.setAttribute("aria-expanded", expanded ? "false" : "true");
      if (panel) {
        panel.hidden = expanded;
      }
    });
  });
}

/* ==========================================================================
   Section 10: Audience Mode Toggle & Forms Handling
   ========================================================================== */
function switchContactAudience(mode) {
  const clientBtn = document.getElementById("toggleClientBtn");
  const attorneyBtn = document.getElementById("toggleAttorneyBtn");
  const clientForm = document.getElementById("consultationForm");
  const attorneyForm = document.getElementById("contactAttorneyForm");
  const clientStatus = document.getElementById("consultationStatus");
  const attorneyStatus = document.getElementById("contactAttorneyStatus");

  if (!clientBtn || !attorneyBtn || !clientForm || !attorneyForm) return;

  const isClient = mode !== "attorney";
  clientBtn.setAttribute("aria-pressed", isClient ? "true" : "false");
  attorneyBtn.setAttribute("aria-pressed", isClient ? "false" : "true");

  if (isClient) {
    attorneyForm.hidden = true;
    if (attorneyStatus) attorneyStatus.hidden = true;

    const clientState = formFeedbackState.get("consultationForm");
    if (clientState?.successData) {
      clientForm.hidden = true;
      if (clientStatus) clientStatus.hidden = false;
    } else {
      clientForm.hidden = false;
      if (clientStatus) {
        clientStatus.hidden = !Boolean(clientState?.errorResult);
      }
    }
  } else {
    clientForm.hidden = true;
    if (clientStatus) clientStatus.hidden = true;

    const attState = formFeedbackState.get("contactAttorneyForm");
    if (attState?.successData) {
      attorneyForm.hidden = true;
      if (attorneyStatus) attorneyStatus.hidden = false;
    } else {
      attorneyForm.hidden = false;
      if (attorneyStatus) {
        attorneyStatus.hidden = !Boolean(attState?.errorResult);
      }
    }
  }
}

function resetSubmissionForm(formElement, statusBox) {
  if (!formElement) return;
  formElement.reset();
  if (formElement.id === "consultationForm") {
    clientLanguageManuallyEdited = false;
    const clientLangSelect = document.getElementById("clientLanguage");
    if (clientLangSelect) {
      clientLangSelect.value = getCurrentLanguage();
    }
  }
  if (formElement.id) {
    formFeedbackState.delete(formElement.id);
  }
  clearFormErrors(formElement);
  formElement.hidden = false;
  if (statusBox) {
    statusBox.hidden = true;
  }
  updateCharCounters();
  syncAllOtherLanguageVisibility();
  syncClientDeadlineVisibility();
}

function clearFormErrors(form) {
  form.querySelectorAll("[aria-invalid='true']").forEach((el) => {
    el.removeAttribute("aria-invalid");
  });
  form.querySelectorAll(".field-error").forEach((el) => {
    el.textContent = "";
  });
}

function resolveErrorCodeText(errorCode, fallbackMessage) {
  const lang = getCurrentLanguage();
  if (errorCode) {
    const translated = getTranslation(lang, `forms.feedback.errors.${errorCode}`);
    if (typeof translated === "string" && translated.trim().length > 0) {
      return translated;
    }
  }
  return fallbackMessage || getTranslation(lang, "forms.feedback.networkError");
}

function applyFieldErrors(
  form,
  fieldErrors = {},
  fieldErrorCodes = {},
  { focusFirst = true } = {}
) {
  let firstInvalid = null;
  const fieldNames = new Set([
    ...Object.keys(fieldErrors || {}),
    ...Object.keys(fieldErrorCodes || {}),
  ]);

  fieldNames.forEach((fieldName) => {
    if (fieldName === "_form") return;
    const code = fieldErrorCodes ? fieldErrorCodes[fieldName] : undefined;
    const fallback = fieldErrors ? fieldErrors[fieldName] : undefined;
    const message = resolveErrorCodeText(code, fallback);
    const input = form.querySelector(`[name="${fieldName}"]`);
    const errorEl = form.querySelector(`[data-error-for="${fieldName}"]`);
    if (input) {
      input.setAttribute("aria-invalid", "true");
      if (!firstInvalid) firstInvalid = input;
    }
    if (errorEl) {
      errorEl.textContent = message;
    }
  });

  if (focusFirst && firstInvalid) {
    firstInvalid.focus();
  }
}

function resolveBannerError(result) {
  const lang = getCurrentLanguage();
  const errorCode = result && result.errorCode;
  const fieldErrors = (result && result.fieldErrors) || {};
  const fieldErrorCodes = (result && result.fieldErrorCodes) || {};

  if (errorCode && errorCode !== "validation_failed") {
    return {
      title: getTranslation(lang, "forms.feedback.errorBannerTitle"),
      body: resolveErrorCodeText(errorCode, result.error),
    };
  }

  const formLevelCode = fieldErrorCodes._form;
  const formLevelFallback = fieldErrors._form;
  const body =
    formLevelCode || formLevelFallback
      ? resolveErrorCodeText(formLevelCode, formLevelFallback)
      : resolveErrorCodeText("validation_failed", result && result.error);

  return {
    title: getTranslation(lang, "forms.feedback.validationBanner"),
    body,
  };
}

function resolveEstimatedResponseText(submissionType, rawEstimatedResponse) {
  const lang = getCurrentLanguage();
  if (submissionType) {
    const translated = getTranslation(
      lang,
      `forms.feedback.estimatedResponse.${submissionType}`
    );
    if (typeof translated === "string" && translated.trim().length > 0) {
      return translated;
    }
  }
  return rawEstimatedResponse || "";
}

function renderStatusBanner({
  statusBox,
  formElement,
  kind,
  title,
  body,
  referenceId,
  estimatedResponse,
  submissionType,
  offline,
  mailtoHref,
  scroll = true,
}) {
  if (!statusBox) return;
  const lang = getCurrentLanguage();
  statusBox.hidden = false;
  statusBox.className = `form-status-box ${
    kind === "success" ? "is-success" : "is-error"
  }`;

  statusBox.innerHTML = "";

  const header = document.createElement("div");
  header.className = "status-header";
  header.textContent = title;
  statusBox.appendChild(header);

  const msg = document.createElement("p");
  msg.style.margin = "0";
  msg.textContent = body;
  statusBox.appendChild(msg);

  if (referenceId) {
    const refWrap = document.createElement("div");
    refWrap.className = "status-ref";
    const refLabel = getTranslation(lang, "forms.feedback.refLabel");
    refWrap.textContent = `${refLabel} ${referenceId}`;
    statusBox.appendChild(refWrap);
  }

  const localizedTimeline = resolveEstimatedResponseText(
    submissionType,
    estimatedResponse
  );
  if (kind === "success" && localizedTimeline) {
    const timelineEl = document.createElement("p");
    timelineEl.className = "status-timeline";
    const timelineLabel = getTranslation(
      lang,
      "forms.feedback.estimatedResponseLabel"
    );
    timelineEl.textContent = `${timelineLabel} ${localizedTimeline}`;
    statusBox.appendChild(timelineEl);
  }

  if (offline) {
    const offlineMsg = document.createElement("p");
    offlineMsg.style.margin = "8px 0 0";
    offlineMsg.style.fontSize = "0.88rem";
    offlineMsg.textContent = getTranslation(lang, "forms.feedback.offlineNote");
    statusBox.appendChild(offlineMsg);
  }

  if (kind === "success") {
    const actions = document.createElement("div");
    actions.className = "status-actions";

    if (mailtoHref) {
      const mailLink = document.createElement("a");
      mailLink.href = mailtoHref;
      mailLink.className = "btn btn-sm btn-primary";
      mailLink.textContent = getTranslation(
        lang,
        "forms.feedback.mailtoFollowUp"
      );
      actions.appendChild(mailLink);
    }

    if (formElement) {
      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "btn btn-sm btn-secondary";
      resetBtn.textContent = getTranslation(
        lang,
        "forms.feedback.submitAnother"
      );
      resetBtn.addEventListener("click", () => {
        resetSubmissionForm(formElement, statusBox);
      });
      actions.appendChild(resetBtn);
    }

    if (actions.children.length > 0) {
      statusBox.appendChild(actions);
    }
    if (formElement) {
      formElement.hidden = true;
    }
  }

  if (scroll) {
    statusBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

function renderSuccessBannerForEntry(entry, { scroll = true } = {}) {
  const lang = getCurrentLanguage();
  const isConsultation = entry.submissionType === "consultation";
  const titleKey = isConsultation
    ? "forms.feedback.clientSuccessTitle"
    : "forms.feedback.attorneySuccessTitle";
  const bodyKey = isConsultation
    ? "forms.feedback.clientSuccessBody"
    : "forms.feedback.attorneySuccessBody";

  renderStatusBanner({
    statusBox: entry.statusBox,
    formElement: entry.form,
    kind: "success",
    title: getTranslation(lang, titleKey),
    body: getTranslation(lang, bodyKey),
    referenceId: entry.successData.referenceId,
    estimatedResponse: entry.successData.estimatedResponse,
    submissionType: entry.submissionType,
    offline: Boolean(entry.successData.offline),
    mailtoHref: entry.successData.mailtoBackupHref || null,
    scroll,
  });
}

function refreshVisibleFormFeedback() {
  formFeedbackState.forEach((entry) => {
    if (!entry.statusBox || entry.statusBox.hidden) return;
    if (entry.successData) {
      renderSuccessBannerForEntry(entry, { scroll: false });
      return;
    }
    if (entry.errorResult) {
      clearFormErrors(entry.form);
      applyFieldErrors(
        entry.form,
        entry.errorResult.fieldErrors || {},
        entry.errorResult.fieldErrorCodes || {},
        { focusFirst: false }
      );
      const { title, body } = resolveBannerError(entry.errorResult);
      renderStatusBanner({
        statusBox: entry.statusBox,
        kind: "error",
        title,
        body,
        scroll: false,
      });
    }
  });
}

function setButtonLoading(button, isLoading, loadingLabelKey, defaultLabelKey) {
  if (!button) return;
  const lang = getCurrentLanguage();
  button.disabled = isLoading;
  if (isLoading) {
    button.dataset.prevHtml = button.innerHTML;
    button.innerHTML = `<span class="btn-spinner" aria-hidden="true"></span><span>${getTranslation(
      lang,
      loadingLabelKey
    )}</span>`;
  } else {
    button.textContent = getTranslation(lang, defaultLabelKey);
  }
}

function updateCharCounters() {
  document.querySelectorAll("[data-char-target]").forEach((counterEl) => {
    const targetId = counterEl.getAttribute("data-char-target");
    const max = counterEl.getAttribute("data-char-max") || "240";
    const input = targetId ? document.getElementById(targetId) : null;
    const len = input ? input.value.length : 0;
    counterEl.textContent = `${len} / ${max}`;
  });
}

const LANGUAGE_OTHER_BINDINGS = [
  ["clientLanguage", "clientLanguageOtherWrap"],
  ["contactAttLang", "contactAttLangOtherWrap"],
];

function clearHiddenFieldState(wrapperEl) {
  if (!wrapperEl) return;
  const input = wrapperEl.querySelector("input, select, textarea");
  if (!input) return;

  input.value = "";
  input.removeAttribute("aria-invalid");

  const form = wrapperEl.closest("form");
  const fieldName = input.getAttribute("name");
  if (!form || !fieldName) return;

  const errorEl = form.querySelector(`[data-error-for="${fieldName}"]`);
  if (errorEl) errorEl.textContent = "";

  if (form.id && formFeedbackState.has(form.id)) {
    const state = formFeedbackState.get(form.id);
    if (state.errorResult) {
      if (state.errorResult.fieldErrors) {
        delete state.errorResult.fieldErrors[fieldName];
      }
      if (state.errorResult.fieldErrorCodes) {
        delete state.errorResult.fieldErrorCodes[fieldName];
      }
    }
  }
}

function syncAllOtherLanguageVisibility() {
  LANGUAGE_OTHER_BINDINGS.forEach(([selectId, wrapId]) => {
    const langSelect = document.getElementById(selectId);
    const otherField = document.getElementById(wrapId);
    if (!langSelect || !otherField) return;
    const isHidden = langSelect.value !== "other";
    otherField.hidden = isHidden;
    if (isHidden) {
      clearHiddenFieldState(otherField);
    }
  });
}

function syncClientDeadlineVisibility() {
  const urgencySelect = document.getElementById("clientUrgency");
  const deadlineWrap = document.getElementById("clientDeadlineWrap");
  if (!urgencySelect || !deadlineWrap) return;
  const isHidden = !["upcoming-deadline", "expedited"].includes(
    urgencySelect.value
  );
  deadlineWrap.hidden = isHidden;
  if (isHidden) {
    clearHiddenFieldState(deadlineWrap);
  }
}

function syncAllConditionalFormFields() {
  syncAllOtherLanguageVisibility();
  syncClientDeadlineVisibility();
}

function initForms() {
  const clientToggleBtn = document.getElementById("toggleClientBtn");
  const attorneyToggleBtn = document.getElementById("toggleAttorneyBtn");

  if (clientToggleBtn && attorneyToggleBtn) {
    clientToggleBtn.addEventListener("click", () => {
      switchContactAudience("client");
    });
    attorneyToggleBtn.addEventListener("click", () => {
      switchContactAudience("attorney");
    });
  }

  document.querySelectorAll("[data-open-attorney-form]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      const attorneyForm = document.getElementById("contactAttorneyForm");
      const attorneyStatus = document.getElementById("contactAttorneyStatus");
      if (attorneyForm && formFeedbackState.get(attorneyForm.id)?.successData) {
        resetSubmissionForm(attorneyForm, attorneyStatus);
      }
      switchContactAudience("attorney");
      syncAllConditionalFormFields();

      const contactSection = document.getElementById("contact");
      const attorneyNameInput = document.getElementById("contactAttName");
      const prefersReduced =
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (contactSection) {
        contactSection.scrollIntoView({
          behavior: prefersReduced ? "auto" : "smooth",
          block: "start",
        });
      }

      if (attorneyNameInput && attorneyForm && !attorneyForm.hidden) {
        try {
          attorneyNameInput.focus({ preventScroll: true });
        } catch {
          attorneyNameInput.focus();
        }
      }
    });
  });

  // Live character counters and conditional other language inputs
  document.querySelectorAll("textarea[maxlength]").forEach((textarea) => {
    textarea.addEventListener("input", updateCharCounters);
  });
  updateCharCounters();

  LANGUAGE_OTHER_BINDINGS.forEach(([selectId]) => {
    const langSelect = document.getElementById(selectId);
    if (!langSelect) return;
    langSelect.addEventListener("change", () => {
      if (selectId === "clientLanguage") {
        clientLanguageManuallyEdited = true;
      }
      syncAllOtherLanguageVisibility();
    });
  });

  const clientUrgencySelect = document.getElementById("clientUrgency");
  if (clientUrgencySelect) {
    clientUrgencySelect.addEventListener(
      "change",
      syncClientDeadlineVisibility
    );
  }

  syncAllConditionalFormFields();

  // Clear field errors on user edit
  const clearEditedField = (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const form = target.closest("form");
    if (!form) return;
    const name = target.getAttribute("name");
    if (!name) return;
    target.removeAttribute("aria-invalid");
    const errorEl = form.querySelector(`[data-error-for="${name}"]`);
    if (errorEl) errorEl.textContent = "";

    if (form.id && formFeedbackState.has(form.id)) {
      const state = formFeedbackState.get(form.id);
      if (state.errorResult) {
        if (state.errorResult.fieldErrors) {
          delete state.errorResult.fieldErrors[name];
        }
        if (state.errorResult.fieldErrorCodes) {
          delete state.errorResult.fieldErrorCodes[name];
        }
      }
    }
  };

  document.querySelectorAll("form").forEach((form) => {
    form.addEventListener("input", clearEditedField);
    form.addEventListener("change", clearEditedField);
  });

  // 1) Consultation Request Form (#consultationForm)
  const consultationForm = document.getElementById("consultationForm");
  const consultationStatus = document.getElementById("consultationStatus");
  if (consultationForm) {
    consultationForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      clearFormErrors(consultationForm);
      if (consultationStatus) consultationStatus.hidden = true;
      formFeedbackState.delete("consultationForm");

      const submitBtn = consultationForm.querySelector('button[type="submit"]');
      setButtonLoading(
        submitBtn,
        true,
        "forms.client.submitting",
        "forms.client.submitBtn"
      );

      const formData = new FormData(consultationForm);
      const preferredLanguage = String(
        formData.get("preferredLanguage") || "en"
      );
      const urgency = String(formData.get("urgency") || "standard");
      const payload = {
        fullName: String(formData.get("fullName") || ""),
        contact: String(formData.get("contact") || ""),
        evaluationType: String(formData.get("evaluationType") || "not-sure"),
        preferredLanguage,
        preferredLanguageOther:
          preferredLanguage === "other"
            ? String(formData.get("preferredLanguageOther") || "")
            : "",
        urgency,
        deadlineDate:
          urgency === "upcoming-deadline" || urgency === "expedited"
            ? String(formData.get("deadlineDate") || "")
            : "",
        appointmentPreference: "either",
        schedulingNote: "",
      };

      const result = await submitConsultation(payload);

      setButtonLoading(
        submitBtn,
        false,
        "forms.client.submitting",
        "forms.client.submitBtn"
      );

      if (!result.ok) {
        formFeedbackState.set("consultationForm", {
          form: consultationForm,
          statusBox: consultationStatus,
          submissionType: "consultation",
          errorResult: result,
        });
        applyFieldErrors(
          consultationForm,
          result.fieldErrors || {},
          result.fieldErrorCodes || {}
        );
        const { title, body } = resolveBannerError(result);
        renderStatusBanner({
          statusBox: consultationStatus,
          kind: "error",
          title,
          body,
        });
        return;
      }

      const entry = {
        form: consultationForm,
        statusBox: consultationStatus,
        submissionType: "consultation",
        successData: {
          ...result.data,
          offline: Boolean(result.offline),
        },
      };
      formFeedbackState.set("consultationForm", entry);
      renderSuccessBannerForEntry(entry);
    });
  }

  // 2) Attorney Referral Form (Section 10 #contactAttorneyForm)
  const attachAttorneyHandler = (formId, statusId) => {
    const form = document.getElementById(formId);
    const statusBox = document.getElementById(statusId);
    if (!form) return;

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      clearFormErrors(form);
      if (statusBox) statusBox.hidden = true;
      formFeedbackState.delete(formId);

      const submitBtn = form.querySelector('button[type="submit"]');
      setButtonLoading(
        submitBtn,
        true,
        "forms.attorney.submitting",
        "forms.attorney.submitBtn"
      );

      const formData = new FormData(form);
      const expeditedCheckbox = form.querySelector('input[name="expeditedRequested"]');
      const payload = {
        attorneyName: String(formData.get("attorneyName") || ""),
        firmName: String(formData.get("firmName") || ""),
        attorneyEmail: String(formData.get("attorneyEmail") || ""),
        attorneyPhone: String(formData.get("attorneyPhone") || ""),
        clientInitials: String(formData.get("clientInitials") || ""),
        evaluationType: String(
          formData.get("evaluationType") || "multiple-or-unsure"
        ),
        clientLanguage: String(formData.get("clientLanguage") || "en"),
        clientLanguageOther: String(formData.get("clientLanguageOther") || ""),
        expeditedRequested: Boolean(
          expeditedCheckbox && expeditedCheckbox.checked
        ),
        courtDeadline: String(formData.get("courtDeadline") || ""),
        preferredSetting: String(formData.get("preferredSetting") || "either"),
        referralNote: String(formData.get("referralNote") || ""),
      };

      const result = await submitAttorneyReferral(payload);

      setButtonLoading(
        submitBtn,
        false,
        "forms.attorney.submitting",
        "forms.attorney.submitBtn"
      );

      if (!result.ok) {
        formFeedbackState.set(formId, {
          form,
          statusBox,
          submissionType: "attorney_referral",
          errorResult: result,
        });
        applyFieldErrors(
          form,
          result.fieldErrors || {},
          result.fieldErrorCodes || {}
        );
        const { title, body } = resolveBannerError(result);
        renderStatusBanner({
          statusBox,
          kind: "error",
          title,
          body,
        });
        return;
      }

      const entry = {
        form,
        statusBox,
        submissionType: "attorney_referral",
        successData: {
          ...result.data,
          offline: Boolean(result.offline),
        },
      };
      formFeedbackState.set(formId, entry);
      renderSuccessBannerForEntry(entry);
    });
  };

  attachAttorneyHandler("contactAttorneyForm", "contactAttorneyStatus");
}

/* ==========================================================================
   Privacy Policy Modal
   ========================================================================== */
function initPrivacyModal() {
  const openBtn = document.getElementById("privacyModalBtn");
  const backdrop = document.getElementById("privacyModalBackdrop");
  const closeBtn = document.getElementById("privacyModalClose");
  if (!openBtn || !backdrop || !closeBtn) return;

  const openModal = () => {
    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  };

  const closeModal = () => {
    backdrop.hidden = true;
    document.body.style.overflow = "";
    openBtn.focus();
  };

  openBtn.addEventListener("click", openModal);
  closeBtn.addEventListener("click", closeModal);
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) {
      closeModal();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (backdrop.hidden) return;
    if (event.key === "Escape") {
      closeModal();
      return;
    }
    trapFocusInContainer(backdrop, event);
  });
}

/* ==========================================================================
   Calm Scroll Reveal (Respects prefers-reduced-motion)
   ========================================================================== */
function initScrollReveal() {
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const elements = Array.from(document.querySelectorAll(".reveal"));
  if (prefersReduced || !("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  document.documentElement.classList.add("js-enhanced");

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
  );

  elements.forEach((el) => observer.observe(el));
}

function initLocationMapGuard() {
  const mapFrame = document.getElementById("officeMapFrame");
  const interactBtn = document.getElementById("mapInteractBtn");
  if (!mapFrame || !interactBtn) return;

  const setInteractive = (active) => {
    mapFrame.classList.toggle("is-interactive", active);
    interactBtn.setAttribute("aria-pressed", active ? "true" : "false");
  };

  interactBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    setInteractive(true);
  });

  const handleOutsideInteraction = (event) => {
    if (!mapFrame.classList.contains("is-interactive")) return;
    if (event.target instanceof Node && !mapFrame.contains(event.target)) {
      setInteractive(false);
    }
  };

  document.addEventListener("click", handleOutsideInteraction);
  document.addEventListener("touchstart", handleOutsideInteraction, {
    passive: true,
  });
}

/* ==========================================================================
   Initialize Application
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  setLanguage(detectInitialLanguage());
  initHeaderAndScrollSpy();
  initLanguageSwitcher();
  initMobileDrawer();
  initEvaluations();
  initFaqAccordion();
  initForms();
  initPrivacyModal();
  initLocationMapGuard();
  initScrollReveal();
});
