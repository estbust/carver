/**
 * Frontend API client and offline-resilient fallback for Carver Pathways Evaluations.
 * Mirrors backend/validators.js rules and communicates with /api/consultations
 * and /api/attorney-referrals.
 */

const OFFLINE_STORAGE_KEY = "carver_pathways_offline_submissions";
const PRACTICE_EMAIL = "mickicarver@carverpathways.com";

const EVALUATION_TYPES = new Set([
  "extreme-hardship",
  "asylum",
  "vawa",
  "u-visa",
  "t-visa",
  "not-sure",
]);

const ATTORNEY_EVALUATION_TYPES = new Set([
  ...EVALUATION_TYPES,
  "multiple-or-unsure",
]);

const PREFERRED_LANGUAGES = new Set(["en", "fr", "ht", "es", "other"]);
const URGENCY_LEVELS = new Set([
  "standard",
  "expedited",
  "upcoming-deadline",
  "flexible",
]);
const APPOINTMENT_PREFERENCES = new Set(["either", "in-person", "virtual"]);

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;
const COLLAPSE_SPACE_RE = /\s+/g;
const EMAIL_RE =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;
const PHONE_CHARS_RE = /^[+\d\s().-]+$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function sanitizeString(value) {
  if (value === undefined || value === null) {
    return "";
  }
  if (typeof value !== "string") {
    return null;
  }
  return value
    .normalize("NFC")
    .replace(CONTROL_CHARS_RE, " ")
    .replace(COLLAPSE_SPACE_RE, " ")
    .trim();
}

export function isValidEmail(value) {
  if (!value || value.length > 254 || value.includes("..")) {
    return false;
  }
  if (!EMAIL_RE.test(value)) {
    return false;
  }
  const [, domain] = value.split("@");
  const tld = domain.split(".").pop() || "";
  return tld.length >= 2;
}

export function isValidPhone(value) {
  if (!value || value.length > 32 || !PHONE_CHARS_RE.test(value)) {
    return false;
  }
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validateOptionalDeadline(
  value,
  fieldName,
  fieldErrors,
  fieldErrorCodes
) {
  const cleaned = sanitizeString(value);
  if (cleaned === null) {
    fieldErrors[fieldName] =
      "Please enter a valid deadline date or brief timeframe.";
    fieldErrorCodes[fieldName] = "invalid_deadline";
    return "";
  }
  if (!cleaned) {
    return "";
  }
  if (cleaned.length > 40) {
    fieldErrors[fieldName] = "Deadline must be 40 characters or fewer.";
    fieldErrorCodes[fieldName] = "deadline_too_long";
    return "";
  }
  if (ISO_DATE_RE.test(cleaned)) {
    const [year, month, day] = cleaned.split("-").map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    const isRealDate =
      parsed.getUTCFullYear() === year &&
      parsed.getUTCMonth() === month - 1 &&
      parsed.getUTCDate() === day;
    if (!isRealDate) {
      fieldErrors[fieldName] =
        "Please enter a valid calendar date (YYYY-MM-DD).";
      fieldErrorCodes[fieldName] = "invalid_calendar_date";
      return "";
    }
  }
  return cleaned;
}

function validateOptionalEnum(
  rawValue,
  defaultValue,
  allowed,
  fieldName,
  label,
  fieldErrors,
  fieldErrorCodes,
  codeSuffix
) {
  const cleaned = sanitizeString(rawValue);
  if (cleaned === null) {
    fieldErrors[fieldName] = `Please select a valid ${label}.`;
    fieldErrorCodes[fieldName] = `invalid_${codeSuffix}`;
    return defaultValue;
  }
  if (!cleaned) {
    return defaultValue;
  }
  if (!allowed.has(cleaned)) {
    fieldErrors[fieldName] = `Selected ${label} is not supported.`;
    fieldErrorCodes[fieldName] = `unsupported_${codeSuffix}`;
    return defaultValue;
  }
  return cleaned;
}

function validateOptionalLanguageOther(
  rawValue,
  fieldName,
  fieldErrors,
  fieldErrorCodes
) {
  const cleaned = sanitizeString(rawValue);
  if (cleaned === null) {
    fieldErrors[fieldName] = "Preferred language note must be text.";
    fieldErrorCodes[fieldName] = "invalid_language_other";
    return "";
  }
  if (cleaned.length > 60) {
    fieldErrors[fieldName] =
      "Other language description must be 60 characters or fewer.";
    fieldErrorCodes[fieldName] = "language_other_too_long";
    return "";
  }
  return cleaned;
}

function parseBooleanFlag(value, fieldName, fieldErrors, fieldErrorCodes) {
  if (value === undefined || value === null || value === "") {
    return false;
  }
  if (typeof value === "boolean") {
    return value;
  }
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (normalized === "true" || normalized === "1" || normalized === "yes") {
      return true;
    }
    if (normalized === "false" || normalized === "0" || normalized === "no") {
      return false;
    }
  }
  fieldErrors[fieldName] = "Expedited flag must be true or false.";
  fieldErrorCodes[fieldName] = "invalid_expedited_flag";
  return false;
}

