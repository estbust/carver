import {
  APPOINTMENT_METADATA,
  EVALUATION_METADATA,
  LANGUAGE_METADATA,
  URGENCY_METADATA,
  validateAttorneyReferralPayload,
  validateConsultationPayload,
} from "./validators.js";

const MAX_BODY_BYTES = 16 * 1024; // 16 KB
const PRACTICE_REFERRAL_EMAIL = "mickicarver@carverpathways.com";

export const SECURITY_HEADERS = Object.freeze({
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
});

class HttpError extends Error {
  constructor(statusCode, message, extra = {}) {
    super(message);
    this.statusCode = statusCode;
    this.extra = extra;
  }
}

export function applySecurityHeaders(res) {
  for (const [header, value] of Object.entries(SECURITY_HEADERS)) {
    res.setHeader(header, value);
  }
}

export function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  applySecurityHeaders(res);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const contentLengthHeader = req.headers["content-length"];
    if (contentLengthHeader !== undefined) {
      const declaredLength = Number(contentLengthHeader);
      if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
        req.resume();
        reject(
          new HttpError(413, "Request payload exceeds the 16 KB limit.", {
            closeConnection: true,
            errorCode: "payload_too_large",
          })
        );
        return;
      }
    }

    const chunks = [];
    let totalBytes = 0;
    let settled = false;

    req.on("data", (chunk) => {
      if (settled) {
        return;
      }
      const bufferChunk = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += bufferChunk.length;
      if (totalBytes > maxBytes) {
        settled = true;
        req.pause();
        reject(
          new HttpError(413, "Request payload exceeds the 16 KB limit.", {
            closeConnection: true,
            errorCode: "payload_too_large",
          })
        );
        return;
      }
      chunks.push(bufferChunk);
    });

    req.on("end", () => {
      if (settled) {
        return;
      }
      settled = true;
      const rawText = Buffer.concat(chunks).toString("utf8").trim();
      if (!rawText) {
        reject(
          new HttpError(400, "Invalid JSON payload.", {
            errorCode: "invalid_json",
          })
        );
        return;
      }
      try {
        resolve(JSON.parse(rawText));
      } catch {
        reject(
          new HttpError(400, "Invalid JSON payload.", {
            errorCode: "invalid_json",
          })
        );
      }
    });

    req.on("error", () => {
      if (settled) {
        return;
      }
      settled = true;
      reject(
        new HttpError(400, "Unable to read request body.", {
          errorCode: "request_body_unreadable",
        })
      );
    });
  });
}

function formatLanguageLabel(languageCode, otherDescription) {
  if (languageCode === "other" && otherDescription) {
    return `Other (${otherDescription})`;
  }
  return LANGUAGE_METADATA[languageCode]?.label || languageCode;
}

function buildMailtoHref(subject, lines) {
  return `mailto:${PRACTICE_REFERRAL_EMAIL}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(lines.join("\n"))}`;
}

function buildConsultationMailtoHref(record) {
  const evaluationLabel =
    EVALUATION_METADATA[record.evaluationType]?.label || record.evaluationType;
  const languageLabel = formatLanguageLabel(
    record.preferredLanguage,
    record.preferredLanguageOther
  );
  const urgencyLabel = URGENCY_METADATA[record.urgency] || record.urgency;
  const settingLabel =
    APPOINTMENT_METADATA[record.appointmentPreference] ||
    record.appointmentPreference;

  const subject = `Free Consultation Request (${record.referenceId}) - Carver Pathways Evaluations`;

  const lines = [
    "Hello Micki Carver,",
    "",
    "I am following up on my online free consultation request:",
    "",
    `Reference ID: ${record.referenceId}`,
    `Name: ${record.fullName}`,
    `Contact: ${record.contact}`,
    `Evaluation Type: ${evaluationLabel}`,
    `Preferred Language: ${languageLabel}`,
    `Urgency: ${urgencyLabel}`,
    `Preferred Setting: ${settingLabel}`,
  ];

  if (record.deadlineDate) {
    lines.push(`Target Deadline: ${record.deadlineDate}`);
  }

  lines.push(
    "",
    "Privacy reminder: Please do not send detailed clinical history in standard email; we will discuss your case privately during your free phone consultation."
  );

  return buildMailtoHref(subject, lines);
}

function buildAttorneyMailtoHref(record) {
  const evaluationLabel =
    EVALUATION_METADATA[record.evaluationType]?.label || record.evaluationType;
  const languageLabel = formatLanguageLabel(
    record.clientLanguage,
    record.clientLanguageOther
  );
  const settingLabel =
    APPOINTMENT_METADATA[record.preferredSetting] || record.preferredSetting;

  const subject = `Attorney Referral - Immigration Evaluation (${record.clientInitials} | ${record.referenceId})`;

  const lines = [
    "Hello Micki Carver,",
    "",
    "I am following up on an immigration psychological evaluation referral submitted online:",
    "",
    `Reference ID: ${record.referenceId}`,
    `Referring Attorney: ${record.attorneyName}`,
  ];

  if (record.firmName) {
    lines.push(`Law Firm: ${record.firmName}`);
  }
  lines.push(`Attorney Email: ${record.attorneyEmail}`);
  if (record.attorneyPhone) {
    lines.push(`Attorney Phone: ${record.attorneyPhone}`);
  }

  lines.push(
    `Client Identifier: ${record.clientInitials}`,
    `Evaluation Type: ${evaluationLabel}`,
    `Client Language: ${languageLabel}`,
    `Expedited Turnaround Requested: ${record.expeditedRequested ? "Yes" : "No"}`
  );

  if (record.courtDeadline) {
    lines.push(`Court / Filing Deadline: ${record.courtDeadline}`);
  }

  lines.push(
    `Preferred Setting: ${settingLabel}`,
    "",
    "Privacy reminder: Please avoid including sensitive clinical history in standard email; we will coordinate confidentially upon reply."
  );

  return buildMailtoHref(subject, lines);
}

