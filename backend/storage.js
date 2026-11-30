import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_DATA_FILE = path.resolve(__dirname, "..", "data", "submissions.json");

function createEmptyStore() {
  return {
    schemaVersion: 1,
    updatedAt: null,
    consultations: [],
    attorneyReferrals: [],
  };
}

function formatUtcYyyymmdd(date) {
  const year = String(date.getUTCFullYear());
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

function generateUniqueReferenceId(kindPrefix, existingIds, date) {
  const datePart = formatUtcYyyymmdd(date);
  for (let attempt = 0; attempt < 16; attempt += 1) {
    const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
    const candidate = `CPE-${kindPrefix}-${datePart}-${suffix}`;
    if (!existingIds.has(candidate)) {
      return candidate;
    }
  }
  const fallbackSuffix = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `CPE-${kindPrefix}-${datePart}-${fallbackSuffix}`;
}

/**
 * Creates a concurrency-safe, atomic JSON file persistence layer for
 * consultations and attorney referrals.
 */
export function createSubmissionStorage(options = {}) {
  const configuredPath =
    options.dataFile || process.env.CARVER_DATA_FILE || DEFAULT_DATA_FILE;
  const dataFile = path.resolve(configuredPath);

  let operationQueue = Promise.resolve();

  function enqueue(task) {
    const run = operationQueue.then(task);
    // Keep the queue alive even if one operation fails.
    operationQueue = run.catch(() => {});
    return run;
  }

  async function readStore() {
    try {
      const raw = await fs.readFile(dataFile, "utf8");
      if (!raw.trim()) {
        return createEmptyStore();
      }
      const parsed = JSON.parse(raw);
      return {
        schemaVersion:
          typeof parsed.schemaVersion === "number" ? parsed.schemaVersion : 1,
        updatedAt: parsed.updatedAt || null,
        consultations: Array.isArray(parsed.consultations)
          ? parsed.consultations
          : [],
        attorneyReferrals: Array.isArray(parsed.attorneyReferrals)
          ? parsed.attorneyReferrals
          : [],
      };
    } catch (error) {
      if (error && error.code === "ENOENT") {
        return createEmptyStore();
      }
      throw error;
    }
  }

  async function writeStoreAtomic(store) {
    const dir = path.dirname(dataFile);
    await fs.mkdir(dir, { recursive: true });

    const tempName = `.${path.basename(dataFile)}.${process.pid}.${crypto
      .randomBytes(6)
      .toString("hex")}.tmp`;
    const tempPath = path.join(dir, tempName);
    const payload = `${JSON.stringify(store, null, 2)}\n`;

    try {
      await fs.writeFile(tempPath, payload, { encoding: "utf8", mode: 0o600 });
      await fs.rename(tempPath, dataFile);
    } catch (error) {
      await fs.unlink(tempPath).catch(() => {});
      throw error;
    }
  }

  async function saveConsultation(validatedData) {
    return enqueue(async () => {
      const store = await readStore();
      const now = new Date();
      const submittedAt = now.toISOString();
      const existingIds = new Set(
        store.consultations.map((entry) => entry.referenceId)
      );
      const referenceId = generateUniqueReferenceId("C", existingIds, now);

      const record = {
        referenceId,
        type: "consultation",
        submittedAt,
        ...validatedData,
      };

      store.consultations.push(record);
      store.updatedAt = submittedAt;
      await writeStoreAtomic(store);

      return record;
    });
  }

  async function saveAttorneyReferral(validatedData) {
    return enqueue(async () => {
      const store = await readStore();
      const now = new Date();
      const submittedAt = now.toISOString();
      const existingIds = new Set(
        store.attorneyReferrals.map((entry) => entry.referenceId)
      );
      const referenceId = generateUniqueReferenceId("A", existingIds, now);

      const record = {
        referenceId,
        type: "attorney_referral",
        submittedAt,
        ...validatedData,
      };

      store.attorneyReferrals.push(record);
      store.updatedAt = submittedAt;
      await writeStoreAtomic(store);

      return record;
    });
  }

  async function getSubmissionStats() {
    return enqueue(async () => {
      const store = await readStore();
      const consultationCount = store.consultations.length;
      const attorneyReferralCount = store.attorneyReferrals.length;
      return {
        totalSubmissions: consultationCount + attorneyReferralCount,
        consultationCount,
        attorneyReferralCount,
        updatedAt: store.updatedAt,
      };
    });
  }

  return {
    dataFile,
    saveConsultation,
    saveAttorneyReferral,
    getSubmissionStats,
  };
}