/**
 * Client-side validation matching POST /api/consultations.
 */
export function validateConsultationInput(raw) {
  if (!isPlainObject(raw)) {
    return {
      valid: false,
      fieldErrors: {
        _form: "Invalid request payload. Please submit a JSON object.",
      },
      fieldErrorCodes: {
        _form: "invalid_payload",
      },
    };
  }

  const fieldErrors = {};
  const fieldErrorCodes = {};

  const fullName = sanitizeString(raw.fullName);
  if (fullName === null || fullName.length < 2 || fullName.length > 120) {
    fieldErrors.fullName =
      "Please enter your full name (between 2 and 120 characters).";
    fieldErrorCodes.fullName = "invalid_full_name";
  }

  const rawContact = sanitizeString(raw.contact);
  let contact = "";
  let contactType = null;
  if (!rawContact) {
    fieldErrors.contact =
      "Please provide a valid email address or phone number (at least 10 digits).";
    fieldErrorCodes.contact = "contact_required";
  } else if (rawContact.includes("@")) {
    const normalizedEmail = rawContact.toLowerCase();
    if (!isValidEmail(normalizedEmail)) {
      fieldErrors.contact = "Please enter a valid email address.";
      fieldErrorCodes.contact = "invalid_email";
    } else {
      contact = normalizedEmail;
      contactType = "email";
    }
  } else if (isValidPhone(rawContact)) {
    contact = rawContact;
    contactType = "phone";
  } else {
    fieldErrors.contact =
      "Please enter a valid email address or phone number with at least 10 digits.";
    fieldErrorCodes.contact = "invalid_contact_format";
  }

  const evaluationType = validateOptionalEnum(
    raw.evaluationType,
    "not-sure",
    EVALUATION_TYPES,
    "evaluationType",
    "evaluation type",
    fieldErrors,
    fieldErrorCodes,
    "evaluation_type"
  );

  const preferredLanguage = validateOptionalEnum(
    raw.preferredLanguage,
    "en",
    PREFERRED_LANGUAGES,
    "preferredLanguage",
    "preferred language",
    fieldErrors,
    fieldErrorCodes,
    "preferred_language"
  );

  const preferredLanguageOther = validateOptionalLanguageOther(
    raw.preferredLanguageOther,
    "preferredLanguageOther",
    fieldErrors,
    fieldErrorCodes
  );

  const urgency = validateOptionalEnum(
    raw.urgency,
    "standard",
    URGENCY_LEVELS,
    "urgency",
    "urgency level",
    fieldErrors,
    fieldErrorCodes,
    "urgency"
  );

  const deadlineDate = validateOptionalDeadline(
    raw.deadlineDate,
    "deadlineDate",
    fieldErrors,
    fieldErrorCodes
  );

  const appointmentPreference = validateOptionalEnum(
    raw.appointmentPreference,
    "either",
    APPOINTMENT_PREFERENCES,
    "appointmentPreference",
    "appointment preference",
    fieldErrors,
    fieldErrorCodes,
    "appointment_preference"
  );

  const schedulingNote = sanitizeString(raw.schedulingNote);
  if (schedulingNote === null) {
    fieldErrors.schedulingNote = "Scheduling note must be plain text.";
    fieldErrorCodes.schedulingNote = "invalid_scheduling_note";
  } else if (schedulingNote.length > 240) {
    fieldErrors.schedulingNote =
      "Scheduling note must be 240 characters or fewer. Please do not enter detailed clinical history in this online form—we will discuss your case privately during your free phone consultation.";
    fieldErrorCodes.schedulingNote = "scheduling_note_too_long";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { valid: false, fieldErrors, fieldErrorCodes };
  }

  return {
    valid: true,
    data: {
      fullName,
      contact,
      contactType,
      evaluationType,
      preferredLanguage,
      preferredLanguageOther,
      urgency,
      deadlineDate,
      appointmentPreference,
      schedulingNote,
    },
  };
}

