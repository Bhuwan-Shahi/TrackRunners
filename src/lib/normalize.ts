import { ParsedIndexes, Runner } from "@/lib/types";

const EMPTY_VALUES = new Set(["", "nan", "null", "undefined", "n/a", "na", "-"]);

const addonHostelColumnMatcher = /addon\s*margik\s*backpackers\s*hostel/i;
const addonTshirtColumnMatcher = /addon\s*t-?shirt\s*-?\s*limited\s*edition/i;

export function normalizeString(value: unknown): string | null {
  if (value === null || value === undefined) {
    return null;
  }

  const normalized = String(value).trim();
  if (EMPTY_VALUES.has(normalized.toLowerCase())) {
    return null;
  }

  return normalized;
}

export function normalizeBoolean(value: unknown): boolean | null {
  if (typeof value === "boolean") {
    return value;
  }

  const normalized = normalizeString(value)?.toLowerCase();
  if (!normalized) {
    return null;
  }

  if (["true", "1", "yes", "y", "paid"].includes(normalized)) {
    return true;
  }

  if (["false", "0", "no", "n", "unpaid"].includes(normalized)) {
    return false;
  }

  return null;
}

export function normalizeNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (typeof value === "number") {
    return Number.isNaN(value) ? null : value;
  }

  const converted = Number(String(value).replace(/,/g, "").trim());
  return Number.isNaN(converted) ? null : converted;
}

export function normalizeDate(value: unknown): string | null {
  if (!value) {
    return null;
  }

  if (typeof value === "number") {
    const excelEpoch = new Date(Date.UTC(1899, 11, 30));
    const parsed = new Date(excelEpoch.getTime() + value * 24 * 60 * 60 * 1000);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
  }

  const text = normalizeString(value);
  if (!text) {
    return null;
  }

  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

export function parseUserIndexes(rawValue: string | null | undefined): ParsedIndexes {
  if (!rawValue) {
    return {};
  }

  try {
    const normalized = rawValue.replace(/'/g, '"');
    const parsed = JSON.parse(normalized) as Record<string, unknown>;

    const itra = normalizeString(parsed.ITRA);
    const utmb = normalizeString(parsed.UTMB);

    return {
      ...(itra ? { ITRA: itra } : {}),
      ...(utmb ? { UTMB: utmb } : {}),
    };
  } catch {
    return {};
  }
}

export function safeDisplay(value: unknown): string {
  return normalizeString(value) ?? "—";
}

function findByRegex(raw: Record<string, unknown>, matcher: RegExp): string | null {
  const matchedKey = Object.keys(raw).find((key) => matcher.test(key));
  if (!matchedKey) {
    return null;
  }

  return normalizeString(raw[matchedKey]);
}

export function normalizeRunnerRow(raw: Record<string, unknown>): Runner | null {
  const rawId = normalizeNumber(raw.id);
  if (rawId === null) {
    return null;
  }

  const normalizedGender = normalizeString(raw.gender)?.toLowerCase() ?? null;
  const addonHostel =
    normalizeString(raw.addon_hostel) ?? findByRegex(raw, addonHostelColumnMatcher);
  const addonTshirt =
    normalizeString(raw.addon_tshirt) ?? findByRegex(raw, addonTshirtColumnMatcher);

  return {
    id: Math.trunc(rawId),
    invoice: normalizeString(raw.invoice),
    uuid: normalizeString(raw.uuid),
    is_active: normalizeBoolean(raw.is_active),
    created_at: normalizeDate(raw.created_at),
    updated_at: normalizeDate(raw.updated_at),
    registered_by: normalizeString(raw.registered_by),
    user: normalizeString(raw.user),
    category: normalizeString(raw.category),
    price_applied: normalizeString(raw.price_applied),
    addon_quantity: normalizeString(raw.addon_quantity),
    first_name: normalizeString(raw.first_name),
    last_name: normalizeString(raw.last_name),
    gender: normalizedGender,
    email: normalizeString(raw.email),
    dob: normalizeDate(raw.dob),
    address: normalizeString(raw.address),
    zip_code: normalizeString(raw.zip_code),
    city: normalizeString(raw.city),
    country: normalizeString(raw.country),
    phone_number: normalizeString(raw.phone_number),
    organization: normalizeString(raw.organization),
    blood_group: normalizeString(raw.blood_group),
    emergency_name: normalizeString(raw.emergency_name),
    emergency_contact: normalizeString(raw.emergency_contact),
    relation: normalizeString(raw.relation),
    user_indexes: normalizeString(raw.user_indexes),
    user_note: normalizeString(raw.user_note),
    size_preference: normalizeString(raw.size_preference),
    bib: normalizeString(raw.bib),
    base_ticket_amount: normalizeNumber(raw.base_ticket_amount),
    total_addons_amount: normalizeNumber(raw.total_addons_amount),
    bill_amount: normalizeNumber(raw.bill_amount),
    is_cancelled: normalizeBoolean(raw.is_cancelled),
    cancel_remarks: normalizeString(raw.cancel_remarks),
    is_refunded: normalizeBoolean(raw.is_refunded),
    addons: normalizeString(raw.addons),
    addon_hostel: addonHostel,
    addon_tshirt: addonTshirt,
  };
}
