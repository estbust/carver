import assert from "node:assert/strict";
import fs from "node:fs/promises";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";

import {
  APPOINTMENT_PREFERENCES,
  ATTORNEY_EVALUATION_TYPES,
  EVALUATION_TYPES,
  PREFERRED_LANGUAGES,
  URGENCY_LEVELS,
  isValidEmail as backendIsValidEmail,
  isValidPhone as backendIsValidPhone,
  sanitizeString as backendSanitize,
  validateAttorneyReferralPayload,
  validateConsultationPayload,
} from "../backend/validators.js";
import {
  isValidEmail as clientIsValidEmail,
  isValidPhone as clientIsValidPhone,
  sanitizeString as clientSanitize,
  validateAttorneyReferralInput,
  validateConsultationInput,
} from "../scripts/api-client.js";
import { I18N_DICTIONARIES } from "../scripts/i18n.js";
import { createAppServer } from "../server.js";

function requestRaw({ port, method = "GET", path: reqPath, headers = {}, body }) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: "127.0.0.1",
        port,
        method,
        path: reqPath,
        headers,
      },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          const buffer = Buffer.concat(chunks);
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            bodyBuffer: buffer,
            text: buffer.toString("utf8"),
          });
        });
      }
    );
    req.on("error", reject);
    if (body !== undefined) {
      req.write(body);
    }
    req.end();
  });
}