/**
 * Client-side validation matching POST /api/attorney-referrals.
 */
export function validateAttorneyReferralInput(raw) {
  if (!isPlainObject(raw)) {
    return {
      valid: false,
      fieldErrors: {
        _form: "Invalid request payload. Please submit a JSON object.",
      },
      fieldErrorCodes: {
        _form: "invalid_payload",
      },
    };
  }

  const fieldErrors = {};
  const fieldErrorCodes = {};

  const attorneyName = sanitizeString(raw.attorneyName);
  if (
    attorneyName === null ||
    attorneyName.length < 2 ||
    attorneyName.length > 120
  ) {
    fieldErrors.attorneyName =
      "Please enter the referring attorney's name (between 2 and 120 characters).";
    fieldErrorCodes.attorneyName = "invalid_attorney_name";
  }

  const firmName = sanitizeString(raw.firmName);
  if (firmName === null) {
    fieldErrors.firmName = "Law firm name must be text.";
    fieldErrorCodes.firmName = "invalid_firm_name";
  } else if (firmName.length > 120) {
    fieldErrors.firmName = "Law firm name must be 120 characters or fewer.";
    fieldErrorCodes.firmName = "firm_name_too_long";
  }

  const rawEmail = sanitizeString(raw.attorneyEmail);
  const attorneyEmail = rawEmail ? rawEmail.toLowerCase() : "";
  if (!attorneyEmail || !isValidEmail(attorneyEmail)) {
    fieldErrors.attorneyEmail = "Please enter a valid attorney email address.";
    fieldErrorCodes.attorneyEmail = "invalid_attorney_email";
  }

  const attorneyPhone = sanitizeString(raw.attorneyPhone);
  if (attorneyPhone === null) {
    fieldErrors.attorneyPhone = "Attorney phone number must be text.";
    fieldErrorCodes.attorneyPhone = "invalid_attorney_phone";
  } else if (attorneyPhone && !isValidPhone(attorneyPhone)) {
    fieldErrors.attorneyPhone =
      "Please enter a valid phone number with at least 10 digits.";
    fieldErrorCodes.attorneyPhone = "invalid_attorney_phone_format";
  }

  const clientInitials = sanitizeString(raw.clientInitials);
  if (clientInitials === null || clientInitials.length < 1) {
    fieldErrors.clientInitials =
      "Please enter client initials or a brief file identifier (e.g., \"M.R.\" or \"Client #402\").";
    fieldErrorCodes.clientInitials = "client_initials_required";
  } else if (clientInitials.length > 12) {
    fieldErrors.clientInitials =
      "Client identifier must be 12 characters or fewer (use initials or a file code only to protect client confidentiality).";
    fieldErrorCodes.clientInitials = "client_initials_too_long";
  }

  const evaluationType = validateOptionalEnum(
    raw.evaluationType,
    "multiple-or-unsure",
    ATTORNEY_EVALUATION_TYPES,
    "evaluationType",
    "evaluation type",
    fieldErrors,
    fieldErrorCodes,
    "evaluation_type"
  );

  const clientLanguage = validateOptionalEnum(
    raw.clientLanguage,
    "en",
    PREFERRED_LANGUAGES,
    "clientLanguage",
    "client language",
    fieldErrors,
    fieldErrorCodes,
    "client_language"
  );

  const clientLanguageOther = validateOptionalLanguageOther(
    raw.clientLanguageOther,
    "clientLanguageOther",
    fieldErrors,
    fieldErrorCodes
  );

  const expeditedRequested = parseBooleanFlag(
    raw.expeditedRequested,
    "expeditedRequested",
    fieldErrors,
    fieldErrorCodes
  );

  const courtDeadline = validateOptionalDeadline(
    raw.courtDeadline,
    "courtDeadline",
    fieldErrors,
    fieldErrorCodes
  );

  const preferredSetting = validateOptionalEnum(
    raw.preferredSetting,
    "either",
    APPOINTMENT_PREFERENCES,
    "preferredSetting",
    "preferred setting",
    fieldErrors,
    fieldErrorCodes,
    "preferred_setting"
  );

  const referralNote = sanitizeString(raw.referralNote);
  if (referralNote === null) {
    fieldErrors.referralNote = "Referral note must be plain text.";
    fieldErrorCodes.referralNote = "invalid_referral_note";
  } else if (referralNote.length > 200) {
    fieldErrors.referralNote =
      "Administrative referral note must be 200 characters or fewer. Please do not include sensitive clinical details online.";
    fieldErrorCodes.referralNote = "referral_note_too_long";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { valid: false, fieldErrors, fieldErrorCodes };
  }

  return {
    valid: true,
    data: {
      attorneyName,
      firmName,
      attorneyEmail,
      attorneyPhone,
      clientInitials,
      evaluationType,
      clientLanguage,
      clientLanguageOther,
      expeditedRequested,
      courtDeadline,
      preferredSetting,
      referralNote,
    },
  };
}

