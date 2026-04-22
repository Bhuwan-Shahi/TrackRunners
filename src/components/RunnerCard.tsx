"use client";

import { parseUserIndexes, safeDisplay } from "@/lib/normalize";
import { getPaymentStatus } from "@/lib/runnerStatus";
import { Runner } from "@/lib/types";

type RunnerCardProps = {
  runner: Runner;
  query: string;
  isExpanded: boolean;
  onToggle: () => void;
};

const currencyFormatter = new Intl.NumberFormat("en-NP", {
  style: "currency",
  currency: "NPR",
  maximumFractionDigits: 0,
});

function formatDate(value: string | null | undefined): string {
  if (!value) {
    return "—";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function formatMoney(value: number | null | undefined): string {
  if (value === null || value === undefined) {
    return "—";
  }

  return currencyFormatter.format(value);
}

function highlightMatch(text: string, query: string): React.ReactNode {
  if (!query.trim()) {
    return text;
  }

  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(${escapedQuery})`, "ig");
  const exactMatcher = new RegExp(`^${escapedQuery}$`, "i");
  const parts = text.split(pattern);

  return parts.map((part, index) =>
    exactMatcher.test(part) ? (
      <mark key={`${part}-${index}`} className="rounded bg-orange-200 px-1 text-black">
        {part}
      </mark>
    ) : (
      <span key={`${part}-${index}`}>{part}</span>
    ),
  );
}

function fullName(runner: Runner): string {
  return `${runner.first_name ?? ""} ${runner.last_name ?? ""}`.trim() || "Unknown runner";
}

function fullAddress(runner: Runner): string {
  const segments = [runner.address, runner.city, runner.zip_code, runner.country]
    .map((value) => (typeof value === "string" ? value.trim() : ""))
    .filter(Boolean);

  return segments.length ? segments.join(", ") : "—";
}

export function RunnerCard({ runner, query, isExpanded, onToggle }: RunnerCardProps) {
  const name = fullName(runner);
  const indexes = parseUserIndexes(runner.user_indexes);
  const isCancelled = Boolean(runner.is_cancelled);
  const is100K = runner.category?.toLowerCase() === "100k";
  const paymentStatus = getPaymentStatus(runner);

  return (
    <article className="overflow-hidden rounded-xl border border-orange-100 bg-white shadow-sm">
      <button
        type="button"
        onClick={onToggle}
        className="w-full border-l-4 border-[#E8580A] px-4 py-4 text-left transition hover:bg-orange-50"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-zinc-900">{highlightMatch(name, query)}</h2>
            <p className="mt-1 text-sm text-zinc-600">
              Bib: {highlightMatch(safeDisplay(runner.bib ?? "Not assigned"), query)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span
              className={`rounded-full px-3 py-1 ${
                is100K ? "bg-zinc-900 text-white" : "bg-orange-100 text-orange-700"
              }`}
            >
              {safeDisplay(runner.category)}
            </span>
            <span className="rounded-full bg-zinc-100 px-3 py-1 text-zinc-700">
              {safeDisplay(runner.price_applied).toUpperCase()}
            </span>
            <span
              className={`rounded-full px-3 py-1 ${
                paymentStatus === "paid"
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              {paymentStatus.toUpperCase()}
            </span>
            {isCancelled ? (
              <span className="rounded-full bg-red-600 px-3 py-1 text-white">⚠ CANCELLED</span>
            ) : null}
          </div>
        </div>
      </button>

      {isExpanded ? (
        <div className="space-y-4 border-t border-orange-100 p-4 text-sm text-zinc-700">
          <section>
            <h3 className="mb-2 font-semibold text-zinc-900">Personal Info</h3>
            <div className="grid gap-2 md:grid-cols-2">
              <p>Gender: {safeDisplay(runner.gender)}</p>
              <p>Date of Birth: {formatDate(runner.dob)}</p>
              <p>Email: {safeDisplay(runner.email)}</p>
              <p>Phone: {safeDisplay(runner.phone_number)}</p>
              <p className="md:col-span-2">Address: {fullAddress(runner)}</p>
              {runner.organization ? <p>Organization: {runner.organization}</p> : null}
            </div>
          </section>

          <section>
            <h3 className="mb-2 font-semibold text-zinc-900">Race Info</h3>
            <div className="grid gap-2 md:grid-cols-2">
              <p>Category: {safeDisplay(runner.category)}</p>
              <p>Pricing Tier: {safeDisplay(runner.price_applied)}</p>
              <p>Bib Number: {safeDisplay(runner.bib ?? "Not assigned")}</p>
              <p>T-shirt Size: {safeDisplay(runner.size_preference)}</p>
              <p>ITRA ID: {safeDisplay(indexes.ITRA)}</p>
              <p>UTMB ID: {safeDisplay(indexes.UTMB)}</p>
              <p>Registered On: {formatDate(runner.created_at)}</p>
            </div>
          </section>

          <section>
            <h3 className="mb-2 font-semibold text-zinc-900">Payment</h3>
            <div className="grid gap-2 md:grid-cols-2">
              <p>Base Amount: {formatMoney(runner.base_ticket_amount)}</p>
              <p>Addons Amount: {formatMoney(runner.total_addons_amount)}</p>
              <p>Total Bill: {formatMoney(runner.bill_amount)}</p>
              {runner.addons ? <p>Addons: {safeDisplay(runner.addons)}</p> : null}
              {runner.addon_hostel ? <p>Hostel Addon: {safeDisplay(runner.addon_hostel)}</p> : null}
              {runner.addon_tshirt ? <p>T-shirt Addon: {safeDisplay(runner.addon_tshirt)}</p> : null}
              {isCancelled ? <p>Refunded: {safeDisplay(String(runner.is_refunded))}</p> : null}
            </div>
          </section>

          <section>
            <h3 className="mb-2 font-semibold text-zinc-900">Emergency & Medical</h3>
            <div className="grid gap-2 md:grid-cols-2">
              <p className="font-semibold text-red-700">
                🩸 Blood Group: {safeDisplay(runner.blood_group)}
              </p>
              <p>Emergency Contact: {safeDisplay(runner.emergency_name)}</p>
              <p>Emergency Phone: {safeDisplay(runner.emergency_contact)}</p>
              <p>Relationship: {safeDisplay(runner.relation)}</p>
            </div>
          </section>

          {runner.user_note ? (
            <section>
              <h3 className="mb-2 font-semibold text-zinc-900">Notes</h3>
              <p>{runner.user_note}</p>
            </section>
          ) : null}

          {isCancelled && runner.cancel_remarks ? (
            <section className="rounded-md bg-red-50 p-3 text-red-800">
              Cancel Reason: {runner.cancel_remarks}
            </section>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