async function postJson(port, reqPath, payload) {
  const serialized = JSON.stringify(payload);
  const res = await requestRaw({
    port,
    method: "POST",
    path: reqPath,
    headers: {
      "Content-Type": "application/json",
      "Content-Length": Buffer.byteLength(serialized),
    },
    body: serialized,
  });
  return {
    ...res,
    json: res.text ? JSON.parse(res.text) : null,
  };
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function blendRgba(fgRgb, alpha, bgRgb) {
  return fgRgb.map((c, i) => alpha * c + (1 - alpha) * bgRgb[i]);
}

function relativeLuminance([r, g, b]) {
  const [rs, gs, bs] = [r, g, b].map((channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrastRatio(fg, bg) {
  const l1 = relativeLuminance(typeof fg === "string" ? hexToRgb(fg) : fg);
  const l2 = relativeLuminance(typeof bg === "string" ? hexToRgb(bg) : bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe("Carver Pathways Evaluations — QA Audit Suite", () => {
  let tempDir;
  let dataFile;
  let server;
  let port;
  let html;
  let tokensCss;
  let mainCss;
  let mainJs;
  let i18nSrc;
  let validatorsSrc;
  let routerSrc;
  let apiClientSrc;

  before(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "carver-qa-audit-"));
    dataFile = path.join(tempDir, "submissions.json");
    server = createAppServer({ dataFile });

    await new Promise((resolve) => {
      server.listen(0, "127.0.0.1", () => {
        port = server.address().port;
        resolve();
      });
    });

    const rootDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
    html = await fs.readFile(path.join(rootDir, "index.html"), "utf8");
    tokensCss = await fs.readFile(path.join(rootDir, "styles", "tokens.css"), "utf8");
    mainCss = await fs.readFile(path.join(rootDir, "styles", "main.css"), "utf8");
    mainJs = await fs.readFile(path.join(rootDir, "scripts", "main.js"), "utf8");
    i18nSrc = await fs.readFile(path.join(rootDir, "scripts", "i18n.js"), "utf8");
    validatorsSrc = await fs.readFile(path.join(rootDir, "backend", "validators.js"), "utf8");
    routerSrc = await fs.readFile(path.join(rootDir, "backend", "router.js"), "utf8");
    apiClientSrc = await fs.readFile(path.join(rootDir, "scripts", "api-client.js"), "utf8");
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  describe("1. Live HTTP Static Serving & Asset Delivery", () => {
    it("serves /, /index.html, stylesheets, and JS modules with HTTP 200 and security headers", async () => {
      const staticRoutes = [
        ["/", "text/html; charset=utf-8", "no-cache"],
        ["/index.html", "text/html; charset=utf-8", "no-cache"],
        ["/styles/tokens.css", "text/css; charset=utf-8", "public, max-age=3600"],
        ["/styles/main.css", "text/css; charset=utf-8", "public, max-age=3600"],
        ["/scripts/i18n.js", "application/javascript; charset=utf-8", "public, max-age=3600"],
        ["/scripts/api-client.js", "application/javascript; charset=utf-8", "public, max-age=3600"],
        ["/scripts/main.js", "application/javascript; charset=utf-8", "public, max-age=3600"],
      ];

      for (const [reqPath, expectedMime, expectedCache] of staticRoutes) {
        const res = await requestRaw({ port, method: "GET", path: reqPath });
        assert.equal(res.statusCode, 200, `Expected 200 for ${reqPath}`);
        assert.equal(res.headers["content-type"], expectedMime);
        assert.equal(res.headers["cache-control"], expectedCache);
        assert.equal(res.headers["x-content-type-options"], "nosniff");
        assert.equal(res.headers["x-frame-options"], "SAMEORIGIN");
        assert.equal(res.headers["referrer-policy"], "strict-origin-when-cross-origin");
        assert.ok(res.bodyBuffer.length > 0);
      }

      for (const [reqPath, expectedMime, expectedCache] of [
        ["/styles/tokens.css?v=20261201d", "text/css; charset=utf-8", "public, max-age=3600"],
        ["/styles/main.css?v=20261201d", "text/css; charset=utf-8", "public, max-age=3600"],
        ["/scripts/main.js?v=20261201d", "application/javascript; charset=utf-8", "public, max-age=3600"],
        ["/scripts/i18n.js?v=20261201d", "application/javascript; charset=utf-8", "public, max-age=3600"],
        ["/scripts/api-client.js?v=20261201d", "application/javascript; charset=utf-8", "public, max-age=3600"],
      ]) {
        const res = await requestRaw({ port, method: "GET", path: reqPath });
        assert.equal(res.statusCode, 200, `Expected 200 for ${reqPath}`);
        assert.equal(res.headers["content-type"], expectedMime);
        assert.equal(res.headers["cache-control"], expectedCache);
        assert.ok(res.bodyBuffer.length > 0);
      }
      assert.ok(html.includes("styles/tokens.css?v=20261201d"));
      assert.ok(html.includes("styles/main.css?v=20261201d"));
      assert.ok(html.includes("scripts/main.js?v=20261201d"));
      assert.ok(mainJs.includes("./api-client.js?v=20261201d"));
      assert.ok(mainJs.includes("./i18n.js?v=20261201d"));
      assert.ok(
        html.includes(
          '<link rel="icon" type="image/webp" sizes="523x509" href="images/carver-logo.webp?v=20261201d" />'
        )
      );
      assert.ok(
        html.includes(
          '<link rel="shortcut icon" type="image/webp" href="images/carver-logo.webp?v=20261201d" />'
        )
      );
      assert.ok(
        html.includes('<link rel="apple-touch-icon" href="images/carver-logo.webp?v=20261201d" />')
      );

      const headRes = await requestRaw({ port, method: "HEAD", path: "/index.html" });
      assert.equal(headRes.statusCode, 200);
      assert.equal(headRes.bodyBuffer.length, 0);
      assert.ok(Number(headRes.headers["content-length"]) > 0);
    });

    it("serves all 4 real WebP assets and founder JPEG portrait (micki-picture2.jpeg) with HTTP 200, valid headers, and magic bytes", async () => {
      const assets = [
        "/images/carver-logo.webp",
        "/images/micki-picture.webp",
        "/images/leyla-picture.webp",
        "/images/nikeya-picture.webp",
      ];

      for (const assetPath of assets) {
        const res = await requestRaw({ port, method: "GET", path: assetPath });
        assert.equal(res.statusCode, 200, `Expected 200 for ${assetPath}`);
        assert.equal(res.headers["content-type"], "image/webp");
        assert.equal(res.bodyBuffer.subarray(0, 4).toString("ascii"), "RIFF");
        assert.equal(res.bodyBuffer.subarray(8, 12).toString("ascii"), "WEBP");
      }

      const heroJpeg = await requestRaw({
        port,
        method: "GET",
        path: "/images/micki-picture2.jpeg",
      });
      assert.equal(heroJpeg.statusCode, 200, "Expected 200 for /images/micki-picture2.jpeg");
      assert.equal(heroJpeg.headers["content-type"], "image/jpeg");
      assert.equal(heroJpeg.headers["cache-control"], "public, max-age=3600");
      assert.equal(heroJpeg.headers["x-content-type-options"], "nosniff");
      assert.equal(heroJpeg.headers["x-frame-options"], "SAMEORIGIN");
      assert.equal(heroJpeg.headers["referrer-policy"], "strict-origin-when-cross-origin");
      assert.ok(heroJpeg.bodyBuffer.length > 3, "Expected non-empty JPEG payload");
      assert.equal(heroJpeg.bodyBuffer[0], 0xff, "Expected JPEG SOI byte 0xFF");
      assert.equal(heroJpeg.bodyBuffer[1], 0xd8, "Expected JPEG SOI byte 0xD8");
      assert.equal(heroJpeg.bodyBuffer[2], 0xff, "Expected JPEG marker prefix 0xFF");
    });

    it("serves /favicon.ico and /images/carver-logo.webp?v=20261201d with HTTP 200, image/webp, RIFF/WEBP bytes, and security headers", async () => {
      const logoRes = await requestRaw({
        port,
        method: "GET",
        path: "/images/carver-logo.webp?v=20261201d",
      });
      assert.equal(logoRes.statusCode, 200);
      assert.equal(logoRes.headers["content-type"], "image/webp");
      assert.equal(logoRes.headers["cache-control"], "public, max-age=3600");
      assert.equal(logoRes.headers["x-content-type-options"], "nosniff");
      assert.equal(logoRes.headers["x-frame-options"], "SAMEORIGIN");
      assert.equal(logoRes.headers["referrer-policy"], "strict-origin-when-cross-origin");
      assert.equal(logoRes.bodyBuffer.subarray(0, 4).toString("ascii"), "RIFF");
      assert.equal(logoRes.bodyBuffer.subarray(8, 12).toString("ascii"), "WEBP");

      const faviconRes = await requestRaw({ port, method: "GET", path: "/favicon.ico" });
      assert.equal(faviconRes.statusCode, 200);
      assert.equal(faviconRes.headers["content-type"], "image/webp");
      assert.equal(faviconRes.headers["cache-control"], "public, max-age=3600");
      assert.equal(faviconRes.headers["x-content-type-options"], "nosniff");
      assert.equal(faviconRes.headers["x-frame-options"], "SAMEORIGIN");
      assert.equal(faviconRes.headers["referrer-policy"], "strict-origin-when-cross-origin");
      assert.equal(faviconRes.bodyBuffer.subarray(0, 4).toString("ascii"), "RIFF");
      assert.equal(faviconRes.bodyBuffer.subarray(8, 12).toString("ascii"), "WEBP");
      assert.deepEqual(faviconRes.bodyBuffer, logoRes.bodyBuffer);

      const faviconHead = await requestRaw({ port, method: "HEAD", path: "/favicon.ico" });
      assert.equal(faviconHead.statusCode, 200);
      assert.equal(faviconHead.headers["content-type"], "image/webp");
      assert.equal(faviconHead.bodyBuffer.length, 0);
      assert.equal(Number(faviconHead.headers["content-length"]), logoRes.bodyBuffer.length);

      const postFavicon = await requestRaw({ port, method: "POST", path: "/favicon.ico" });
      assert.equal(postFavicon.statusCode, 405);
      assert.equal(postFavicon.headers.allow, "GET, HEAD");
    });

    it("enforces 403/404/405 static guardrails", async () => {
      for (const blocked of [
        "/references/e08d3e76cef304cdc71026975503dbe1.webp",
        "/backend/validators.js",
        "/.env",
        "/.git/HEAD",
      ]) {
        const res = await requestRaw({ port, method: "GET", path: blocked });
        assert.equal(res.statusCode, 403, `Expected 403 for ${blocked}`);
      }

      const missing = await requestRaw({ port, method: "GET", path: "/images/does-not-exist.webp" });
      assert.equal(missing.statusCode, 404);

      const postStatic = await requestRaw({ port, method: "POST", path: "/index.html" });
      assert.equal(postStatic.statusCode, 405);
      assert.equal(postStatic.headers.allow, "GET, HEAD");
    });
  });

  describe("2. API E2E Consultations, Attorney Referrals & Boundary Validation", () => {
    it("accepts all supported evaluation types, languages, urgencies, and settings on /api/consultations", async () => {
      for (const evaluationType of EVALUATION_TYPES) {
        const res = await postJson(port, "/api/consultations", {
          fullName: "Maria Elena Santos",
          contact: "maria.santos@example.org",
          evaluationType,
          preferredLanguage: "other",
          preferredLanguageOther: "Portuguese",
          urgency: "expedited",
          deadlineDate: "2028-02-29",
          appointmentPreference: "virtual",
          schedulingNote: "Prefers afternoon calls.",
        });
        assert.equal(res.statusCode, 201, `Failed for evaluationType=${evaluationType}`);
        assert.equal(res.json.data.summary.evaluationType, evaluationType);
        assert.equal(res.json.data.estimatedResponse, "Within 1 business day");
        assert.ok(res.json.data.mailtoBackupHref.startsWith("mailto:mickicarver@carverpathways.com?"));
        const decodedMailto = decodeURIComponent(res.json.data.mailtoBackupHref);
        assert.ok(decodedMailto.includes(res.json.data.referenceId));
        assert.ok(!decodedMailto.includes("Prefers afternoon calls."));
      }
    });

    it("enforces consultation boundaries (60-char other language, 40-char deadline, 240-char note, calendar dates)", async () => {
      const okBoundary = await postJson(port, "/api/consultations", {
        fullName: "Jo",
        contact: "+1 (475) 277-2906",
        preferredLanguage: "other",
        preferredLanguageOther: "L".repeat(60),
        deadlineDate: "D".repeat(40),
        schedulingNote: "N".repeat(240),
      });
      assert.equal(okBoundary.statusCode, 201);

      const failBoundary = await postJson(port, "/api/consultations", {
        fullName: "J",
        contact: "123456789",
        preferredLanguage: "other",
        preferredLanguageOther: "L".repeat(61),
        deadlineDate: "2026-02-29",
        schedulingNote: "N".repeat(241),
      });
      assert.equal(failBoundary.statusCode, 400);
      assert.ok(failBoundary.json.fieldErrors.fullName);
      assert.ok(failBoundary.json.fieldErrors.contact);
      assert.ok(failBoundary.json.fieldErrors.preferredLanguageOther);
      assert.ok(failBoundary.json.fieldErrors.deadlineDate);
      assert.ok(failBoundary.json.fieldErrors.schedulingNote);

      const longDeadline = await postJson(port, "/api/consultations", {
        fullName: "Valid Name",
        contact: "valid@example.com",
        deadlineDate: "X".repeat(41),
      });
      assert.equal(longDeadline.statusCode, 400);
      assert.ok(longDeadline.json.fieldErrors.deadlineDate);
    });

    it("enforces attorney referral boundaries (1-12 char clientInitials, 200-char referralNote, email/phone, mailtoBackupHref)", async () => {
      const okBoundary = await postJson(port, "/api/attorney-referrals", {
        attorneyName: "A. Morales",
        firmName: "Fairfield Immigration Advocates",
        attorneyEmail: "amorales@firm.example",
        attorneyPhone: "+1 203 555 0144",
        clientInitials: "Client #402A", // exactly 12 chars
        evaluationType: "multiple-or-unsure",
        clientLanguage: "ht",
        expeditedRequested: true,
        courtDeadline: "2027-06-15",
        preferredSetting: "in-person",
        referralNote: "R".repeat(200),
      });
      assert.equal(okBoundary.statusCode, 201);
      assert.equal(okBoundary.json.data.estimatedResponse, "Same or next business day for legal referrals");
      assert.ok(okBoundary.json.data.mailtoBackupHref.startsWith("mailto:mickicarver@carverpathways.com?"));

      const failBoundary = await postJson(port, "/api/attorney-referrals", {
        attorneyName: "A. Morales",
        attorneyEmail: "bad..email@example.com",
        attorneyPhone: "1234567890123456", // 16 digits
        clientInitials: "1234567890123", // 13 chars
        courtDeadline: "2026-04-31",
        referralNote: "R".repeat(201),
      });
      assert.equal(failBoundary.statusCode, 400);
      assert.ok(failBoundary.json.fieldErrors.attorneyEmail);
      assert.ok(failBoundary.json.fieldErrors.attorneyPhone);
      assert.ok(failBoundary.json.fieldErrors.clientInitials);
      assert.ok(failBoundary.json.fieldErrors.courtDeadline);
      assert.ok(failBoundary.json.fieldErrors.referralNote);

      const otherLangOk = await postJson(port, "/api/attorney-referrals", {
        attorneyName: "A. Morales",
        attorneyEmail: "amorales@firm.example",
        clientInitials: "J.K.",
        clientLanguage: "other",
        clientLanguageOther: "Portuguese",
        expeditedRequested: "false",
      });
      assert.equal(otherLangOk.statusCode, 201);
      assert.equal(otherLangOk.json.data.summary.clientLanguage, "other");
      assert.equal(otherLangOk.json.data.summary.clientLanguageOther, "Portuguese");
      assert.equal(otherLangOk.json.data.summary.expeditedRequested, false);
      assert.ok(
        decodeURIComponent(otherLangOk.json.data.mailtoBackupHref).includes("Client Language: Other (Portuguese)")
      );

      const otherLangAndFlagFail = await postJson(port, "/api/attorney-referrals", {
        attorneyName: "A. Morales",
        attorneyEmail: "amorales@firm.example",
        clientInitials: "J.K.",
        clientLanguage: "other",
        clientLanguageOther: "L".repeat(61),
        expeditedRequested: "invalid",
      });
      assert.equal(otherLangAndFlagFail.statusCode, 400);
      assert.equal(otherLangAndFlagFail.json.fieldErrorCodes.clientLanguageOther, "language_other_too_long");
      assert.equal(otherLangAndFlagFail.json.fieldErrorCodes.expeditedRequested, "invalid_expedited_flag");
    });

    it("sanitizes control characters and stores injection-like strings safely as JSON data", async () => {
      const res = await postJson(port, "/api/consultations", {
        fullName: "Elena\u0000  <script>alert(1)</script>",
        contact: "elena@example.com",
        schedulingNote: "Line1\nLine2\t<b>note</b>",
      });
      assert.equal(res.statusCode, 201);
      assert.equal(res.json.data.summary.fullName, "Elena <script>alert(1)</script>");

      const persisted = JSON.parse(await fs.readFile(dataFile, "utf8"));
      const saved = persisted.consultations.find((c) => c.referenceId === res.json.data.referenceId);
      assert.equal(saved.schedulingNote, "Line1 Line2 <b>note</b>");
    });
  });

  describe("3. Client / Server Validation Parity", () => {
    it("matches email, phone, and string sanitization behavior between client and backend", () => {
      const emails = [
        ["user@example.com", true],
        ["user.name+tag@sub.domain.org", true],
        ["bad..dot@example.com", false],
        ["bad@domain.c", false],
        ["no-at-symbol.com", false],
      ];
      for (const [email, expected] of emails) {
        assert.equal(clientIsValidEmail(email), expected);
        assert.equal(backendIsValidEmail(email), expected);
      }

      const phones = [
        ["(475) 277-2906", true],
        ["+1 475 277 2906", true],
        ["123456789", false],
        ["1234567890123456", false],
        ["475-277-ABCD", false],
      ];
      for (const [phone, expected] of phones) {
        assert.equal(clientIsValidPhone(phone), expected);
        assert.equal(backendIsValidPhone(phone), expected);
      }

      assert.equal(
        clientSanitize("  Jean\u0007   Pierre\t\n "),
        backendSanitize("  Jean\u0007   Pierre\t\n ")
      );
    });

    it("matches consultation and attorney referral boundary acceptance/rejection across valid UI form inputs", () => {
      const validConsult = {
        fullName: "Camille Laurent",
        contact: "camille@example.com",
        evaluationType: "vawa",
        preferredLanguage: "fr",
        preferredLanguageOther: "",
        urgency: "standard",
        deadlineDate: "2026-11-30",
        appointmentPreference: "either",
        schedulingNote: "Morning availability.",
      };
      assert.equal(validateConsultationInput(validConsult).valid, true);
      assert.equal(validateConsultationPayload(validConsult).valid, true);

      const invalidDateConsult = { ...validConsult, deadlineDate: "2026-02-30" };
      assert.equal(validateConsultationInput(invalidDateConsult).valid, false);
      assert.equal(validateConsultationPayload(invalidDateConsult).valid, false);

      const overNoteConsult = { ...validConsult, schedulingNote: "x".repeat(241) };
      assert.equal(validateConsultationInput(overNoteConsult).valid, false);
      assert.equal(validateConsultationPayload(overNoteConsult).valid, false);

      for (const evalType of ATTORNEY_EVALUATION_TYPES) {
        for (const lang of PREFERRED_LANGUAGES) {
          for (const setting of APPOINTMENT_PREFERENCES) {
            const payload = {
              attorneyName: "Sophia Alvarez",
              firmName: "Alvarez Law",
              attorneyEmail: "salvarez@law.example",
              attorneyPhone: "(203) 555-0100",
              clientInitials: "S.A.",
              evaluationType: evalType,
              clientLanguage: lang,
              expeditedRequested: true,
              courtDeadline: "2027-01-15",
              preferredSetting: setting,
              referralNote: "Please confirm receipt.",
            };
            assert.equal(validateAttorneyReferralInput(payload).valid, true);
            assert.equal(validateAttorneyReferralPayload(payload).valid, true);
          }
        }
      }

      for (const urgency of URGENCY_LEVELS) {
        const res = validateConsultationInput({ ...validConsult, urgency });
        assert.equal(res.valid, true);
        assert.equal(res.data.urgency, urgency);
      }
    });

    it("enforces exact client-vs-backend parity on unsupported enums, expeditedRequested coercion/rejection, non-strings, and HIPAA notes", () => {
      // Unsupported enums — consultation
      const badConsultEnums = {
        fullName: "Camille Laurent",
        contact: "camille@example.com",
        evaluationType: "unknown-visa",
        preferredLanguage: "de",
        urgency: "rush-now",
        appointmentPreference: "carrier-pigeon",
      };
      const cBadEnumClient = validateConsultationInput(badConsultEnums);
      const cBadEnumServer = validateConsultationPayload(badConsultEnums);
      assert.equal(cBadEnumClient.valid, false);
      assert.equal(cBadEnumServer.valid, false);
      assert.deepEqual(cBadEnumClient.fieldErrorCodes, cBadEnumServer.fieldErrorCodes);
      assert.deepEqual(cBadEnumClient.fieldErrorCodes, {
        evaluationType: "unsupported_evaluation_type",
        preferredLanguage: "unsupported_preferred_language",
        urgency: "unsupported_urgency",
        appointmentPreference: "unsupported_appointment_preference",
      });

      // Unsupported enums — attorney referral
      const badAttEnums = {
        attorneyName: "Sophia Alvarez",
        attorneyEmail: "salvarez@law.example",
        clientInitials: "S.A.",
        evaluationType: "unknown-visa",
        clientLanguage: "pt",
        preferredSetting: "home-visit",
      };
      const aBadEnumClient = validateAttorneyReferralInput(badAttEnums);
      const aBadEnumServer = validateAttorneyReferralPayload(badAttEnums);
      assert.equal(aBadEnumClient.valid, false);
      assert.equal(aBadEnumServer.valid, false);
      assert.deepEqual(aBadEnumClient.fieldErrorCodes, aBadEnumServer.fieldErrorCodes);
      assert.deepEqual(aBadEnumClient.fieldErrorCodes, {
        evaluationType: "unsupported_evaluation_type",
        clientLanguage: "unsupported_client_language",
        preferredSetting: "unsupported_preferred_setting",
      });

      // expeditedRequested coercion & rejection
      for (const [rawFlag, expectedBool] of [
        ["false", false],
        ["0", false],
        ["no", false],
        ["true", true],
        ["1", true],
        ["yes", true],
      ]) {
        const flagPayload = {
          attorneyName: "Sophia Alvarez",
          attorneyEmail: "salvarez@law.example",
          clientInitials: "S.A.",
          expeditedRequested: rawFlag,
        };
        const cFlag = validateAttorneyReferralInput(flagPayload);
        const sFlag = validateAttorneyReferralPayload(flagPayload);
        assert.equal(cFlag.valid, true);
        assert.equal(sFlag.valid, true);
        assert.equal(cFlag.data.expeditedRequested, expectedBool);
        assert.equal(sFlag.data.expeditedRequested, expectedBool);
      }

      for (const badFlag of ["invalid", 123, {}]) {
        const badFlagPayload = {
          attorneyName: "Sophia Alvarez",
          attorneyEmail: "salvarez@law.example",
          clientInitials: "S.A.",
          expeditedRequested: badFlag,
        };
        const cBadFlag = validateAttorneyReferralInput(badFlagPayload);
        const sBadFlag = validateAttorneyReferralPayload(badFlagPayload);
        assert.equal(cBadFlag.valid, false);
        assert.equal(sBadFlag.valid, false);
        assert.deepEqual(cBadFlag.fieldErrorCodes, sBadFlag.fieldErrorCodes);
        assert.equal(cBadFlag.fieldErrorCodes.expeditedRequested, "invalid_expedited_flag");
      }

      // Non-plain-object payloads
      for (const badRoot of [null, [], "raw-string", 42]) {
        assert.deepEqual(validateConsultationInput(badRoot).fieldErrorCodes, { _form: "invalid_payload" });
        assert.deepEqual(validateConsultationPayload(badRoot).fieldErrorCodes, { _form: "invalid_payload" });
        assert.deepEqual(validateAttorneyReferralInput(badRoot).fieldErrorCodes, { _form: "invalid_payload" });
        assert.deepEqual(validateAttorneyReferralPayload(badRoot).fieldErrorCodes, { _form: "invalid_payload" });
      }

      // Non-string values on consultation fields
      const nonStrConsult = {
        fullName: 12345,
        contact: ["test@example.com"],
        evaluationType: ["asylum"],
        preferredLanguage: 99,
        preferredLanguageOther: { text: "Portuguese" },
        urgency: true,
        deadlineDate: 20270101,
        appointmentPreference: 1,
        schedulingNote: ["hello"],
      };
      const cNonStr = validateConsultationInput(nonStrConsult);
      const sNonStr = validateConsultationPayload(nonStrConsult);
      assert.equal(cNonStr.valid, false);
      assert.equal(sNonStr.valid, false);
      assert.deepEqual(cNonStr.fieldErrorCodes, sNonStr.fieldErrorCodes);

      // Non-string values on attorney referral fields + clientLanguageOther boundary
      const nonStrAtt = {
        attorneyName: 123,
        firmName: ["Firm"],
        attorneyEmail: { email: "a@b.com" },
        attorneyPhone: 4752772906,
        clientInitials: 402,
        evaluationType: false,
        clientLanguage: ["ht"],
        clientLanguageOther: 999,
        expeditedRequested: "maybe",
        courtDeadline: 2027,
        preferredSetting: ["virtual"],
        referralNote: { note: "hi" },
      };
      const aNonStrClient = validateAttorneyReferralInput(nonStrAtt);
      const aNonStrServer = validateAttorneyReferralPayload(nonStrAtt);
      assert.equal(aNonStrClient.valid, false);
      assert.equal(aNonStrServer.valid, false);
      assert.deepEqual(aNonStrClient.fieldErrorCodes, aNonStrServer.fieldErrorCodes);

      // schedulingNote HIPAA warning parity
      const longNote = {
        fullName: "Camille Laurent",
        contact: "camille@example.com",
        schedulingNote: "x".repeat(241),
      };
      const cNote = validateConsultationInput(longNote);
      const sNote = validateConsultationPayload(longNote);
      assert.equal(cNote.fieldErrorCodes.schedulingNote, "scheduling_note_too_long");
      assert.equal(sNote.fieldErrorCodes.schedulingNote, "scheduling_note_too_long");
      assert.match(cNote.fieldErrors.schedulingNote, /clinical history/i);
      assert.equal(cNote.fieldErrors.schedulingNote, sNote.fieldErrors.schedulingNote);
    });
  });

  describe("4. Design System, HTML/ARIA Integrity, Assets & i18n Completeness", () => {
    it("defines all 16 Design Guide Part II hex tokens in styles/tokens.css", () => {
      const requiredHexes = [
        "#FAF7F2", "#F2ECE1", "#FFFFFF", "#182E29",
        "#1E3A34", "#142824", "#E5EFEA", "#9E513B",
        "#D9B89C", "#1C2422", "#4A5552", "#626E6A",
        "#F5F1E9", "#B8C4BF", "#E3DDD2", "#C7BEB0",
      ];
      for (const hex of requiredHexes) {
        assert.ok(tokensCss.includes(hex), `Missing token ${hex} in styles/tokens.css`);
      }
    });

    it("loads Newsreader and Plus Jakarta Sans with display=swap and enforces calm reading & motion rules", () => {
      assert.match(html, /fonts\.googleapis\.com\/css2\?family=Newsreader/);
      assert.match(html, /Plus\+Jakarta\+Sans/);
      assert.match(html, /display=swap/);
      assert.match(mainCss, /max-width:\s*65ch/);
      assert.match(mainCss, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
      assert.match(mainCss, /scroll-margin-top:\s*var\(--header-height\)/);
      assert.match(mainCss, /font-size:\s*16px/);
    });

    it("has all 11 sections, zero placeholders/e-commerce artifacts, zero duplicate IDs, and valid ARIA/label targets", () => {
      for (const id of [
        "top",
        "why-it-matters",
        "process",
        "evaluations",
        "for-attorneys",
        "our-team",
        "faq",
        "contact",
        "location",
      ]) {
        assert.ok(html.includes(`id="${id}"`), `Missing section #${id}`);
      }
      assert.ok(html.includes('class="trust-strip"'));
      assert.ok(html.includes('class="site-footer"'));

      const lower = html.toLowerCase();
      for (const forbidden of ["lorem", "ipsum", "tbd", "shopping cart", "search within", "jamest", "eddie lake"]) {
        assert.ok(!lower.includes(forbidden), `Forbidden placeholder/leak found: ${forbidden}`);
      }

      const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
      const idCounts = new Map();
      for (const id of ids) idCounts.set(id, (idCounts.get(id) || 0) + 1);
      const duplicates = [...idCounts.entries()].filter(([, count]) => count > 1);
      assert.deepEqual(duplicates, [], `Duplicate IDs detected: ${JSON.stringify(duplicates)}`);

      const idSet = new Set(ids);
      for (const ref of [...html.matchAll(/\s(?:for|aria-controls|aria-labelledby)="([^"]+)"/g)].map((m) => m[1])) {
        assert.ok(idSet.has(ref), `Dangling ID reference: ${ref}`);
      }

      const h1Count = [...html.matchAll(/<h1\b/gi)].length;
      assert.equal(h1Count, 1, "Page must contain exactly one <h1>");
    });

    it("resolves every HTML data-i18n, placeholder, and aria-label key across en, fr, ht, and es", () => {
      const attrs = [
        /\sdata-i18n="([^"]+)"/g,
        /\sdata-i18n-placeholder="([^"]+)"/g,
        /\sdata-i18n-aria-label="([^"]+)"/g,
      ];
      for (const regex of attrs) {
        const keys = [...new Set([...html.matchAll(regex)].map((m) => m[1]))];
        for (const lang of ["en", "fr", "ht", "es"]) {
          for (const key of keys) {
            const value = key
              .split(".")
              .reduce(
                (acc, part) =>
                  acc && Object.prototype.hasOwnProperty.call(acc, part) ? acc[part] : undefined,
                I18N_DICTIONARIES[lang]
              );
            assert.equal(typeof value, "string", `Missing i18n key ${key} for ${lang}`);
            assert.ok(value.trim().length > 0, `Empty i18n key ${key} for ${lang}`);
          }
        }
      }
    });

    it("defines localized strings in en, fr, ht, es for every server & client errorCode/fieldErrorCode and UI polish keys", () => {
      const codes = new Set(["request_error"]);
      for (const src of [validatorsSrc, routerSrc, apiClientSrc]) {
        for (const m of src.matchAll(/(?:errorCode:\s*"([^"]+)"|fieldErrorCodes(?:\.[a-zA-Z0-9_]+|\[[^\]]+\])\s*=\s*"([^"]+)"|_form:\s*"([^"]+)")/g)) {
          const code = m[1] || m[2] || m[3];
          if (code && !code.includes(" ")) codes.add(code);
        }
      }
      for (const suffix of [
        "evaluation_type",
        "preferred_language",
        "urgency",
        "appointment_preference",
        "client_language",
        "preferred_setting",
      ]) {
        codes.add(`invalid_${suffix}`);
        codes.add(`unsupported_${suffix}`);
      }

      assert.ok(codes.size >= 40, "Expected full set of error codes");
      for (const lang of ["en", "fr", "ht", "es"]) {
        const errorsDict = I18N_DICTIONARIES[lang]?.forms?.feedback?.errors;
        assert.ok(errorsDict, `Missing forms.feedback.errors for ${lang}`);
        for (const code of codes) {
          assert.equal(typeof errorsDict[code], "string", `Missing error i18n key ${code} for ${lang}`);
          assert.ok(errorsDict[code].trim().length > 0, `Empty error i18n key ${code} for ${lang}`);
        }
        assert.ok(I18N_DICTIONARIES[lang]?.forms?.feedback?.estimatedResponse?.consultation);
        assert.ok(I18N_DICTIONARIES[lang]?.forms?.feedback?.estimatedResponse?.attorney_referral);
        assert.ok(I18N_DICTIONARIES[lang]?.forms?.feedback?.mailtoFollowUp);
        assert.ok(I18N_DICTIONARIES[lang]?.footer?.links?.why);
      }
      assert.equal(I18N_DICTIONARIES.en.footer.links.why, "Why It Matters");
    });

    it("enforces Connecticut-only licensure compliance across index.html and all 4 i18n languages", () => {
      const forbiddenOutOfStateTerms = [
        "nationwide",
        "across the u.s.",
        "partout aux états-unis",
        "nan tout etazini",
        "en todo el país",
      ];

      const htmlLower = html.toLowerCase();
      const i18nLower = i18nSrc.toLowerCase();
      for (const term of forbiddenOutOfStateTerms) {
        assert.ok(!htmlLower.includes(term), `Out-of-state licensure term "${term}" found in index.html`);
        assert.ok(!i18nLower.includes(term), `Out-of-state licensure term "${term}" found in scripts/i18n.js`);
      }

      assert.match(html, /data-i18n="attorneys\.subtitle">[\s\S]*?Connecticut[\s\S]*?<\/p>/);
      assert.match(html, /data-i18n="faq\.items\.1\.a">[\s\S]*?Connecticut[\s\S]*?<\/p>/);

      for (const lang of ["en", "fr", "ht", "es"]) {
        const subtitle = I18N_DICTIONARIES[lang]?.attorneys?.subtitle || "";
        const faqAnswer = I18N_DICTIONARIES[lang]?.faq?.items?.[1]?.a || "";
        assert.ok(
          subtitle.includes("Connecticut"),
          `attorneys.subtitle must mention Connecticut for ${lang}`
        );
        assert.ok(
          faqAnswer.includes("Connecticut"),
          `faq.items[1].a must mention Connecticut for ${lang}`
        );
      }
    });

    it("enforces approximately 3-hour evaluation duration, 1-session or 2x1h30 session-split copy, and zero tilde characters across index.html and scripts/i18n.js", () => {
      assert.ok(!html.includes("~"), "Expected zero tilde (~) characters in index.html");
      assert.ok(!i18nSrc.includes("~"), "Expected zero tilde (~) characters in scripts/i18n.js");
      const htmlKeyPatterns = [
        [
          "process.s2Body",
          /<p[^>]*data-i18n="process\.s2Body">([\s\S]*?)<\/p>/,
          [/around 3 hours total/i, /one session/i, /2 sessions of 1 hour and 30 minutes each/i],
        ],
        [
          "attorneys.check2",
          /<span[^>]*data-i18n="attorneys\.check2">([\s\S]*?)<\/span>/,
          [/approximately 3-hour/i, /one session/i, /2 sessions of 1 hour and 30 minutes each/i],
        ],
        [
          "faq.items.0.a",
          /<p[^>]*data-i18n="faq\.items\.0\.a">([\s\S]*?)<\/p>/,
          [/one 3-hour session/i, /2 sessions of 1 hour and 30 minutes each/i],
        ],
        [
          "faq.items.2.a",
          /<p[^>]*data-i18n="faq\.items\.2\.a">([\s\S]*?)<\/p>/,
          [/around 3 hours in total/i, /one session/i, /2 sessions of 1 hour and 30 minutes each/i],
        ],
      ];

      for (const [key, blockRegex, patterns] of htmlKeyPatterns) {
        const match = html.match(blockRegex);
        assert.ok(match, `Missing ${key} element in index.html`);
        const text = match[1].replace(/\s+/g, " ").trim();
        for (const pattern of patterns) {
          assert.match(text, pattern, `Expected ${key} in index.html to match ${pattern}`);
        }
      }

      const langRules = {
        en: {
          duration: /3[\s-]hour/i,
          singleSession: /one\s+(?:3-hour\s+)?session/i,
          splitSession: /2\s+sessions\s+of\s+1\s+hour\s+and\s+30\s+minutes\s+each/i,
        },
        fr: {
          duration: /3\s+heures/i,
          singleSession: /une\s+(?:seule\s+)?séance/i,
          splitSession: /2\s+séances\s+de\s+1\s+heure\s+et\s+30\s+minutes\s+chacune/i,
        },
        ht: {
          duration: /3\s+èdtan/i,
          singleSession: /yon\s+sèl\s+seyans/i,
          splitSession: /2\s+seyans(?:\s+ki\s+dire)?\s+1\s+èdtan\s+ak\s+30\s+minit\s+chak/i,
        },
        es: {
          duration: /3\s+horas/i,
          singleSession: /una\s+(?:sola\s+)?sesión/i,
          splitSession: /2\s+sesiones\s+de\s+1\s+hora\s+y\s+30\s+minutos\s+cada\s+una/i,
        },
      };

      for (const lang of ["en", "fr", "ht", "es"]) {
        const dict = I18N_DICTIONARIES[lang];
        const fields = [
          ["process.s2Body", dict?.process?.s2Body],
          ["attorneys.check2", dict?.attorneys?.check2],
          ["faq.items.0.a", dict?.faq?.items?.[0]?.a],
          ["faq.items.2.a", dict?.faq?.items?.[2]?.a],
        ];
        const rules = langRules[lang];
        for (const [key, value] of fields) {
          assert.equal(typeof value, "string", `Missing ${key} for ${lang}`);
          assert.match(value, rules.duration, `${lang}.${key} must specify 3-hour duration`);
          assert.match(value, rules.singleSession, `${lang}.${key} must mention single-session option`);
          assert.match(value, rules.splitSession, `${lang}.${key} must mention 2x 1h30m split-session option`);
        }
      }
    });

    it("verifies hero floating badge has no negative overlap, placeholder styling exists, polish CSS/tokens match, and clientLanguageOther + focus traps are wired", () => {
      // Zero negative overlap or absolute positioning on .hero-floating-badge
      const heroBadgeBlock = mainCss.match(/\.hero-floating-badge\s*\{[^}]+\}/);
      assert.ok(heroBadgeBlock, "Missing .hero-floating-badge rule");
      assert.ok(!/margin-top:\s*-/.test(heroBadgeBlock[0]), "Hero floating badge must not use negative margin-top");
      assert.ok(!/position:\s*absolute/.test(heroBadgeBlock[0]), "Hero floating badge must not use position: absolute");

      // Explicit ::placeholder rule
      assert.match(mainCss, /\.form-input::placeholder,\s*\.form-select::placeholder,\s*\.form-textarea::placeholder\s*\{[^}]*color:\s*var\(--text-muted\);[^}]*opacity:\s*1;/);

      // 1180px desktop nav breakpoint & 44px footer links
      assert.match(mainCss, /@media\s*\(min-width:\s*1180px\)\s*\{\s*\.primary-nav/);
      assert.match(mainCss, /@media\s*\(min-width:\s*1180px\)\s*\{\s*\.mobile-menu-btn/);
      const footerLinkBlock = mainCss.match(/\.footer-link\s*\{[^}]+\}/);
      assert.ok(footerLinkBlock && /min-height:\s*44px;/.test(footerLinkBlock[0]));

      // Design Guide clamp() tokens
      assert.match(tokensCss, /--text-h1:\s*clamp\(2\.5rem,\s*4\.8vw,\s*4\.25rem\);/);
      assert.match(tokensCss, /--text-h2:\s*clamp\(2rem,\s*3\.2vw,\s*3rem\);/);
      assert.match(tokensCss, /--text-h3:\s*clamp\(1\.375rem,\s*2vw,\s*1\.75rem\);/);

      // Deduplicated single attorney referral form inside #contact & main.js bindings
      assert.ok(!html.includes('id="attorneySectionForm"'), "Duplicate #attorneySectionForm must be removed");
      assert.ok(!html.includes('id="attSecLangOther"'), "Old Section 7 #attSecLangOther must be removed");
      assert.ok(html.includes('id="contactAttorneyForm"'), "Unified #contactAttorneyForm must exist");
      assert.ok(html.includes('id="contactAttLangOther"'), "Unified #contactAttLangOther must exist");
      assert.equal([...html.matchAll(/<form\b/gi)].length, 2, "Only consultationForm and contactAttorneyForm should exist");
      assert.equal([...html.matchAll(/name="clientLanguageOther"/g)].length, 1);
      assert.equal([...html.matchAll(/data-error-for="clientLanguageOther"/g)].length, 1);
      assert.ok(!mainJs.includes("attSecLangOtherWrap"));
      assert.ok(mainJs.includes("contactAttLangOtherWrap"));
      assert.ok(mainJs.includes("clientLanguageManuallyEdited"));
      assert.ok(mainJs.includes("trapFocusInContainer(drawer, event)"));
      assert.ok(mainJs.includes("trapFocusInContainer(backdrop, event)"));
      assert.ok(mainJs.includes("refreshVisibleFormFeedback()"));
    });

    it("verifies Section 7 What Attorneys Receive summary card, 3 deliverables, and CTA jump flow to #contact", () => {
      const forAttorneysMatch = html.match(/<section[^>]*id="for-attorneys"[\s\S]*?<\/section>/);
      assert.ok(forAttorneysMatch, "Missing #for-attorneys section");
      const sectionHtml = forAttorneysMatch[0];

      assert.ok(sectionHtml.includes('class="attorney-referral-card'));
      assert.ok(sectionHtml.includes('class="attorney-deliverables-list"'));
      assert.equal([...sectionHtml.matchAll(/class="attorney-deliverable-item"/g)].length, 3);
      assert.ok(!sectionHtml.includes("<form"), "Section 7 must not contain a duplicate <form>");

      for (const key of [
        "attorneys.cardTitle",
        "attorneys.cardSub",
        "attorneys.deliverables.reportTitle",
        "attorneys.deliverables.reportDesc",
        "attorneys.deliverables.coordTitle",
        "attorneys.deliverables.coordDesc",
        "attorneys.deliverables.turnaroundTitle",
        "attorneys.deliverables.turnaroundDesc",
        "attorneys.jumpReferralBtn",
      ]) {
        assert.ok(sectionHtml.includes(`data-i18n="${key}"`), `Missing ${key} in Section 7`);
        for (const lang of ["en", "fr", "ht", "es"]) {
          const val = key.split(".").reduce((acc, p) => acc?.[p], I18N_DICTIONARIES[lang]);
          assert.equal(typeof val, "string", `Missing ${key} in ${lang}`);
          assert.ok(val.trim().length > 0, `Empty ${key} in ${lang}`);
        }
      }

      assert.match(sectionHtml, /<a[^>]*href="#contact"[^>]*id="attorneyJumpReferralBtn"[^>]*data-open-attorney-form/);
      assert.match(mainCss, /\.attorney-deliverables-list\s*\{/);
      assert.match(mainCss, /\.attorney-deliverable-item\s*\{/);
      assert.match(mainCss, /\.attorney-deliverable-icon\s*\{/);
      assert.match(mainCss, /\.attorney-summary-cta\s*\{/);

      // Verify [data-open-attorney-form] jump flow in main.js
      assert.ok(mainJs.includes('querySelectorAll("[data-open-attorney-form]")'));
      assert.ok(mainJs.includes('switchContactAudience("attorney")'));
      assert.ok(mainJs.includes("syncAllOtherLanguageVisibility()"));
      assert.ok(mainJs.includes("(prefers-reduced-motion: reduce)"));
      assert.ok(mainJs.includes("attorneyNameInput.focus({ preventScroll: true })"));
      assert.ok(mainJs.includes("if (attorneyNameInput && attorneyForm && !attorneyForm.hidden)"));
    });

    it("verifies switchContactAudience state isolation, resetSubmissionForm cleanup, and [data-book-eval] reduced-motion & focus guards", () => {
      // switchContactAudience(mode) isolates both forms and status boxes
      const switchMatch = mainJs.match(/function switchContactAudience\(mode\)\s*\{[\s\S]*?\n\}/);
      assert.ok(switchMatch, "Missing switchContactAudience(mode) in scripts/main.js");
      const switchFn = switchMatch[0];
      assert.ok(switchFn.includes(`document.getElementById("consultationStatus")`), "switchContactAudience must look up consultationStatus");
      assert.ok(switchFn.includes(`document.getElementById("contactAttorneyStatus")`), "switchContactAudience must look up contactAttorneyStatus");
      assert.ok(switchFn.includes("if (attorneyStatus) attorneyStatus.hidden = true;"), "Client mode must hide inactive attorneyStatus");
      assert.ok(switchFn.includes("if (clientStatus) clientStatus.hidden = true;"), "Attorney mode must hide inactive clientStatus");
      assert.ok(switchFn.includes(`formFeedbackState.get("consultationForm")`), "Client mode must inspect consultationForm feedback state");
      assert.ok(switchFn.includes(`formFeedbackState.get("contactAttorneyForm")`), "Attorney mode must inspect contactAttorneyForm feedback state");
      assert.ok(switchFn.includes("clientForm.hidden = true;") && switchFn.includes("if (clientStatus) clientStatus.hidden = false;"));
      assert.ok(switchFn.includes("attorneyForm.hidden = true;") && switchFn.includes("if (attorneyStatus) attorneyStatus.hidden = false;"));
      assert.ok(switchFn.includes("clientStatus.hidden = !Boolean(clientState?.errorResult);"));
      assert.ok(switchFn.includes("attorneyStatus.hidden = !Boolean(attState?.errorResult);"));

      // resetSubmissionForm(formElement, statusBox) performs full state cleanup
      const resetMatch = mainJs.match(/function resetSubmissionForm\(formElement, statusBox\)\s*\{[\s\S]*?\n\}/);
      assert.ok(resetMatch, "Missing resetSubmissionForm(formElement, statusBox) in scripts/main.js");
      const resetFn = resetMatch[0];
      assert.ok(resetFn.includes("formElement.reset();"));
      assert.ok(resetFn.includes("clientLanguageManuallyEdited = false;"));
      assert.ok(resetFn.includes("clientLangSelect.value = getCurrentLanguage();"));
      assert.ok(resetFn.includes("formFeedbackState.delete(formElement.id);"));
      assert.ok(resetFn.includes("clearFormErrors(formElement);"));
      assert.ok(resetFn.includes("formElement.hidden = false;"));
      assert.ok(resetFn.includes("statusBox.hidden = true;"));
      assert.ok(resetFn.includes("updateCharCounters();"));
      assert.ok(resetFn.includes("syncAllOtherLanguageVisibility();"));

      // Invoked by Submit Another button and both CTA jumps
      assert.ok(mainJs.includes("resetSubmissionForm(formElement, statusBox);"));
      assert.ok(mainJs.includes("resetSubmissionForm(clientForm, clientStatus);"));
      assert.ok(mainJs.includes("resetSubmissionForm(attorneyForm, attorneyStatus);"));

      // [data-book-eval] reduced-motion + !clientForm.hidden focus guard
      const bookEvalMatch = mainJs.match(/document\.querySelectorAll\("\[data-book-eval\]"\)[\s\S]*?\n  \}\);/);
      assert.ok(bookEvalMatch, "Missing [data-book-eval] click handler in scripts/main.js");
      const bookEvalFn = bookEvalMatch[0];
      assert.ok(bookEvalFn.includes("formFeedbackState.get(clientForm.id)?.successData"));
      assert.ok(bookEvalFn.includes("resetSubmissionForm(clientForm, clientStatus);"));
      assert.ok(bookEvalFn.includes(`switchContactAudience("client")`));
      assert.ok(bookEvalFn.includes("(prefers-reduced-motion: reduce)"));
      assert.ok(bookEvalFn.includes(`behavior: prefersReduced ? "auto" : "smooth"`));
      assert.ok(bookEvalFn.includes("if (nameInput && clientForm && !clientForm.hidden)"));
      assert.ok(bookEvalFn.includes("nameInput.focus({ preventScroll: true })"));
      assert.ok(bookEvalFn.includes("if (prefersReduced) {") && bookEvalFn.includes("focusNameInput();"));
    });

    it("verifies streamlined 5-field #consultationForm, progressive disclosure, CSS [hidden] rules, and JS state cleanup", () => {
      const consultFormMatch = html.match(/<form[^>]*id="consultationForm"[\s\S]*?<\/form>/);
      assert.ok(consultFormMatch, "Missing #consultationForm");
      const consultFormHtml = consultFormMatch[0];

      // Strictly 5 visible core fields + 2 hidden conditional fields = 7 .form-field wrappers
      const fieldWraps = [...consultFormHtml.matchAll(/<div\s+class="form-field"([^>]*)>/g)];
      assert.equal(fieldWraps.length, 7, "Expected 7 .form-field wrappers in #consultationForm");
      const hiddenWraps = fieldWraps.filter((m) => /\bhidden\b/.test(m[1]));
      const visibleWraps = fieldWraps.filter((m) => !/\bhidden\b/.test(m[1]));
      assert.equal(visibleWraps.length, 5, "Expected strictly 5 visible core .form-field wrappers by default");
      assert.equal(hiddenWraps.length, 2, "Expected 2 hidden conditional .form-field wrappers by default");

      for (const id of [
        "clientFullName",
        "clientContact",
        "clientEvaluationType",
        "clientLanguage",
        "clientUrgency",
      ]) {
        assert.ok(consultFormHtml.includes(`id="${id}"`), `Missing core field #${id}`);
      }

      assert.match(consultFormHtml, /<div\s+class="form-field"\s+id="clientLanguageOtherWrap"\s+hidden>/);
      assert.match(consultFormHtml, /<div\s+class="form-field"\s+id="clientDeadlineWrap"\s+hidden>/);

      // Removed fields absent from #consultationForm while .hipaa-notice and #contactAttorneyForm remain intact
      assert.ok(!consultFormHtml.includes("clientSetting"), "#clientSetting must be removed from #consultationForm");
      assert.ok(!consultFormHtml.includes(`name="appointmentPreference"`), "appointmentPreference must be removed from #consultationForm");
      assert.ok(!consultFormHtml.includes("clientNote"), "#clientNote must be removed from #consultationForm");
      assert.ok(!consultFormHtml.includes(`name="schedulingNote"`), "schedulingNote must be removed from #consultationForm");
      assert.ok(consultFormHtml.includes(`class="hipaa-notice"`), ".hipaa-notice must remain intact in #consultationForm");

      const attFormMatch = html.match(/<form[^>]*id="contactAttorneyForm"[\s\S]*?<\/form>/);
      assert.ok(attFormMatch, "Missing #contactAttorneyForm");
      const attFormHtml = attFormMatch[0];
      for (const attId of [
        "contactAttName",
        "contactAttEmail",
        "contactAttInitials",
        "contactAttSetting",
        "contactAttExpedited",
        "contactAttNote",
      ]) {
        assert.ok(attFormHtml.includes(`id="${attId}"`), `Missing #${attId} in #contactAttorneyForm`);
      }
      assert.match(attFormHtml, /<div\s+class="form-field"\s+id="contactAttLangOtherWrap"\s+hidden>/);
      assert.ok(attFormHtml.includes(`class="hipaa-notice"`));

      // CSS [hidden] rules prevent flex/grid from overriding native hidden attribute
      assert.match(mainCss, /\.form-grid\[hidden\]\s*\{\s*display:\s*none;\s*\}/);
      assert.match(mainCss, /\.form-field\[hidden\]\s*\{\s*display:\s*none;\s*\}/);
      for (const selector of [
        "\\.lang-menu\\[hidden\\]",
        "\\.mobile-drawer\\[hidden\\]",
        "\\.eval-panel\\[hidden\\]",
        "\\.faq-answer\\[hidden\\]",
        "\\.form-status-box\\[hidden\\]",
        "\\.modal-backdrop\\[hidden\\]",
      ]) {
        assert.match(mainCss, new RegExp(`${selector}\\s*\\{\\s*display:\\s*none;`));
      }

      // JS progressive disclosure, state cleanup, and payload defaults
      const clearFnMatch = mainJs.match(/function clearHiddenFieldState\(wrapperEl\)\s*\{[\s\S]*?\n\}/);
      assert.ok(clearFnMatch, "Missing clearHiddenFieldState(wrapperEl) in scripts/main.js");
      assert.ok(clearFnMatch[0].includes(`input.value = "";`));
      assert.ok(clearFnMatch[0].includes(`input.removeAttribute("aria-invalid");`));
      assert.ok(clearFnMatch[0].includes("delete state.errorResult.fieldErrors[fieldName]"));
      assert.ok(clearFnMatch[0].includes("delete state.errorResult.fieldErrorCodes[fieldName]"));

      const syncDeadlineMatch = mainJs.match(/function syncClientDeadlineVisibility\(\)\s*\{[\s\S]*?\n\}/);
      assert.ok(syncDeadlineMatch, "Missing syncClientDeadlineVisibility() in scripts/main.js");
      assert.ok(syncDeadlineMatch[0].includes(`document.getElementById("clientUrgency")`) && syncDeadlineMatch[0].includes(`document.getElementById("clientDeadlineWrap")`));
      assert.ok(syncDeadlineMatch[0].includes(`["upcoming-deadline", "expedited"].includes`));
      assert.ok(syncDeadlineMatch[0].includes("clearHiddenFieldState(deadlineWrap);"));

      assert.ok(mainJs.includes("clearHiddenFieldState(otherField);"));
      assert.ok(mainJs.includes("function syncAllConditionalFormFields()"));
      assert.ok(mainJs.includes(`clientUrgencySelect.addEventListener(\n      "change",\n      syncClientDeadlineVisibility\n    )`) || mainJs.includes(`clientUrgencySelect.addEventListener("change", syncClientDeadlineVisibility)`));

      const resetMatch = mainJs.match(/function resetSubmissionForm\(formElement, statusBox\)\s*\{[\s\S]*?\n\}/);
      assert.ok(resetMatch && resetMatch[0].includes("syncClientDeadlineVisibility();"));

      const setLangMatch = mainJs.match(/function setLanguage\(langCode\)\s*\{[\s\S]*?\n\}/);
      assert.ok(setLangMatch && setLangMatch[0].includes("syncAllConditionalFormFields();"));

      assert.ok(mainJs.includes(`appointmentPreference: "either"`));
      assert.ok(mainJs.includes(`schedulingNote: ""`));
      assert.ok(mainJs.includes(`urgency === "upcoming-deadline" || urgency === "expedited"`));
      assert.ok(mainJs.includes(`preferredLanguage === "other"`));
    });

    it("verifies unified single-source DOM uniqueness in Section 6 (#evaluations), responsive CSS Grid & [hidden] rules, and JS initEvaluations()", () => {
      const evalSectionMatch = html.match(/<section[^>]*id="evaluations"[\s\S]*?<\/section>/);
      assert.ok(evalSectionMatch, "Missing #evaluations section");
      const evalSectionHtml = evalSectionMatch[0];

      assert.equal([...evalSectionHtml.matchAll(/class="eval-showcase\b[^"]*"/g)].length, 1);
      assert.ok(evalSectionHtml.includes(`id="evaluationsShowcase"`), "Missing #evaluationsShowcase");

      for (const legacyClass of [
        "eval-tabs-desktop",
        "eval-accordion-mobile",
        "eval-tabpanel",
        "eval-acc-panel",
        "eval-tab-btn",
        "eval-acc-trigger",
      ]) {
        assert.ok(!html.includes(legacyClass), `Legacy class ${legacyClass} must not exist in index.html`);
        assert.ok(!mainCss.includes(legacyClass), `Legacy class ${legacyClass} must not exist in styles/main.css`);
        assert.ok(!mainJs.includes(legacyClass), `Legacy class ${legacyClass} must not exist in scripts/main.js`);
      }

      assert.equal([...evalSectionHtml.matchAll(/class="eval-trigger"/g)].length, 5, "Expected exactly 5 .eval-trigger buttons");
      assert.equal([...evalSectionHtml.matchAll(/class="eval-panel"/g)].length, 5, "Expected exactly 5 .eval-panel regions");
      assert.equal([...evalSectionHtml.matchAll(/role="region"/g)].length, 5, "Expected exactly 5 role=region panels");
      assert.equal([...evalSectionHtml.matchAll(/data-book-eval="/g)].length, 5, "Expected exactly 5 [data-book-eval] CTAs");

      const evalKeys = ["extreme-hardship", "asylum", "vawa", "u-visa", "t-visa"];
      for (const key of evalKeys) {
        const triggerMatches = [
          ...evalSectionHtml.matchAll(new RegExp(`<button[^>]*class="eval-trigger"[^>]*data-eval="${key}"[^>]*>`, "g")),
        ];
        assert.equal(triggerMatches.length, 1, `Expected exactly 1 .eval-trigger for ${key}`);
        assert.ok(triggerMatches[0][0].includes(`id="eval-tab-${key}"`));
        assert.ok(triggerMatches[0][0].includes(`aria-controls="eval-panel-${key}"`));
        assert.ok(
          triggerMatches[0][0].includes(`aria-expanded="${key === "extreme-hardship" ? "true" : "false"}"`),
          `Unexpected initial aria-expanded for ${key}`
        );

        const panelMatches = [
          ...evalSectionHtml.matchAll(new RegExp(`<div[^>]*class="eval-panel"[^>]*data-eval-panel="${key}"[^>]*>`, "g")),
        ];
        assert.equal(panelMatches.length, 1, `Expected exactly 1 .eval-panel for ${key}`);
        assert.ok(panelMatches[0][0].includes(`id="eval-panel-${key}"`));
        assert.ok(panelMatches[0][0].includes(`role="region"`));
        assert.ok(panelMatches[0][0].includes(`aria-labelledby="eval-tab-${key}"`));
        if (key === "extreme-hardship") {
          assert.ok(!/\bhidden\b/.test(panelMatches[0][0]), "extreme-hardship panel must be visible by default");
        } else {
          assert.ok(/\bhidden\b/.test(panelMatches[0][0]), `${key} panel must be hidden by default`);
        }

        const ctaMatches = [...evalSectionHtml.matchAll(new RegExp(`data-book-eval="${key}"`, "g"))];
        assert.equal(ctaMatches.length, 1, `Expected exactly 1 [data-book-eval] button for ${key}`);
      }

      // CSS Grid >= 900px + .eval-panel[hidden] specificity
      assert.match(mainCss, /\.eval-panel\[hidden\]\s*\{\s*display:\s*none;\s*\}/);
      const desktopEvalMedia = mainCss.match(/@media\s*\(min-width:\s*900px\)\s*\{\s*\.eval-showcase\s*\{[\s\S]*?\.eval-panel-footer\s*\{[^}]*\}\s*\}/);
      assert.ok(desktopEvalMedia, "Missing @media (min-width: 900px) evaluation grid block");
      const desktopCss = desktopEvalMedia[0];
      assert.match(desktopCss, /grid-template-columns:\s*minmax\(260px,\s*4fr\)\s*minmax\(0,\s*8fr\);/);
      assert.match(desktopCss, /grid-template-rows:\s*repeat\(5,\s*auto\);/);
      for (let i = 1; i <= 5; i += 1) {
        assert.match(desktopCss, new RegExp(`\\.eval-trigger:nth-of-type\\(${i}\\)\\s*\\{\\s*grid-row:\\s*${i};\\s*\\}`));
      }
      const desktopPanelRule = desktopCss.match(/\.eval-panel\s*\{[^}]+\}/);
      assert.ok(desktopPanelRule, "Missing desktop .eval-panel rule");
      assert.match(desktopPanelRule[0], /grid-column:\s*2;/);
      assert.match(desktopPanelRule[0], /grid-row:\s*1\s*\/\s*6;/);
      assert.ok(!/\bdisplay\s*:/.test(desktopPanelRule[0]), "Desktop .eval-panel must not redeclare display and override [hidden]");

      // JS initEvaluations() behavior
      const initEvalMatch = mainJs.match(/function initEvaluations\(\)\s*\{[\s\S]*?\n\}/);
      assert.ok(initEvalMatch, "Missing initEvaluations() in scripts/main.js");
      const initEvalFn = initEvalMatch[0];
      assert.ok(initEvalFn.includes(`window.matchMedia("(min-width: 900px)")`));
      assert.ok(initEvalFn.includes("const activateEvaluation ="));
      assert.ok(initEvalFn.includes("const collapseAllEvaluations ="));
      assert.ok(initEvalFn.includes("const ensureDesktopPanelOpen ="));
      assert.ok(initEvalFn.includes("if (!desktopMedia.matches && isExpanded) {") && initEvalFn.includes("collapseAllEvaluations();"));
      assert.ok(initEvalFn.includes(`desktopMedia.addEventListener("change", ensureDesktopPanelOpen)`));
      assert.ok(initEvalFn.includes("ensureDesktopPanelOpen();"));
      assert.ok(initEvalFn.includes(`event.key === "ArrowDown"`) && initEvalFn.includes(`event.key === "ArrowUp"`));
      assert.ok(initEvalFn.includes(`event.key === "Home"`) && initEvalFn.includes(`event.key === "End"`));
      assert.ok(initEvalFn.includes(`document.querySelectorAll("[data-jump-eval]")`));
      assert.ok(initEvalFn.includes("activateEvaluation(evalKey);"));
    });
    it("verifies Section 10 (#location) & Section 11 (#contact) bottom-section CRO reorder, surface alternation, .contact-info-pane contrast, Google Maps embed <iframe>, and external Maps link", () => {
      const ourTeamIdx = html.indexOf(`id="our-team"`);
      const faqIdx = html.indexOf(`id="faq"`);
      const locationIdx = html.indexOf(`id="location"`);
      const contactIdx = html.indexOf(`id="contact"`);
      const footerIdx = html.indexOf(`<footer class="site-footer"`);
      assert.ok(
        ourTeamIdx !== -1 && faqIdx !== -1 && locationIdx !== -1 && contactIdx !== -1 && footerIdx !== -1,
        "Missing bottom sections or footer"
      );
      assert.ok(
        ourTeamIdx < faqIdx && faqIdx < locationIdx && locationIdx < contactIdx && contactIdx < footerIdx,
        "Sections must flow our-team -> faq -> location -> contact -> site-footer"
      );

      assert.match(html, /<section[^>]*class="[^"]*\bsurface-canvas\b[^"]*"[^>]*id="our-team"/);
      assert.match(html, /<section[^>]*class="[^"]*\bsurface-parchment\b[^"]*"[^>]*id="faq"/);

      const locationMatch = html.match(/<section[^>]*id="location"[\s\S]*?<\/section>/);
      assert.ok(locationMatch, "Missing #location section");
      const locationHtml = locationMatch[0];

      assert.match(locationHtml, /<section[^>]*class="[^"]*\bsurface-canvas\b[^"]*"[^>]*id="location"/);
      assert.match(html, /<section[^>]*class="[^"]*\bsurface-tint\b[^"]*"[^>]*id="contact"/);
      assert.match(mainCss, /\.surface-canvas\s*\{\s*background-color:\s*var\(--bg-canvas\);\s*\}/);
      assert.match(mainCss, /\.surface-parchment,\s*\.surface-tint\s*\{\s*background-color:\s*var\(--bg-surface\);\s*\}/);
      assert.match(mainCss, /\.contact-info-pane\s*\{[^}]*background-color:\s*var\(--bg-canvas\);/);
      assert.match(locationHtml, /<a[^>]*href="#contact"[^>]*data-i18n="location\.bookBtn"/);

      assert.ok(locationHtml.includes("Riverview Plaza, 501 Kings Hwy E, Fairfield, CT 06825, USA"));
      assert.ok(html.includes("Riverview Plaza, 501 Kings Hwy E, Fairfield, CT 06825"));

      const iframeMatch = locationHtml.match(/<iframe\b[^>]*>/);
      assert.ok(iframeMatch, "Missing Google Maps <iframe> in #location");
      const iframeTag = iframeMatch[0];
      assert.ok(iframeTag.includes("Riverview%20Plaza"));
      assert.ok(iframeTag.includes("501%20Kings%20Hwy%20E"));
      assert.ok(iframeTag.includes("06825"));
      assert.ok(iframeTag.includes("output=embed"));
      assert.match(iframeTag, /loading="lazy"/);
      assert.match(iframeTag, /title="[^"]+"/);
      assert.match(iframeTag, /data-i18n-aria-label="location\.mapAriaLabel"/);
      assert.match(iframeTag, /referrerpolicy="no-referrer-when-downgrade"/);

      const mapsLinkMatch = locationHtml.match(/<a[^>]*https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=Riverview\+Plaza%2C\+501\+Kings\+Hwy\+E%2C\+Fairfield%2C\+CT\+06825%2C\+USA[^>]*>/);
      assert.ok(mapsLinkMatch, "Missing exact external Google Maps link in #location");
      assert.match(mapsLinkMatch[0], /target="_blank"/);
      assert.match(mapsLinkMatch[0], /rel="noopener noreferrer"/);

      assert.match(mainCss, /\.location-grid\s*\{/);
      assert.match(mainCss, /\.location-map-card\s*\{/);
      assert.match(mainCss, /\.location-map-iframe\s*\{/);

      const footerMatch = html.match(/<footer class="site-footer"[\s\S]*?<\/footer>/);
      assert.ok(footerMatch, "Missing <footer class=\"site-footer\">");
      const quickLinksMatch = footerMatch[0].match(/data-i18n="footer\.colLinks"[\s\S]*?<\/ul>/);
      assert.ok(quickLinksMatch, "Missing footer.colLinks Quick Links list");
      const quickLinksHtml = quickLinksMatch[0];
      const faqQuickLink = quickLinksHtml.match(/<a[^>]*href="#faq"[^>]*>/);
      const locationQuickLink = quickLinksHtml.match(/<a[^>]*href="#location"[^>]*data-i18n="location\.navLabel"[^>]*>/);
      const contactQuickLink = quickLinksHtml.match(/<a[^>]*href="#contact"[^>]*data-i18n="nav\.cta"[^>]*>/);
      assert.ok(faqQuickLink && locationQuickLink && contactQuickLink, "Missing #faq, #location (location.navLabel), or #contact (nav.cta) in Footer Quick Links");
      assert.ok(
        faqQuickLink.index < locationQuickLink.index && locationQuickLink.index < contactQuickLink.index,
        "Footer Quick Links must flow #faq -> #location (location.navLabel) -> #contact (nav.cta)"
      );
    });

    it("verifies restored editorial hero preserves full var(--text-h1) typography without max-height shrinking and keeps .hero-floating-badge in static flow", () => {
      // .h1-hero uses full var(--text-h1) editorial sizing without overrides
      const h1HeroBlocks = [...mainCss.matchAll(/\.h1-hero\s*\{[^}]+\}/g)];
      assert.equal(h1HeroBlocks.length, 1, "Expected a single .h1-hero rule without shrinking overrides");
      assert.match(h1HeroBlocks[0][0], /font-size:\s*var\(--text-h1\);/);
      assert.match(h1HeroBlocks[0][0], /line-height:\s*1\.08;/);
      assert.match(tokensCss, /--text-h1:\s*clamp\(2\.5rem,\s*4\.8vw,\s*4\.25rem\);/);

      // Zero max-height hero/H1 shrinking media queries or 100vh/100svh hero squeezing
      assert.ok(!/@media[^{]*max-height/.test(mainCss), "styles/main.css must not contain max-height shrinking media queries");
      assert.ok(!/\.hero-section\s+\.h1-hero/.test(mainCss), "styles/main.css must not override .hero-section .h1-hero sizing");
      assert.ok(!/100s?vh/.test(mainCss), "styles/main.css must not squeeze .hero-section with 100vh/100svh");

      // Natural editorial hero framing & 2-column desktop grid
      const baseHeroBlock = mainCss.match(/\.hero-section\s*\{[^}]+\}/);
      assert.ok(baseHeroBlock, "Missing base .hero-section rule");
      assert.match(baseHeroBlock[0], /padding-top:\s*32px;/);
      assert.match(baseHeroBlock[0], /padding-bottom:\s*64px;/);
      assert.ok(!/display:\s*flex/.test(baseHeroBlock[0]), ".hero-section must not force flex centering");
      assert.match(
        mainCss,
        /@media\s*\(min-width:\s*900px\)\s*\{\s*\.hero-section\s*\{[^}]*padding-top:\s*44px;[^}]*padding-bottom:\s*88px;/
      );
      assert.match(
        mainCss,
        /@media\s*\(min-width:\s*960px\)\s*\{\s*\.hero-grid\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*7fr\)\s*minmax\(0,\s*5fr\);[^}]*gap:\s*48px;/
      );

      // .hero-floating-badge stays in static document flow
      const heroBadgeBlocks = [...mainCss.matchAll(/\.hero-floating-badge\s*\{[^}]+\}/g)];
      assert.equal(heroBadgeBlocks.length, 1, "Expected a single .hero-floating-badge rule");
      assert.match(heroBadgeBlocks[0][0], /display:\s*flex;/);
      assert.match(heroBadgeBlocks[0][0], /margin-top:\s*16px;/);
      assert.ok(!/position:\s*absolute/.test(heroBadgeBlocks[0][0]), ".hero-floating-badge must stay in static flow");
      assert.ok(!/margin-top:\s*-/.test(heroBadgeBlocks[0][0]), ".hero-floating-badge must not use negative margin-top");
    });

    it("verifies initHeaderAndScrollSpy() uses height-independent getBoundingClientRect() containment, rAF scheduling, aria-current=\"location\", zero IntersectionObserver, and preserves initScrollReveal()", () => {
      const scrollSpyMatch = mainJs.match(/function initHeaderAndScrollSpy\(\)\s*\{[\s\S]*?\n\}/);
      assert.ok(scrollSpyMatch, "Missing initHeaderAndScrollSpy() in scripts/main.js");
      const scrollSpyFn = scrollSpyMatch[0];

      assert.ok(!scrollSpyFn.includes("IntersectionObserver"), "initHeaderAndScrollSpy() must NOT use IntersectionObserver");
      assert.ok(scrollSpyFn.includes("getBoundingClientRect()"), "initHeaderAndScrollSpy() must use getBoundingClientRect()");
      assert.ok(
        scrollSpyFn.includes("const probeY = headerHeight + Math.min(window.innerHeight * 0.22, 140);"),
        "initHeaderAndScrollSpy() must compute probeY from headerHeight and viewport height"
      );
      assert.ok(
        scrollSpyFn.includes("rect.top <= probeY && rect.bottom > probeY"),
        "initHeaderAndScrollSpy() must use height-independent rect.top <= probeY && rect.bottom > probeY containment"
      );
      assert.ok(scrollSpyFn.includes("window.requestAnimationFrame"), "initHeaderAndScrollSpy() must schedule updates via requestAnimationFrame");
      assert.ok(scrollSpyFn.includes(`link.setAttribute("aria-current", "location")`), "initHeaderAndScrollSpy() must set aria-current=\"location\" on active nav link");
      assert.ok(scrollSpyFn.includes(`link.removeAttribute("aria-current")`), "initHeaderAndScrollSpy() must remove aria-current on inactive nav links");
      assert.ok(scrollSpyFn.includes(`window.addEventListener("scroll", scheduleUpdate, { passive: true })`));
      assert.ok(scrollSpyFn.includes(`window.addEventListener("resize", scheduleUpdate, { passive: true })`));
      assert.ok(scrollSpyFn.includes("updateActiveSection();"), "initHeaderAndScrollSpy() must run updateActiveSection() immediately on init");

      // initScrollReveal() remains intact
      const scrollRevealMatch = mainJs.match(/function initScrollReveal\(\)\s*\{[\s\S]*?\n\}/);
      assert.ok(scrollRevealMatch, "Missing initScrollReveal() in scripts/main.js");
      assert.ok(scrollRevealMatch[0].includes("IntersectionObserver"), "initScrollReveal() must still use IntersectionObserver");
      assert.ok(mainJs.includes("initScrollReveal();"), "DOMContentLoaded must still invoke initScrollReveal()");

      // Dynamic execution against simulated viewports (720px and 1080px) and tall >1,800px #our-team section
      const createClassList = () => {
        const set = new Set();
        return {
          toggle(name, force) {
            if (force === undefined) {
              if (set.has(name)) set.delete(name);
              else set.add(name);
            } else if (force) {
              set.add(name);
            } else {
              set.delete(name);
            }
          },
          contains(name) {
            return set.has(name);
          },
        };
      };

      const makeElement = (id, rect) => {
        const attrs = new Map();
        return {
          id,
          rect,
          classList: createClassList(),
          setAttribute(k, v) {
            attrs.set(k, String(v));
          },
          getAttribute(k) {
            return attrs.has(k) ? attrs.get(k) : null;
          },
          removeAttribute(k) {
            attrs.delete(k);
          },
          getBoundingClientRect() {
            return this.rect;
          },
        };
      };

      const navIds = ["process", "evaluations", "for-attorneys", "our-team", "faq"];
      const navLinks = navIds.map((id) => {
        const el = makeElement(`nav-${id}`, {});
        el.setAttribute("href", `#${id}`);
        return el;
      });
      const headerEl = makeElement("siteHeader", { height: 84 });
      const sectionEls = Object.fromEntries(
        navIds.map((id) => [id, makeElement(id, { top: 0, bottom: 0 })])
      );

      const listeners = new Map();
      const rafQueue = [];
      const mockWindow = {
        scrollY: 0,
        innerHeight: 720,
        addEventListener(type, fn) {
          if (!listeners.has(type)) listeners.set(type, []);
          listeners.get(type).push(fn);
        },
        requestAnimationFrame(cb) {
          rafQueue.push(cb);
        },
      };
      const mockDocument = {
        getElementById(id) {
          if (id === "siteHeader") return headerEl;
          return sectionEls[id] || null;
        },
        querySelectorAll(selector) {
          assert.equal(selector, ".primary-nav .nav-link");
          return navLinks;
        },
      };

      const runInitHeaderAndScrollSpy = new Function(
        "window",
        "document",
        `${scrollSpyFn}; return initHeaderAndScrollSpy;`
      )(mockWindow, mockDocument);

      const setSectionRects = (rects) => {
        for (const id of navIds) {
          sectionEls[id].rect = rects[id];
        }
      };

      const assertActiveNav = (expectedId) => {
        for (const link of navLinks) {
          const targetId = link.getAttribute("href").slice(1);
          const shouldBeActive = targetId === expectedId;
          assert.equal(link.classList.contains("is-active"), shouldBeActive, `Expected ${targetId} is-active=${shouldBeActive}`);
          assert.equal(
            link.getAttribute("aria-current"),
            shouldBeActive ? "location" : null,
            `Expected ${targetId} aria-current`
          );
        }
      };

      const flushScroll = () => {
        for (const fn of listeners.get("scroll") || []) fn();
        while (rafQueue.length > 0) {
          rafQueue.shift()();
        }
      };

      // 1) Initial load above #process -> clears active nav
      setSectionRects({
        process: { top: 620, bottom: 1320 },
        evaluations: { top: 1320, bottom: 2320 },
        "for-attorneys": { top: 2320, bottom: 3120 },
        "our-team": { top: 3120, bottom: 5120 },
        faq: { top: 5120, bottom: 6020 },
      });
      runInitHeaderAndScrollSpy();
      assertActiveNav("");

      // 2) Direct jump to #our-team (scroll-margin-top: var(--header-height) -> rect.top === headerHeight)
      setSectionRects({
        process: { top: -2416, bottom: -1716 },
        evaluations: { top: -1716, bottom: -716 },
        "for-attorneys": { top: -716, bottom: 84 },
        "our-team": { top: 84, bottom: 2084 }, // 2,000px tall
        faq: { top: 2084, bottom: 2984 },
      });
      // Also verify rAF coalescing on rapid consecutive scroll events
      for (const fn of listeners.get("scroll") || []) {
        fn();
        fn();
      }
      assert.equal(rafQueue.length, 1, "Rapid scroll events must coalesce into a single requestAnimationFrame callback");
      rafQueue.shift()();
      assertActiveNav("our-team");

      // 3) Deep inside >1,800px tall #our-team on 720px and 1080px viewports
      for (const viewportHeight of [720, 1080]) {
        mockWindow.innerHeight = viewportHeight;
        setSectionRects({
          process: { top: -3600, bottom: -2900 },
          evaluations: { top: -2900, bottom: -1900 },
          "for-attorneys": { top: -1900, bottom: -1100 },
          "our-team": { top: -1100, bottom: 900 },
          faq: { top: 900, bottom: 1800 },
        });
        for (const fn of listeners.get("resize") || []) fn();
        while (rafQueue.length > 0) rafQueue.shift()();
        assertActiveNav("our-team");
      }

      // 4) Scrolled below #faq (into #location / #contact) -> clears active nav
      setSectionRects({
        process: { top: -5400, bottom: -4700 },
        evaluations: { top: -4700, bottom: -3700 },
        "for-attorneys": { top: -3700, bottom: -2900 },
        "our-team": { top: -2900, bottom: -900 },
        faq: { top: -900, bottom: 0 },
      });
      flushScroll();
      assertActiveNav("");
    });

    it("verifies attorney referral form DOM field order, .form-field-stack pairing, and default hidden state on all 3 conditional wrappers", () => {
      const attFormMatch = html.match(/<form[^>]*id="contactAttorneyForm"[\s\S]*?<\/form>/);
      assert.ok(attFormMatch, "Missing #contactAttorneyForm");
      const attFormHtml = attFormMatch[0];

      // All 3 conditional field wrappers start with hidden in index.html + CSS hides .form-field[hidden]
      for (const wrapId of [
        "clientLanguageOtherWrap",
        "clientDeadlineWrap",
        "contactAttLangOtherWrap",
      ]) {
        assert.match(
          html,
          new RegExp(`<div\\s+class="form-field"\\s+id="${wrapId}"\\s+hidden>`),
          `Expected #${wrapId} to have default hidden attribute`
        );
      }
      assert.match(mainCss, /\.form-field\[hidden\]\s*\{\s*display:\s*none;\s*\}/);
      assert.match(
        mainCss,
        /\.form-field-stack\s*\{[^}]*display:\s*flex;[^}]*flex-direction:\s*column;/
      );

      // Verify strict DOM order in #contactAttorneyForm:
      // contactAttLang -> contactAttLangOtherWrap inside .form-field-stack BEFORE contactAttSetting and BEFORE contactAttDeadline
      const stackIdx = attFormHtml.indexOf(`class="form-field-stack"`);
      const langIdx = attFormHtml.indexOf(`id="contactAttLang"`);
      const langOtherWrapIdx = attFormHtml.indexOf(`id="contactAttLangOtherWrap"`);
      const settingIdx = attFormHtml.indexOf(`id="contactAttSetting"`);
      const deadlineIdx = attFormHtml.indexOf(`id="contactAttDeadline"`);
      const expeditedIdx = attFormHtml.indexOf(`id="contactAttExpedited"`);

      assert.ok(
        stackIdx !== -1 &&
          langIdx !== -1 &&
          langOtherWrapIdx !== -1 &&
          settingIdx !== -1 &&
          deadlineIdx !== -1 &&
          expeditedIdx !== -1,
        "Missing expected attorney form field IDs or .form-field-stack"
      );
      assert.ok(
        stackIdx < langIdx &&
          langIdx < langOtherWrapIdx &&
          langOtherWrapIdx < settingIdx &&
          settingIdx < deadlineIdx &&
          deadlineIdx < expeditedIdx,
        "Attorney form DOM order must be .form-field-stack -> contactAttLang -> contactAttLangOtherWrap -> contactAttSetting -> contactAttDeadline -> contactAttExpedited"
      );

      // Ensure contactAttDeadline never sits between contactAttLang and contactAttLangOtherWrap
      const betweenLangAndOther = attFormHtml.slice(langIdx, langOtherWrapIdx);
      assert.ok(
        !betweenLangAndOther.includes("contactAttDeadline") &&
          !betweenLangAndOther.includes("contactAttSetting"),
        "Neither contactAttDeadline nor contactAttSetting may sit between contactAttLang and contactAttLangOtherWrap"
      );

      // Verify .form-field-stack wraps contactAttLang + contactAttLangOtherWrap alongside contactAttSetting in the same .form-grid-2 row,
      // and contactAttDeadline pairs cleanly with contactAttExpedited in the following .form-grid-2 row
      const gridRows = [...attFormHtml.matchAll(/<div class="form-grid form-grid-2">([\s\S]*?)(?=<div class="form-grid form-grid-2">|<div class="form-field">\s*<div class="form-label-row">)/g)];
      assert.ok(gridRows.length >= 5, "Expected 5 .form-grid-2 rows in #contactAttorneyForm");

      const langSettingRow = gridRows[3][0];
      assert.ok(langSettingRow.includes(`class="form-field-stack"`));
      assert.ok(langSettingRow.includes(`id="contactAttLang"`));
      assert.ok(langSettingRow.includes(`id="contactAttLangOtherWrap"`));
      assert.ok(langSettingRow.includes(`id="contactAttSetting"`));
      assert.ok(!langSettingRow.includes(`id="contactAttDeadline"`));

      const deadlineExpeditedRow = gridRows[4][0];
      assert.ok(deadlineExpeditedRow.includes(`id="contactAttDeadline"`));
      assert.ok(deadlineExpeditedRow.includes(`id="contactAttExpedited"`));
    });

    it("verifies Google Maps embed loading=lazy, mobile touch-scroll guard HTML/CSS/JS, and location.mapInteractBtn i18n across all 4 languages", () => {
      const locationMatch = html.match(/<section[^>]*id="location"[\s\S]*?<\/section>/);
      assert.ok(locationMatch, "Missing #location section");
      const locationHtml = locationMatch[0];

      // #officeMapFrame wraps .location-map-iframe (loading="lazy") and #mapInteractBtn
      const frameMatch = locationHtml.match(
        /<div\s+class="location-map-frame"\s+id="officeMapFrame">([\s\S]*?)<\/div>\s*<div\s+class="location-map-caption">/
      );
      assert.ok(frameMatch, "Missing #officeMapFrame wrapping iframe and guard button");
      const frameHtml = frameMatch[1];
      assert.match(frameHtml, /<iframe[^>]*class="location-map-iframe"[^>]*loading="lazy"/);
      assert.match(
        frameHtml,
        /<button[^>]*class="location-map-guard"[^>]*id="mapInteractBtn"[^>]*aria-pressed="false"[^>]*aria-controls="officeMapFrame"/
      );
      assert.match(
        frameHtml,
        /<span[^>]*class="location-map-guard-pill"[^>]*data-i18n="location\.mapInteractBtn"/
      );

      // CSS guard behavior: pan-y, >=44px pill with AAA #FAF7F2 on #1E3A34, mobile pointer-events: none, desktop hide + pointer-events: auto
      assert.match(mainCss, /\.location-map-guard\s*\{[^}]*touch-action:\s*pan-y;/);
      assert.match(
        mainCss,
        /\.location-map-guard-pill\s*\{[^}]*min-height:\s*44px;[^}]*background-color:\s*var\(--brand-primary\);[^}]*color:\s*var\(--bg-canvas\);/
      );
      assert.ok(
        contrastRatio("#FAF7F2", "#1E3A34") >= 7.0,
        "Map guard pill #FAF7F2 on #1E3A34 must meet WCAG AAA (>= 7.0:1)"
      );
      assert.match(
        mainCss,
        /@media\s*\(hover:\s*none\),\s*\(pointer:\s*coarse\),\s*\(max-width:\s*959px\)\s*\{[\s\S]*?\.location-map-frame:not\(\.is-interactive\)\s*\.location-map-iframe\s*\{\s*pointer-events:\s*none;\s*\}[\s\S]*?\.location-map-guard\s*\{\s*display:\s*flex;\s*\}[\s\S]*?\.location-map-frame\.is-interactive\s*\.location-map-guard\s*\{\s*display:\s*none;\s*\}/
      );
      assert.match(
        mainCss,
        /@media\s*\(hover:\s*hover\)\s*and\s*\(pointer:\s*fine\)\s*and\s*\(min-width:\s*960px\)\s*\{[\s\S]*?\.location-map-guard\s*\{\s*display:\s*none;\s*\}[\s\S]*?\.location-map-iframe\s*\{\s*pointer-events:\s*auto;\s*\}/
      );

      // i18n keys for location.mapInteractBtn in all 4 languages
      for (const lang of ["en", "fr", "ht", "es"]) {
        const val = I18N_DICTIONARIES[lang]?.location?.mapInteractBtn;
        assert.equal(typeof val, "string", `Missing location.mapInteractBtn for ${lang}`);
        assert.ok(val.trim().length > 0, `Empty location.mapInteractBtn for ${lang}`);
      }

      // JS initLocationMapGuard() activation and outside click/touchstart reset
      const guardFnMatch = mainJs.match(/function initLocationMapGuard\(\)\s*\{[\s\S]*?\n\}/);
      assert.ok(guardFnMatch, "Missing initLocationMapGuard() in scripts/main.js");
      const guardFn = guardFnMatch[0];
      assert.ok(guardFn.includes(`document.getElementById("officeMapFrame")`) && guardFn.includes(`document.getElementById("mapInteractBtn")`));
      assert.ok(guardFn.includes(`mapFrame.classList.toggle("is-interactive", active)`));
      assert.ok(guardFn.includes(`interactBtn.setAttribute("aria-pressed", active ? "true" : "false")`));
      assert.ok(guardFn.includes(`document.addEventListener("click", handleOutsideInteraction)`));
      assert.ok(guardFn.includes(`document.addEventListener("touchstart", handleOutsideInteraction`));
      assert.ok(mainJs.includes("initLocationMapGuard();"), "DOMContentLoaded must invoke initLocationMapGuard()");

      // Dynamic execution test of initLocationMapGuard()
      const frameClasses = new Set();
      const btnAttrs = new Map([["aria-pressed", "false"]]);
      const btnListeners = new Map();
      const docListeners = new Map();

      class FakeNode {}
      const insideChild = new FakeNode();
      const outsideTarget = new FakeNode();

      const mockMapFrame = Object.assign(new FakeNode(), {
        classList: {
          toggle(name, force) {
            if (force) frameClasses.add(name);
            else frameClasses.delete(name);
          },
          contains(name) {
            return frameClasses.has(name);
          },
        },
        contains(target) {
          return target === mockMapFrame || target === insideChild;
        },
      });
      const mockInteractBtn = Object.assign(new FakeNode(), {
        setAttribute(k, v) {
          btnAttrs.set(k, String(v));
        },
        addEventListener(type, fn) {
          btnListeners.set(type, fn);
        },
      });
      const mockDocument = {
        getElementById(id) {
          if (id === "officeMapFrame") return mockMapFrame;
          if (id === "mapInteractBtn") return mockInteractBtn;
          return null;
        },
        addEventListener(type, fn) {
          if (!docListeners.has(type)) docListeners.set(type, []);
          docListeners.get(type).push(fn);
        },
      };

      const runGuard = new Function("document", "Node", `${guardFn}; return initLocationMapGuard;`)(
        mockDocument,
        FakeNode
      );
      runGuard();

      // Click activates interactive mode
      let stopped = false;
      btnListeners.get("click")({ stopPropagation() { stopped = true; } });
      assert.equal(stopped, true);
      assert.equal(mockMapFrame.classList.contains("is-interactive"), true);
      assert.equal(btnAttrs.get("aria-pressed"), "true");

      // Inside click does NOT deactivate
      for (const fn of docListeners.get("click") || []) fn({ target: insideChild });
      assert.equal(mockMapFrame.classList.contains("is-interactive"), true);

      // Outside click deactivates
      for (const fn of docListeners.get("click") || []) fn({ target: outsideTarget });
      assert.equal(mockMapFrame.classList.contains("is-interactive"), false);
      assert.equal(btnAttrs.get("aria-pressed"), "false");

      // Re-activate then outside touchstart deactivates
      btnListeners.get("click")({ stopPropagation() {} });
      assert.equal(mockMapFrame.classList.contains("is-interactive"), true);
      for (const fn of docListeners.get("touchstart") || []) fn({ target: outsideTarget });
      assert.equal(mockMapFrame.classList.contains("is-interactive"), false);
      assert.equal(btnAttrs.get("aria-pressed"), "false");
    });

    it("verifies payment-plan copy across decision points & all 4 languages, 7th FAQ (#faq-ans-7), 4th reassurance cue, and zero invented pricing ($)", () => {
      // Zero legacy 20261130h cache-bust tokens remain
      assert.ok(!html.includes("20261130h"), "Legacy cache-bust 20261130h must not remain in index.html");
      assert.ok(!mainJs.includes("20261130h"), "Legacy cache-bust 20261130h must not remain in scripts/main.js");

      // Zero invented pricing ($) in index.html or scripts/i18n.js
      assert.ok(!html.includes("$"), "index.html must not contain invented $ pricing");
      assert.ok(!i18nSrc.includes("$"), "scripts/i18n.js must not contain invented $ pricing");

      // HTML key decision points include payment plans copy
      const htmlChecks = [
        [
          "process.s1Body",
          /<p[^>]*data-i18n="process\.s1Body">([\s\S]*?)<\/p>/,
          [/fees and payment plans/i],
        ],
        [
          "attorneys.deliverables.turnaroundDesc",
          /<p[^>]*data-i18n="attorneys\.deliverables\.turnaroundDesc">([\s\S]*?)<\/p>/,
          [/payment plans available for clients/i],
        ],
        [
          "faq.items.0.a",
          /<p[^>]*data-i18n="faq\.items\.0\.a">([\s\S]*?)<\/p>/,
          [/payment plans/i, /one 3-hour session/i, /2 sessions of 1 hour and 30 minutes each/i],
        ],
        [
          "faq.items.6.q",
          /<span[^>]*data-i18n="faq\.items\.6\.q">([\s\S]*?)<\/span>/,
          [/payment plans/i],
        ],
        [
          "faq.items.6.a",
          /<p[^>]*data-i18n="faq\.items\.6\.a">([\s\S]*?)<\/p>/,
          [/offer payment plans/i, /free 15-minute phone consultation/i],
        ],
        [
          "contact.cue4",
          /<span[^>]*data-i18n="contact\.cue4">([\s\S]*?)<\/span>/,
          [/payment plans available/i],
        ],
      ];

      for (const [key, regex, patterns] of htmlChecks) {
        const match = html.match(regex);
        assert.ok(match, `Missing ${key} in index.html`);
        const normalized = match[1].replace(/\s+/g, " ").trim();
        for (const pattern of patterns) {
          assert.match(normalized, pattern, `Expected ${key} in index.html to match ${pattern}`);
        }
      }

      // 7th FAQ item (#faq-ans-7) and all 7 .faq-item elements wired cleanly
      const faqSectionMatch = html.match(/<section[^>]*id="faq"[\s\S]*?<\/section>/);
      assert.ok(faqSectionMatch, "Missing #faq section");
      const faqHtml = faqSectionMatch[0];
      assert.equal([...faqHtml.matchAll(/class="faq-item"/g)].length, 7, "Expected 7 .faq-item elements");
      assert.equal([...faqHtml.matchAll(/class="faq-trigger"/g)].length, 7, "Expected 7 .faq-trigger buttons");
      assert.match(
        faqHtml,
        /<button[^>]*class="faq-trigger"[^>]*aria-expanded="false"[^>]*aria-controls="faq-ans-7"[^>]*>/
      );
      assert.match(faqHtml, /<div\s+class="faq-answer"\s+id="faq-ans-7"\s+hidden>/);

      // initFaqAccordion() queries .faq-trigger dynamically
      const faqFnMatch = mainJs.match(/function initFaqAccordion\(\)\s*\{[\s\S]*?\n\}/);
      assert.ok(faqFnMatch, "Missing initFaqAccordion() in scripts/main.js");
      assert.ok(faqFnMatch[0].includes(`document.querySelectorAll(".faq-trigger")`), "initFaqAccordion must query .faq-trigger dynamically");

      // 4th reassurance cue inside .reassurance-strip with checkmark SVG
      const reassuranceMatch = html.match(/<div class="reassurance-strip">([\s\S]*?)<\/div>\s*<\/div>\s*<!-- Right Pane/);
      assert.ok(reassuranceMatch, "Missing .reassurance-strip block");
      assert.equal([...reassuranceMatch[1].matchAll(/class="reassurance-item"/g)].length, 4, "Expected 4 .reassurance-item elements");
      assert.match(
        reassuranceMatch[1],
        /<div class="reassurance-item">\s*<svg[\s\S]*?<path d="M20 6 9 17l-5-5"\s*\/>\s*<\/svg>\s*<span data-i18n="contact\.cue4">/
      );

      // Payment-plan copy across all 4 locales (en, fr, ht, es)
      const paymentTerms = {
        en: /payment plan/i,
        fr: /plans? de paiement|options de paiement/i,
        ht: /plan peman/i,
        es: /planes? de pago|plan de pago/i,
      };
      for (const lang of ["en", "fr", "ht", "es"]) {
        const dict = I18N_DICTIONARIES[lang];
        const entries = [
          ["process.s1Body", dict?.process?.s1Body],
          ["attorneys.deliverables.turnaroundDesc", dict?.attorneys?.deliverables?.turnaroundDesc],
          ["faq.items.0.a", dict?.faq?.items?.[0]?.a],
          ["faq.items.6.q", dict?.faq?.items?.[6]?.q],
          ["faq.items.6.a", dict?.faq?.items?.[6]?.a],
          ["contact.cue4", dict?.contact?.cue4],
        ];
        assert.equal(dict?.faq?.items?.length, 7, `Expected 7 FAQ items for ${lang}`);
        for (const [key, val] of entries) {
          assert.equal(typeof val, "string", `Missing ${key} for ${lang}`);
          assert.ok(val.trim().length > 0, `Empty ${key} for ${lang}`);
          assert.match(val, paymentTerms[lang], `${lang}.${key} must mention payment plans`);
        }
      }
    });

    it("verifies hero micki-picture.webp (4/3) vs #our-team founder micki-picture2.jpeg (4/5), zero inline styles, Open Graph metadata, 20261201d cache-bust, and editorial polish CSS", () => {
      // Zero legacy 20261130i, 20261201a, 20261201b, or 20261201c cache-bust remnants
      for (const legacyToken of ["20261130i", "20261201a", "20261201b", "20261201c"]) {
        assert.ok(!html.includes(legacyToken), `Legacy cache-bust ${legacyToken} must not remain in index.html`);
        assert.ok(!mainJs.includes(legacyToken), `Legacy cache-bust ${legacyToken} must not remain in scripts/main.js`);
        assert.ok(!i18nSrc.includes(legacyToken), `Legacy cache-bust ${legacyToken} must not remain in scripts/i18n.js`);
        assert.ok(!apiClientSrc.includes(legacyToken), `Legacy cache-bust ${legacyToken} must not remain in scripts/api-client.js`);
      }

      // Hero portrait displays studio micki-picture.webp (750x560, eager, high fetchpriority, max-width: 540px, default 4/3 aspect-ratio)
      const heroSectionMatch = html.match(/<section[^>]*id="top"[\s\S]*?<\/section>/);
      assert.ok(heroSectionMatch, "Missing #top hero section");
      const heroHtml = heroSectionMatch[0];
      assert.match(
        heroHtml,
        /<div class="hero-visual">[\s\S]*?<img[^>]*src="images\/micki-picture\.webp"[^>]*width="750"[^>]*height="560"[^>]*loading="eager"[^>]*decoding="async"[^>]*fetchpriority="high"/
      );
      assert.ok(!heroHtml.includes("micki-picture2.jpeg"), "Hero must not reference micki-picture2.jpeg");

      assert.match(mainCss, /\.hero-visual\s*\{[^}]*max-width:\s*540px;/);
      assert.ok(
        !/\.hero-visual\s+\.portrait-frame\s*\{[^}]*aspect-ratio:\s*4\s*\/\s*5;/.test(mainCss),
        ".hero-visual .portrait-frame must not override aspect-ratio to 4 / 5"
      );
      assert.match(mainCss, /\.portrait-frame\s*\{[^}]*aspect-ratio:\s*4\s*\/\s*3;/);

      // #our-team Founder Spotlight uses micki-picture2.jpeg (320x400, 4/5, max-width: 380px, object-position: center 20%)
      // while Associate Evaluators keep 750x560 4/3 studio portraits (leyla-picture.webp, nikeya-picture.webp)
      const teamSectionMatch = html.match(/<section[^>]*id="our-team"[\s\S]*?<\/section>/);
      assert.ok(teamSectionMatch, "Missing #our-team section");
      const teamHtml = teamSectionMatch[0];
      const founderMatch = teamHtml.match(/<article class="founder-spotlight[^"]*">[\s\S]*?<\/article>/);
      assert.ok(founderMatch, "Missing .founder-spotlight article in #our-team");
      const founderHtml = founderMatch[0];
      assert.match(
        founderHtml,
        /<div class="founder-portrait-wrap">[\s\S]*?<img[^>]*src="images\/micki-picture2\.jpeg"[^>]*width="320"[^>]*height="400"[^>]*loading="lazy"[^>]*decoding="async"/
      );
      assert.ok(!founderHtml.includes("micki-picture.webp"), "Founder spotlight must not reference micki-picture.webp");
      assert.ok(!teamHtml.includes("micki-picture.webp"), "#our-team must not reference micki-picture.webp");

      assert.match(
        teamHtml,
        /<img[^>]*src="images\/leyla-picture\.webp"[^>]*width="750"[^>]*height="560"/
      );
      assert.match(
        teamHtml,
        /<img[^>]*src="images\/nikeya-picture\.webp"[^>]*width="750"[^>]*height="560"/
      );

      assert.match(mainCss, /\.founder-portrait-wrap\s*\{[^}]*max-width:\s*380px;[^}]*width:\s*100%;/);
      assert.match(mainCss, /\.founder-portrait-wrap\s+\.portrait-frame\s*\{[^}]*aspect-ratio:\s*4\s*\/\s*5;/);
      assert.match(mainCss, /\.founder-portrait-wrap\s+\.portrait-frame\s+img\s*\{[^}]*object-position:\s*center\s+20%;/);

      // Zero inline style="..." attributes in index.html
      assert.ok(!/\sstyle\s*=\s*["']/i.test(html), "index.html must contain zero inline style attributes");

      // Open Graph & Twitter Card metadata
      assert.match(html, /<meta\s+property="og:type"\s+content="website"\s*\/>/);
      assert.match(html, /<meta\s+property="og:title"\s+content="Carver Pathways Evaluations[^"]+"\s*\/>/);
      assert.match(html, /<meta\s+property="og:description"\s+content="[^"]+"\s*\/>/);
      assert.match(html, /<meta\s+property="og:image"\s+content="images\/micki-picture\.webp"\s*\/>/);
      assert.match(html, /<meta\s+name="twitter:card"\s+content="summary_large_image"\s*\/>/);

      // Scrolled compact header (82px header & 62px .brand-badge on >=768px)
      assert.match(
        mainCss,
        /@media\s*\(min-width:\s*768px\)\s*\{[\s\S]*?\.site-header\.is-scrolled\s*\{\s*height:\s*82px;\s*\}/
      );
      assert.match(
        mainCss,
        /@media\s*\(min-width:\s*768px\)\s*\{\s*\.site-header\.is-scrolled\s+\.brand-badge\s*\{[^}]*width:\s*62px;[^}]*height:\s*62px;/
      );

      // Editorial polish rules
      assert.match(mainCss, /\.eyebrow::before\s*\{[^}]*content:\s*"";[^}]*width:\s*20px;[^}]*height:\s*1px;/);
      assert.match(
        mainCss,
        /\.botanical-accent\s*\{[^}]*position:\s*absolute;[^}]*pointer-events:\s*none;[^}]*user-select:\s*none;/
      );
      assert.match(
        mainCss,
        /\.botanical-hero\s*\{[^}]*top:\s*-8px;[^}]*right:\s*-8px;[^}]*transform:\s*scaleY\(-1\);/
      );
      assert.match(
        mainCss,
        /\.botanical-footer\s*\{[^}]*right:\s*-8px;[^}]*bottom:\s*-14px;[^}]*opacity:\s*0\.11;/
      );
      assert.match(
        mainCss,
        /\.botanical-attorneys\s*\{[^}]*left:\s*-10px;[^}]*bottom:\s*-14px;[^}]*transform:\s*scaleX\(-1\);/
      );
      for (const botanicalClass of ["botanical-hero", "botanical-attorneys", "botanical-footer"]) {
        const svgMatch = html.match(
          new RegExp(`<svg[^>]*class="botanical-accent ${botanicalClass}"[^>]*>[\\s\\S]*?<\\/svg>`)
        );
        assert.ok(svgMatch, `Missing botanical SVG .${botanicalClass} in index.html`);
        const svgBlock = svgMatch[0];
        assert.ok(svgBlock.includes(`viewBox="0 0 368 320"`), `${botanicalClass} must use viewBox="0 0 368 320"`);
        assert.ok(svgBlock.includes(`aria-hidden="true"`), `${botanicalClass} must use aria-hidden="true"`);
        assert.ok(svgBlock.includes(`stroke-width="1.15"`), `${botanicalClass} must use stroke-width="1.15"`);
        assert.ok(svgBlock.includes(`stroke-linecap="round"`), `${botanicalClass} must use stroke-linecap="round"`);
        assert.ok(svgBlock.includes(`stroke-linejoin="round"`), `${botanicalClass} must use stroke-linejoin="round"`);
        assert.ok(
          /<g\s+stroke-width="0\.75"\s+opacity="0\.65">/.test(svgBlock),
          `${botanicalClass} must include fine midrib veins (<g stroke-width="0.75" opacity="0.65">)`
        );
      }

      // Expanded Sprig B companion botanicals across #process, #evaluations, #our-team, and #contact
      assert.match(
        mainCss,
        /#process,\s*#evaluations,\s*#our-team,\s*#contact\s*\{\s*overflow:\s*hidden;\s*\}/
      );
      assert.match(
        mainCss,
        /#process\s+\.container,\s*#evaluations\s+\.container,\s*#our-team\s+\.container,\s*#contact\s+\.container\s*\{\s*position:\s*relative;\s*z-index:\s*1;\s*\}/
      );
      const sectionRuleMatch = mainCss.match(/\.section\s*\{[^}]+\}/);
      assert.ok(sectionRuleMatch, "Missing base .section rule in styles/main.css");
      assert.ok(!/overflow\s*:\s*hidden/.test(sectionRuleMatch[0]), ".section must not set overflow: hidden");
      assert.ok(!/#why-it-matters[^{]*\{[^}]*overflow:\s*hidden/.test(mainCss), "#why-it-matters must not have overflow: hidden so .sticky-column stays sticky");
      assert.ok(!/#faq[^{]*\{[^}]*overflow:\s*hidden/.test(mainCss), "#faq must not have overflow: hidden so .sticky-column stays sticky");

      assert.match(
        mainCss,
        /\.botanical-process\s*\{[^}]*top:\s*6px;[^}]*left:\s*-14px;[^}]*width:\s*210px;/
      );
      assert.match(
        mainCss,
        /\.botanical-evaluations\s*\{[^}]*top:\s*8px;[^}]*right:\s*-14px;[^}]*width:\s*200px;[^}]*transform:\s*scaleX\(-1\);/
      );
      assert.match(
        mainCss,
        /\.botanical-team\s*\{[^}]*top:\s*8px;[^}]*right:\s*-14px;[^}]*width:\s*200px;[^}]*transform:\s*scaleX\(-1\);/
      );
      assert.match(
        mainCss,
        /\.botanical-contact\s*\{[^}]*top:\s*4px;[^}]*left:\s*-14px;[^}]*width:\s*200px;/
      );

      for (const [sectionId, botanicalClass] of [
        ["process", "botanical-process"],
        ["evaluations", "botanical-evaluations"],
        ["our-team", "botanical-team"],
        ["contact", "botanical-contact"],
      ]) {
        const secMatch = html.match(new RegExp(`<section[^>]*id="${sectionId}"[\\s\\S]*?<\\/section>`));
        assert.ok(secMatch, `Missing #${sectionId} section`);
        const svgMatch = secMatch[0].match(
          new RegExp(`<svg[^>]*class="botanical-accent ${botanicalClass}"[^>]*>[\\s\\S]*?<\\/svg>`)
        );
        assert.ok(svgMatch, `Missing botanical SVG .${botanicalClass} inside #${sectionId}`);
        const svgBlock = svgMatch[0];
        assert.ok(svgBlock.includes(`viewBox="0 0 380 210"`), `${botanicalClass} must use viewBox="0 0 380 210"`);
        assert.ok(svgBlock.includes(`aria-hidden="true"`), `${botanicalClass} must use aria-hidden="true"`);
        assert.ok(svgBlock.includes(`stroke-width="1.15"`), `${botanicalClass} must use stroke-width="1.15"`);
        assert.ok(svgBlock.includes(`stroke-linecap="round"`), `${botanicalClass} must use stroke-linecap="round"`);
        assert.ok(svgBlock.includes(`stroke-linejoin="round"`), `${botanicalClass} must use stroke-linejoin="round"`);
        assert.ok(
          /<g\s+stroke-width="0\.75"\s+opacity="0\.65">/.test(svgBlock),
          `${botanicalClass} must include fine midrib veins (<g stroke-width="0.75" opacity="0.65">)`
        );
      }
      assert.match(
        mainCss,
        /\.contact-method-item\s*\{[^}]*background-color:\s*transparent;[^}]*border:\s*0;[^}]*border-bottom:\s*1px\s+solid\s+var\(--border-subtle\);/
      );
      assert.match(
        mainCss,
        /a\.contact-method-item:hover\s*\{[^}]*background-color:\s*var\(--bg-surface\);[^}]*border-bottom-color:\s*var\(--border-strong\);/
      );
      assert.match(
        mainCss,
        /\.location-map-iframe\s*\{[^}]*filter:\s*saturate\(0\.86\)\s*sepia\(0\.08\)\s*contrast\(0\.98\);/
      );
      assert.match(
        mainCss,
        /\.location-map-frame\.is-interactive\s+\.location-map-iframe\s*\{\s*filter:\s*none;\s*\}/
      );
      assert.match(
        mainCss,
        /\.form-select\s*\{[^}]*appearance:\s*none;[^}]*data:image\/svg\+xml[^}]*padding-right:\s*42px;/
      );
      assert.match(
        mainCss,
        /\.checkbox-row-light\s*\{[^}]*border-color:\s*var\(--border-subtle\);[^}]*background-color:\s*var\(--bg-canvas\);/
      );
      assert.match(mainCss, /\.checkbox-row-light\s+span\s*\{\s*color:\s*var\(--text-primary\);\s*\}/);
      assert.match(
        mainCss,
        /\.checkbox-row-light\s+input\[type="checkbox"\]\s*\{\s*accent-color:\s*var\(--brand-primary\);\s*\}/
      );
      assert.match(mainCss, /\.expedited-callout\s*\{[^}]*border-left:\s*4px\s+solid\s+var\(--brand-accent\);/);
      assert.match(
        mainCss,
        /@media\s*\(min-width:\s*900px\)\s*\{\s*\.eval-trigger\[aria-expanded="true"\]::after\s*\{/
      );

      // calmRevealFade & prefers-reduced-motion guard
      assert.match(mainCss, /@keyframes\s+calmRevealFade\s*\{/);
      assert.match(
        mainCss,
        /\.eval-panel:not\(\[hidden\]\),\s*\.form-grid:not\(\[hidden\]\),\s*\.form-field\[id\]:not\(\[hidden\]\)\s*\{\s*animation:\s*calmRevealFade/
      );
      assert.match(
        mainCss,
        /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?\.eval-panel:not\(\[hidden\]\),\s*\.form-grid:not\(\[hidden\]\),\s*\.form-field\[id\]:not\(\[hidden\]\)\s*\{\s*animation:\s*none;\s*\}/
      );
    });
  });

  describe("5. WCAG AA / AAA Contrast Verification", () => {
    it("verifies all defined token & UI color pairs meet WCAG AA (>=4.5:1) / AAA (>=7.0:1)", () => {
      const checks = [
        ["Primary text on Warm Alabaster", "#1C2422", "#FAF7F2", 7.0],
        ["Primary text on Soft Parchment", "#1C2422", "#F2ECE1", 7.0],
        ["Primary text on Pure Paper", "#1C2422", "#FFFFFF", 7.0],
        ["Secondary text on Warm Alabaster", "#4A5552", "#FAF7F2", 7.0],
        ["Secondary text on Soft Parchment", "#4A5552", "#F2ECE1", 4.5],
        ["Muted text on Warm Alabaster", "#626E6A", "#FAF7F2", 4.5],
        ["Muted text on Soft Parchment", "#626E6A", "#F2ECE1", 4.5],
        ["Muted text on Pure Paper", "#626E6A", "#FFFFFF", 4.5],
        ["Brand primary on Warm Alabaster", "#1E3A34", "#FAF7F2", 7.0],
        ["Brand primary on Mist Sage pill", "#1E3A34", "#E5EFEA", 7.0],
        ["Warm Clay on Warm Alabaster", "#9E513B", "#FAF7F2", 4.5],
        ["Warm Clay on Soft Parchment", "#9E513B", "#F2ECE1", 4.5],
        ["Warm Clay on Pure Paper", "#9E513B", "#FFFFFF", 4.5],
        ["Button primary text", "#FAF7F2", "#1E3A34", 7.0],
        ["Button primary hover text", "#FAF7F2", "#142824", 7.0],
        ["Button on dark", "#182E29", "#FAF7F2", 7.0],
        ["Warm Ivory on Sanctuary Pine", "#F5F1E9", "#182E29", 7.0],
        ["Soft Mist on Sanctuary Pine", "#B8C4BF", "#182E29", 7.0],
        ["Soft Mist on Dark Card", "#B8C4BF", "#203B34", 4.5],
        ["Sand Gold on Sanctuary Pine", "#D9B89C", "#182E29", 7.0],
        ["Sand Gold on Dark Card", "#D9B89C", "#203B34", 4.5],
        ["Light error text on Pure Paper", "#832917", "#FFFFFF", 7.0],
        ["Light error text on error bg", "#832917", "#FCF1EE", 7.0],
        ["Light success text on success bg", "#142824", "#E5EFEA", 7.0],
        ["Dark field error on Dark Card", "#FFD2C7", "#203B34", 7.0],
        ["Dark status error box", "#FFE4DD", "#3D1F1A", 7.0],
        ["Dark status success box", "#1C2422", "#FAF7F2", 7.0],
      ];

      for (const [label, fg, bg, minRatio] of checks) {
        const ratio = contrastRatio(fg, bg);
        assert.ok(ratio >= minRatio, `${label} contrast ${ratio.toFixed(2)}:1 < ${minRatio}:1`);
      }

      const hipaaDarkBg = blendRgba([255, 255, 255], 0.06, hexToRgb("#203B34"));
      assert.ok(contrastRatio("#B8C4BF", hipaaDarkBg) >= 4.5);

      // Section 7 "What Attorneys Receive" deliverable item text & icon contrast inside .attorney-referral-card (#203B34)
      assert.ok(contrastRatio("#F5F1E9", "#203B34") >= 7.0, "Deliverable title contrast < 7.0:1");
      assert.ok(contrastRatio("#B8C4BF", "#203B34") >= 4.5, "Deliverable desc contrast < 4.5:1");
      const deliverableIconBg = blendRgba(hexToRgb("#D9B89C"), 0.14, hexToRgb("#203B34"));
      assert.ok(
        contrastRatio("#D9B89C", deliverableIconBg) >= 4.5,
        "Deliverable icon contrast < 4.5:1"
      );
      assert.ok(contrastRatio("#182E29", "#FAF7F2") >= 7.0, "Summary CTA button contrast < 7.0:1");
      assert.ok(contrastRatio("#182E29", "#E5EFEA") >= 7.0, "Summary CTA button hover contrast < 7.0:1");

      const darkInputBg = blendRgba(hexToRgb("#FAF7F2"), 0.96, hexToRgb("#203B34"));
      assert.ok(contrastRatio("#1C2422", darkInputBg) >= 7.0);

      // ::placeholder (#626E6A) WCAG AA (>= 4.5:1) across light, focus, invalid, and dark-section inputs
      for (const [label, bg] of [
        ["Placeholder on light input (#FAF7F2)", "#FAF7F2"],
        ["Placeholder on focused input (#FFFFFF)", "#FFFFFF"],
        ["Placeholder on invalid input (#FCF1EE)", "#FCF1EE"],
        ["Placeholder on dark card input", darkInputBg],
      ]) {
        const ratio = contrastRatio("#626E6A", bg);
        assert.ok(ratio >= 4.5, `${label} contrast ${ratio.toFixed(2)}:1 < 4.5:1`);
      }
    });
  });
});