function generateLocalReferenceId(prefix) {
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${stamp}-${suffix}`;
}

function saveOfflineSubmission(record) {
  try {
    const existingRaw = window.localStorage.getItem(OFFLINE_STORAGE_KEY);
    const existing = existingRaw ? JSON.parse(existingRaw) : [];
    const list = Array.isArray(existing) ? existing : [];
    list.push(record);
    window.localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota or private-mode restrictions safely.
  }
}

export function buildConsultationMailtoHref(data, referenceId) {
  const subject = `Free Consultation Request (${referenceId}) - Carver Pathways Evaluations`;
  const lines = [
    "Hello Micki Carver,",
    "",
    "I would like to schedule a free 15-minute phone consultation:",
    `Reference ID: ${referenceId}`,
    `Name: ${data.fullName}`,
    `Contact: ${data.contact}`,
    `Evaluation Type: ${data.evaluationType}`,
    `Preferred Language: ${data.preferredLanguage}${
      data.preferredLanguageOther ? ` (${data.preferredLanguageOther})` : ""
    }`,
    `Timeline: ${data.urgency}`,
    data.deadlineDate ? `Deadline: ${data.deadlineDate}` : null,
    `Setting: ${data.appointmentPreference}`,
    "",
    "Note: Avoiding clinical details here to protect privacy.",
  ].filter(Boolean);

  return `mailto:${PRACTICE_EMAIL}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(lines.join("\n"))}`;
}

export function buildAttorneyMailtoHref(data, referenceId) {
  const subject = `Attorney Referral - Immigration Evaluation (${data.clientInitials} | ${referenceId})`;
  const lines = [
    "Hello Micki Carver,",
    "",
    "I am submitting an immigration psychological evaluation referral:",
    `Reference ID: ${referenceId}`,
    `Referring Attorney: ${data.attorneyName}`,
    data.firmName ? `Law Firm: ${data.firmName}` : null,
    `Attorney Email: ${data.attorneyEmail}`,
    data.attorneyPhone ? `Attorney Phone: ${data.attorneyPhone}` : null,
    `Client Identifier: ${data.clientInitials}`,
    `Evaluation Type: ${data.evaluationType}`,
    `Client Language: ${data.clientLanguage}${
      data.clientLanguageOther ? ` (${data.clientLanguageOther})` : ""
    }`,
    `Expedited Requested: ${data.expeditedRequested ? "Yes" : "No"}`,
    data.courtDeadline ? `Court / Filing Deadline: ${data.courtDeadline}` : null,
    `Preferred Setting: ${data.preferredSetting}`,
    "",
    "Privacy reminder: Avoiding sensitive clinical history in standard email.",
  ].filter(Boolean);

  return `mailto:${PRACTICE_EMAIL}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(lines.join("\n"))}`;
}

async function postWithOfflineFallback(endpoint, payload, onOfflineFallback) {
  if (window.location.protocol === "file:") {
    return onOfflineFallback();
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const parsed = isJson ? await response.json() : null;

    if (response.status === 400 && parsed && parsed.ok === false) {
      return {
        ok: false,
        status: 400,
        errorCode: parsed.errorCode || "validation_failed",
        error: parsed.error || "Please review the highlighted fields.",
        fieldErrors: parsed.fieldErrors || {},
        fieldErrorCodes: parsed.fieldErrorCodes || {},
      };
    }

    if (response.ok && parsed && parsed.ok) {
      return {
        ok: true,
        offline: false,
        data: parsed.data,
      };
    }

    // Static hosting (e.g., 404/405/501) -> fall back safely
    if (response.status === 404 || response.status === 405 || response.status === 501) {
      return onOfflineFallback();
    }

    return {
      ok: false,
      status: response.status,
      errorCode: (parsed && parsed.errorCode) || "request_error",
      error: (parsed && parsed.error) || "Unable to complete request right now.",
      fieldErrors: (parsed && parsed.fieldErrors) || {},
      fieldErrorCodes: (parsed && parsed.fieldErrorCodes) || {},
    };
  } catch {
    return onOfflineFallback();
  }
}

/**
 * Submits a client/family consultation request to POST /api/consultations.
 */
export async function submitConsultation(rawPayload) {
  const validation = validateConsultationInput(rawPayload);
  if (!validation.valid) {
    return {
      ok: false,
      status: 400,
      errorCode: "validation_failed",
      error: "Please review the highlighted fields and try again.",
      fieldErrors: validation.fieldErrors,
      fieldErrorCodes: validation.fieldErrorCodes,
    };
  }

  const cleanData = validation.data;
  const apiPayload = {
    fullName: cleanData.fullName,
    contact: cleanData.contact,
    evaluationType: cleanData.evaluationType,
    preferredLanguage: cleanData.preferredLanguage,
    preferredLanguageOther: cleanData.preferredLanguageOther,
    urgency: cleanData.urgency,
    deadlineDate: cleanData.deadlineDate,
    appointmentPreference: cleanData.appointmentPreference,
    schedulingNote: cleanData.schedulingNote,
  };

  return postWithOfflineFallback("/api/consultations", apiPayload, () => {
    const referenceId = generateLocalReferenceId("CPE-LOCAL");
    const submittedAt = new Date().toISOString();
    saveOfflineSubmission({
      referenceId,
      type: "consultation",
      submittedAt,
      payload: apiPayload,
    });
    return {
      ok: true,
      offline: true,
      data: {
        referenceId,
        type: "consultation",
        submittedAt,
        estimatedResponse: "Within 1 business day",
        mailtoBackupHref: buildConsultationMailtoHref(cleanData, referenceId),
        summary: cleanData,
      },
    };
  });
}

/**
 * Submits an immigration attorney referral to POST /api/attorney-referrals.
 */
export async function submitAttorneyReferral(rawPayload) {
  const validation = validateAttorneyReferralInput(rawPayload);
  if (!validation.valid) {
    return {
      ok: false,
      status: 400,
      errorCode: "validation_failed",
      error: "Please review the highlighted fields and try again.",
      fieldErrors: validation.fieldErrors,
      fieldErrorCodes: validation.fieldErrorCodes,
    };
  }

  const cleanData = validation.data;

  return postWithOfflineFallback("/api/attorney-referrals", cleanData, () => {
    const referenceId = generateLocalReferenceId("ATT-LOCAL");
    const submittedAt = new Date().toISOString();
    saveOfflineSubmission({
      referenceId,
      type: "attorney_referral",
      submittedAt,
      payload: cleanData,
    });
    return {
      ok: true,
      offline: true,
      data: {
        referenceId,
        type: "attorney_referral",
        submittedAt,
        estimatedResponse: "Same or next business day for legal referrals",
        mailtoBackupHref: buildAttorneyMailtoHref(cleanData, referenceId),
        summary: cleanData,
      },
    };
  });
}