/**
 * Creates the API request handler for /api/* routes.
 */
export function createApiRouter({ storage }) {
  return async function handleApiRequest(req, res, pathname) {
    if (!pathname.startsWith("/api/") && pathname !== "/api") {
      return false;
    }

    const method = (req.method || "GET").toUpperCase();

    try {
      if (pathname === "/api/health") {
        if (method !== "GET") {
          sendJson(
            res,
            405,
            {
              ok: false,
              errorCode: "method_not_allowed",
              error: "Method not allowed. Use GET.",
            },
            { Allow: "GET" }
          );
          return true;
        }

        sendJson(res, 200, {
          ok: true,
          service: "carver-pathways-evaluations",
          status: "healthy",
          timestamp: new Date().toISOString(),
        });
        return true;
      }

      if (pathname === "/api/consultations") {
        if (method !== "POST") {
          sendJson(
            res,
            405,
            {
              ok: false,
              errorCode: "method_not_allowed",
              error: "Method not allowed. Use POST.",
            },
            { Allow: "POST" }
          );
          return true;
        }

        const rawBody = await readJsonBody(req);
        const validation = validateConsultationPayload(rawBody);
        if (!validation.valid) {
          sendJson(res, 400, {
            ok: false,
            errorCode: "validation_failed",
            error: "Please review the highlighted fields and try again.",
            fieldErrors: validation.fieldErrors,
            fieldErrorCodes: validation.fieldErrorCodes,
          });
          return true;
        }

        const record = await storage.saveConsultation(validation.data);
        const mailtoBackupHref = buildConsultationMailtoHref(record);

        sendJson(res, 201, {
          ok: true,
          data: {
            referenceId: record.referenceId,
            type: "consultation",
            submittedAt: record.submittedAt,
            estimatedResponse: "Within 1 business day",
            mailtoBackupHref,
            summary: {
              fullName: record.fullName,
              contactType: record.contactType,
              evaluationType: record.evaluationType,
              evaluationLabel:
                EVALUATION_METADATA[record.evaluationType]?.label ||
                record.evaluationType,
              preferredLanguage: record.preferredLanguage,
              urgency: record.urgency,
              appointmentPreference: record.appointmentPreference,
            },
          },
        });
        return true;
      }

      if (pathname === "/api/attorney-referrals") {
        if (method !== "POST") {
          sendJson(
            res,
            405,
            {
              ok: false,
              errorCode: "method_not_allowed",
              error: "Method not allowed. Use POST.",
            },
            { Allow: "POST" }
          );
          return true;
        }

        const rawBody = await readJsonBody(req);
        const validation = validateAttorneyReferralPayload(rawBody);
        if (!validation.valid) {
          sendJson(res, 400, {
            ok: false,
            errorCode: "validation_failed",
            error: "Please review the highlighted fields and try again.",
            fieldErrors: validation.fieldErrors,
            fieldErrorCodes: validation.fieldErrorCodes,
          });
          return true;
        }

        const record = await storage.saveAttorneyReferral(validation.data);
        const mailtoBackupHref = buildAttorneyMailtoHref(record);

        sendJson(res, 201, {
          ok: true,
          data: {
            referenceId: record.referenceId,
            type: "attorney_referral",
            submittedAt: record.submittedAt,
            estimatedResponse:
              "Same or next business day for legal referrals",
            mailtoBackupHref,
            summary: {
              attorneyName: record.attorneyName,
              firmName: record.firmName,
              clientInitials: record.clientInitials,
              evaluationType: record.evaluationType,
              evaluationLabel:
                EVALUATION_METADATA[record.evaluationType]?.label ||
                record.evaluationType,
              clientLanguage: record.clientLanguage,
              clientLanguageOther: record.clientLanguageOther,
              expeditedRequested: record.expeditedRequested,
              courtDeadline: record.courtDeadline,
              preferredSetting: record.preferredSetting,
            },
          },
        });
        return true;
      }

      sendJson(res, 404, {
        ok: false,
        errorCode: "not_found",
        error: "API endpoint not found.",
      });
      return true;
    } catch (error) {
      if (error instanceof HttpError) {
        const extraHeaders = error.extra.closeConnection
          ? { Connection: "close" }
          : {};
        sendJson(
          res,
          error.statusCode,
          {
            ok: false,
            errorCode: error.extra.errorCode || "request_error",
            error: error.message,
          },
          extraHeaders
        );
        return true;
      }

      sendJson(res, 500, {
        ok: false,
        errorCode: "internal_error",
        error: "An unexpected server error occurred.",
      });
      return true;
    }
  };
}
