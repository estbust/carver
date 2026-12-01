import assert from "node:assert/strict";
import fs from "node:fs/promises";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";

import {
  APPOINTMENT_PREFERENCES,
  EVALUATION_TYPES,
  PREFERRED_LANGUAGES,
  URGENCY_LEVELS,
  sanitizeString,
  validateAttorneyReferralPayload,
  validateConsultationPayload,
} from "../backend/validators.js";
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

describe("Carver Pathways Evaluations Backend", () => {
  let tempDir;
  let dataFile;
  let server;
  let port;

  before(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "carver-pathways-test-"));
    dataFile = path.join(tempDir, "submissions.json");
    server = createAppServer({ dataFile });

    await new Promise((resolve) => {
      server.listen(0, "127.0.0.1", () => {
        const addr = server.address();
        port = addr.port;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  describe("Validators & Sanitization", () => {
    it("exports required domain enums", () => {
      assert.deepEqual(EVALUATION_TYPES, [
        "extreme-hardship",
        "asylum",
        "vawa",
        "u-visa",
        "t-visa",
        "not-sure",
      ]);
      assert.deepEqual(PREFERRED_LANGUAGES, ["en", "fr", "ht", "es", "other"]);
      assert.deepEqual(URGENCY_LEVELS, [
        "standard",
        "expedited",
        "upcoming-deadline",
        "flexible",
      ]);
      assert.deepEqual(APPOINTMENT_PREFERENCES, [
        "either",
        "in-person",
        "virtual",
      ]);
    });

    it("sanitizes control characters and collapses excessive whitespace", () => {
      assert.equal(
        sanitizeString("  Jean\u0000   Baptiste\t\n  Pierre  "),
        "Jean Baptiste Pierre"
      );
    });

    it("validates and defaults consultation fields cleanly", () => {
      const result = validateConsultationPayload({
        fullName: "  Marie   Laurent ",
        contact: "Marie.Laurent@Example.COM",
      });
      assert.equal(result.valid, true);
      assert.equal(result.data.fullName, "Marie Laurent");
      assert.equal(result.data.contact, "marie.laurent@example.com");
      assert.equal(result.data.contactType, "email");
      assert.equal(result.data.evaluationType, "not-sure");
      assert.equal(result.data.preferredLanguage, "en");
      assert.equal(result.data.urgency, "standard");
      assert.equal(result.data.appointmentPreference, "either");
    });

    it("rejects invalid consultation calendar dates", () => {
      const result = validateConsultationPayload({
        fullName: "Elena Cruz",
        contact: "(475) 277-2906",
        deadlineDate: "2026-02-30",
      });
      assert.equal(result.valid, false);
      assert.ok(result.fieldErrors.deadlineDate);
    });

    it("coerces attorney referral expeditedRequested flag safely", () => {
      const result = validateAttorneyReferralPayload({
        attorneyName: "Sophia Alvarez",
        attorneyEmail: "salvarez@lawfirm.com",
        clientInitials: "M.R.",
        expeditedRequested: "true",
      });
      assert.equal(result.valid, true);
      assert.equal(result.data.expeditedRequested, true);
      assert.equal(result.data.evaluationType, "multiple-or-unsure");
      assert.equal(result.data.clientLanguageOther, "");
    });

    it("validates optional clientLanguageOther in attorney referrals (<= 60 chars, > 60 chars, non-string)", () => {
      const valid = validateAttorneyReferralPayload({
        attorneyName: "Sophia Alvarez",
        attorneyEmail: "salvarez@lawfirm.com",
        clientInitials: "M.R.",
        clientLanguage: "other",
        clientLanguageOther: "  Tigrinya  ",
      });
      assert.equal(valid.valid, true);
      assert.equal(valid.data.clientLanguageOther, "Tigrinya");

      const boundary = validateAttorneyReferralPayload({
        attorneyName: "Sophia Alvarez",
        attorneyEmail: "salvarez@lawfirm.com",
        clientInitials: "M.R.",
        clientLanguage: "other",
        clientLanguageOther: "L".repeat(60),
      });
      assert.equal(boundary.valid, true);
      assert.equal(boundary.data.clientLanguageOther.length, 60);

      const tooLong = validateAttorneyReferralPayload({
        attorneyName: "Sophia Alvarez",
        attorneyEmail: "salvarez@lawfirm.com",
        clientInitials: "M.R.",
        clientLanguage: "other",
        clientLanguageOther: "L".repeat(61),
      });
      assert.equal(tooLong.valid, false);
      assert.equal(
        tooLong.fieldErrors.clientLanguageOther,
        "Other language description must be 60 characters or fewer."
      );
      assert.equal(
        tooLong.fieldErrorCodes.clientLanguageOther,
        "language_other_too_long"
      );

      const nonString = validateAttorneyReferralPayload({
        attorneyName: "Sophia Alvarez",
        attorneyEmail: "salvarez@lawfirm.com",
        clientInitials: "M.R.",
        clientLanguage: "other",
        clientLanguageOther: 12345,
      });
      assert.equal(nonString.valid, false);
      assert.equal(
        nonString.fieldErrors.clientLanguageOther,
        "Preferred language note must be text."
      );
      assert.equal(
        nonString.fieldErrorCodes.clientLanguageOther,
        "invalid_language_other"
      );
    });
  });

  describe("GET /api/health", () => {
    it("returns 200 healthy status with security headers", async () => {
      const res = await requestRaw({ port, method: "GET", path: "/api/health" });
      assert.equal(res.statusCode, 200);
      assert.equal(res.headers["x-content-type-options"], "nosniff");
      assert.equal(res.headers["x-frame-options"], "SAMEORIGIN");
      assert.equal(
        res.headers["referrer-policy"],
        "strict-origin-when-cross-origin"
      );

      const body = JSON.parse(res.text);
      assert.equal(body.ok, true);
      assert.equal(body.service, "carver-pathways-evaluations");
      assert.equal(body.status, "healthy");
      assert.ok(Date.parse(body.timestamp));
    });
  });

  describe("POST /api/consultations", () => {
    it("persists a valid consultation with email contact and returns 201", async () => {
      const res = await postJson(port, "/api/consultations", {
        fullName: "Lucie Moreau",
        contact: "Lucie.Moreau@example.org",
        evaluationType: "asylum",
        preferredLanguage: "fr",
        urgency: "upcoming-deadline",
        deadlineDate: "2026-12-15",
        appointmentPreference: "virtual",
        schedulingNote: "Available weekday mornings after 10am.",
      });

      assert.equal(res.statusCode, 201);
      assert.equal(res.json.ok, true);
      assert.match(res.json.data.referenceId, /^CPE-C-\d{8}-[0-9A-F]{4}$/);
      assert.equal(res.json.data.type, "consultation");
      assert.equal(res.json.data.estimatedResponse, "Within 1 business day");
      assert.equal(res.json.data.summary.contactType, "email");
      assert.equal(res.json.data.summary.evaluationType, "asylum");

      const mailtoHref = res.json.data.mailtoBackupHref;
      assert.ok(mailtoHref.startsWith("mailto:mickicarver@carverpathways.com?"));
      const decodedMailto = decodeURIComponent(mailtoHref);
      assert.ok(decodedMailto.includes(res.json.data.referenceId));
      assert.ok(decodedMailto.includes("Name: Lucie Moreau"));
      assert.ok(decodedMailto.includes("Contact: lucie.moreau@example.org"));
      assert.ok(decodedMailto.includes("Evaluation Type: Asylum"));
      assert.ok(decodedMailto.includes("Preferred Language: French"));
      assert.ok(decodedMailto.includes("Target Deadline: 2026-12-15"));
      assert.match(decodedMailto, /clinical history/i);
      assert.ok(!decodedMailto.includes("weekday mornings"));

      const persisted = JSON.parse(await fs.readFile(dataFile, "utf8"));
      const saved = persisted.consultations.find(
        (c) => c.referenceId === res.json.data.referenceId
      );
      assert.ok(saved);
      assert.equal(saved.contact, "lucie.moreau@example.org");
      assert.equal(saved.contactType, "email");
    });

    it("persists a valid consultation with phone contact and returns 201", async () => {
      const res = await postJson(port, "/api/consultations", {
        fullName: "Jean-Marc Joseph",
        contact: "(475) 277-2906",
        evaluationType: "extreme-hardship",
        preferredLanguage: "ht",
        appointmentPreference: "in-person",
      });

      assert.equal(res.statusCode, 201);
      assert.equal(res.json.ok, true);
      assert.equal(res.json.data.summary.contactType, "phone");

      const persisted = JSON.parse(await fs.readFile(dataFile, "utf8"));
      const saved = persisted.consultations.find(
        (c) => c.referenceId === res.json.data.referenceId
      );
      assert.ok(saved);
      assert.equal(saved.contact, "(475) 277-2906");
      assert.equal(saved.contactType, "phone");
    });

    it("rejects invalid consultation payloads with 400 and fieldErrors", async () => {
      const res = await postJson(port, "/api/consultations", {
        fullName: "A",
        contact: "12345",
        evaluationType: "unknown-visa",
        preferredLanguage: "de",
        urgency: "super-fast",
        appointmentPreference: "phone-only",
        schedulingNote: "x".repeat(241),
      });

      assert.equal(res.statusCode, 400);
      assert.equal(res.json.ok, false);
      assert.equal(res.json.errorCode, "validation_failed");
      assert.ok(res.json.fieldErrors.fullName);
      assert.ok(res.json.fieldErrors.contact);
      assert.ok(res.json.fieldErrors.evaluationType);
      assert.ok(res.json.fieldErrors.preferredLanguage);
      assert.ok(res.json.fieldErrors.urgency);
      assert.ok(res.json.fieldErrors.appointmentPreference);
      assert.match(res.json.fieldErrors.schedulingNote, /240/);
      assert.match(res.json.fieldErrors.schedulingNote, /clinical history/i);

      assert.deepEqual(res.json.fieldErrorCodes, {
        fullName: "invalid_full_name",
        contact: "invalid_contact_format",
        evaluationType: "unsupported_evaluation_type",
        preferredLanguage: "unsupported_preferred_language",
        urgency: "unsupported_urgency",
        appointmentPreference: "unsupported_appointment_preference",
        schedulingNote: "scheduling_note_too_long",
      });
    });
  });

  describe("POST /api/attorney-referrals", () => {
    it("persists a valid attorney referral and returns mailtoBackupHref", async () => {
      const res = await postJson(port, "/api/attorney-referrals", {
        attorneyName: "David Chen",
        firmName: "Harbor Immigration Law LLP",
        attorneyEmail: "dchen@harborlaw.example",
        attorneyPhone: "+1 (203) 555-0199",
        clientInitials: "Client #402",
        evaluationType: "vawa",
        clientLanguage: "es",
        expeditedRequested: true,
        courtDeadline: "2026-12-20",
        preferredSetting: "virtual",
        referralNote: "Please email intake link to paralegal.",
      });

      assert.equal(res.statusCode, 201);
      assert.equal(res.json.ok, true);
      assert.match(res.json.data.referenceId, /^CPE-A-\d{8}-[0-9A-F]{4}$/);
      assert.equal(res.json.data.type, "attorney_referral");
      assert.equal(
        res.json.data.estimatedResponse,
        "Same or next business day for legal referrals"
      );

      const href = res.json.data.mailtoBackupHref;
      assert.ok(href.startsWith("mailto:mickicarver@carverpathways.com?"));
      assert.ok(href.includes(encodeURIComponent(res.json.data.referenceId)));
      assert.ok(href.includes(encodeURIComponent("Client #402")));
      assert.ok(!href.includes("paralegal"));

      const persisted = JSON.parse(await fs.readFile(dataFile, "utf8"));
      const saved = persisted.attorneyReferrals.find(
        (r) => r.referenceId === res.json.data.referenceId
      );
      assert.ok(saved);
      assert.equal(saved.attorneyEmail, "dchen@harborlaw.example");
    });

    it("includes clientLanguageOther in summary and mailtoBackupHref when clientLanguage is other", async () => {
      const res = await postJson(port, "/api/attorney-referrals", {
        attorneyName: "Miriam Solis",
        attorneyEmail: "msolis@justice.example",
        clientInitials: "K.T.",
        clientLanguage: "other",
        clientLanguageOther: "Tigrinya",
      });

      assert.equal(res.statusCode, 201);
      assert.equal(res.json.ok, true);
      assert.equal(res.json.data.summary.clientLanguage, "other");
      assert.equal(res.json.data.summary.clientLanguageOther, "Tigrinya");

      const decodedMailto = decodeURIComponent(res.json.data.mailtoBackupHref);
      assert.ok(decodedMailto.includes("Client Language: Other (Tigrinya)"));
    });

    it("rejects invalid attorney referral payloads with 400, fieldErrors, and fieldErrorCodes", async () => {
      const res = await postJson(port, "/api/attorney-referrals", {
        attorneyName: "",
        attorneyEmail: "not-an-email",
        attorneyPhone: "555-1234",
        clientInitials: "Full Client Name Exceeding Limit",
        clientLanguage: "other",
        clientLanguageOther: "L".repeat(61),
        referralNote: "a".repeat(201),
      });

      assert.equal(res.statusCode, 400);
      assert.equal(res.json.ok, false);
      assert.equal(res.json.errorCode, "validation_failed");
      assert.ok(res.json.fieldErrors.attorneyName);
      assert.ok(res.json.fieldErrors.attorneyEmail);
      assert.ok(res.json.fieldErrors.attorneyPhone);
      assert.ok(res.json.fieldErrors.clientInitials);
      assert.ok(res.json.fieldErrors.clientLanguageOther);
      assert.ok(res.json.fieldErrors.referralNote);

      assert.deepEqual(res.json.fieldErrorCodes, {
        attorneyName: "invalid_attorney_name",
        attorneyEmail: "invalid_attorney_email",
        attorneyPhone: "invalid_attorney_phone_format",
        clientInitials: "client_initials_too_long",
        clientLanguageOther: "language_other_too_long",
        referralNote: "referral_note_too_long",
      });

      const missingInitials = await postJson(port, "/api/attorney-referrals", {
        attorneyName: "Elena Vance",
        attorneyEmail: "evance@law.example",
        clientInitials: "",
      });
      assert.equal(missingInitials.statusCode, 400);
      assert.equal(missingInitials.json.errorCode, "validation_failed");
      assert.ok(missingInitials.json.fieldErrors.clientInitials);
      assert.equal(
        missingInitials.json.fieldErrorCodes.clientInitials,
        "client_initials_required"
      );
    });
  });

  describe("Concurrency & Atomic Storage", () => {
    it("handles 5 simultaneous POST requests without JSON corruption", async () => {
      const beforeStats = await server.storage.getSubmissionStats();

      const requests = [
        postJson(port, "/api/consultations", {
          fullName: "Concurrent Client 1",
          contact: "c1@example.com",
        }),
        postJson(port, "/api/consultations", {
          fullName: "Concurrent Client 2",
          contact: "203-555-0102",
        }),
        postJson(port, "/api/attorney-referrals", {
          attorneyName: "Attorney One",
          attorneyEmail: "a1@firm.example",
          clientInitials: "J.D.",
        }),
        postJson(port, "/api/consultations", {
          fullName: "Concurrent Client 3",
          contact: "c3@example.com",
          evaluationType: "u-visa",
        }),
        postJson(port, "/api/attorney-referrals", {
          attorneyName: "Attorney Two",
          attorneyEmail: "a2@firm.example",
          clientInitials: "A.B.",
          evaluationType: "t-visa",
        }),
      ];

      const responses = await Promise.all(requests);
      for (const response of responses) {
        assert.equal(response.statusCode, 201);
        assert.equal(response.json.ok, true);
      }

      const referenceIds = new Set(
        responses.map((response) => response.json.data.referenceId)
      );
      assert.equal(referenceIds.size, 5);

      const persisted = JSON.parse(await fs.readFile(dataFile, "utf8"));
      const afterStats = await server.storage.getSubmissionStats();
      assert.equal(afterStats.totalSubmissions, beforeStats.totalSubmissions + 5);
      assert.equal(
        persisted.consultations.length + persisted.attorneyReferrals.length,
        afterStats.totalSubmissions
      );
    });
  });

  describe("Security, Static Guardrails & HTTP Protocol Errors", () => {
    it("blocks access to backend, data, config, markdown, and traversal paths", async () => {
      const forbiddenPaths = [
        "/backend/storage.js",
        "/data/submissions.json",
        "/../etc/passwd",
        "/..%2fbackend%2fstorage.js",
        "/styles/../../package.json",
        "/package.json",
        "/server.js",
        "/tests/backend.test.js",
        "/visual_design_guide_redesign_proposal_carver_pathways_evaluations.md",
      ];

      for (const forbiddenPath of forbiddenPaths) {
        const res = await requestRaw({
          port,
          method: "GET",
          path: forbiddenPath,
        });
        assert.equal(
          res.statusCode,
          403,
          `Expected 403 for ${forbiddenPath}, got ${res.statusCode}`
        );
      }
    });

    it("serves allowed public static assets with MIME types and security headers", async () => {
      const res = await requestRaw({
        port,
        method: "GET",
        path: "/images/carver-logo.webp",
      });
      assert.equal(res.statusCode, 200);
      assert.equal(res.headers["content-type"], "image/webp");
      assert.equal(res.headers["x-content-type-options"], "nosniff");
      assert.ok(res.bodyBuffer.length > 0);
    });

    it("serves /favicon.ico mapped to the company WebP logo with security headers", async () => {
      const res = await requestRaw({
        port,
        method: "GET",
        path: "/favicon.ico",
      });
      assert.equal(res.statusCode, 200);
      assert.equal(res.headers["content-type"], "image/webp");
      assert.equal(res.headers["x-content-type-options"], "nosniff");
      assert.equal(res.bodyBuffer.subarray(0, 4).toString("ascii"), "RIFF");
      assert.equal(res.bodyBuffer.subarray(8, 12).toString("ascii"), "WEBP");
    });

    it("returns 405 for wrong HTTP methods on API endpoints", async () => {
      const healthPost = await requestRaw({
        port,
        method: "POST",
        path: "/api/health",
      });
      assert.equal(healthPost.statusCode, 405);
      assert.equal(healthPost.headers.allow, "GET");
      assert.equal(JSON.parse(healthPost.text).errorCode, "method_not_allowed");

      const consultGet = await requestRaw({
        port,
        method: "GET",
        path: "/api/consultations",
      });
      assert.equal(consultGet.statusCode, 405);
      assert.equal(consultGet.headers.allow, "POST");
      assert.equal(JSON.parse(consultGet.text).errorCode, "method_not_allowed");

      const referralGet = await requestRaw({
        port,
        method: "GET",
        path: "/api/attorney-referrals",
      });
      assert.equal(referralGet.statusCode, 405);
      assert.equal(referralGet.headers.allow, "POST");
      assert.equal(JSON.parse(referralGet.text).errorCode, "method_not_allowed");
    });

    it("returns 400 for malformed JSON", async () => {
      const broken = "{broken json";
      const res = await requestRaw({
        port,
        method: "POST",
        path: "/api/consultations",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(broken),
        },
        body: broken,
      });
      assert.equal(res.statusCode, 400);
      const json = JSON.parse(res.text);
      assert.equal(json.ok, false);
      assert.equal(json.errorCode, "invalid_json");
    });

    it("returns 413 for oversized payloads (> 16 KB)", async () => {
      const oversized = JSON.stringify({
        fullName: "Oversized Payload Test",
        contact: "oversized@example.com",
        schedulingNote: "a".repeat(17000),
      });

      const res = await requestRaw({
        port,
        method: "POST",
        path: "/api/consultations",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(oversized),
        },
        body: oversized,
      });
      assert.equal(res.statusCode, 413);
      const json = JSON.parse(res.text);
      assert.equal(json.ok, false);
      assert.equal(json.errorCode, "payload_too_large");
    });
  });
});
