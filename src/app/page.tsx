"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { RunnerCard } from "@/components/RunnerCard";
import { Runner } from "@/lib/types";

export default function Home() {
  const searchRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | "50K" | "100K">("all");
  const [paymentFilter, setPaymentFilter] = useState<"all" | "paid" | "unpaid">("all");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [results, setResults] = useState<Runner[]>([]);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    searchRef.current?.focus();
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);

    return () => {
      window.clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchResults() {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        if (debouncedQuery.trim()) {
          params.set("q", debouncedQuery.trim());
        }
        if (categoryFilter !== "all") {
          params.set("category", categoryFilter);
        }
        if (paymentFilter !== "all") {
          params.set("payment", paymentFilter);
        }

        const response = await fetch(`/api/search?${params.toString()}`, { signal: controller.signal });

        const payload = (await response.json()) as { data?: Runner[]; error?: string };
        if (!response.ok) {
          throw new Error(payload.error ?? "Search failed.");
        }

        const nextResults = payload.data ?? [];
        setResults(nextResults);
        setExpandedId((current) =>
          current !== null && nextResults.some((runner) => runner.id === current) ? current : null,
        );
      } catch (fetchError) {
        if (fetchError instanceof DOMException && fetchError.name === "AbortError") {
          return;
        }

        setError(fetchError instanceof Error ? fetchError.message : "Unexpected error.");
      } finally {
        setLoading(false);
      }
    }

    fetchResults();

    return () => {
      controller.abort();
    };
  }, [categoryFilter, debouncedQuery, paymentFilter]);

  const hasQuery = useMemo(() => query.trim().length > 0, [query]);
  const hasActiveFilters = useMemo(
    () => categoryFilter !== "all" || paymentFilter !== "all",
    [categoryFilter, paymentFilter],
  );

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <section className="rounded-2xl border border-orange-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-zinc-900 md:text-3xl">Runner Search Portal</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Search by first name, last name, or bib number.
        </p>
        <label htmlFor="runner-search" className="sr-only">
          Search runners
        </label>
        <input
          id="runner-search"
          ref={searchRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Try: Sita, Gurung, 102"
          className="mt-4 w-full rounded-xl border border-orange-300 bg-orange-50/40 px-4 py-3 text-base outline-none ring-orange-400 placeholder:text-zinc-500 focus:ring-2"
        />

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="text-sm text-zinc-700">
            <span className="mb-1 block font-medium">Category</span>
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value as "all" | "50K" | "100K")}
              className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 outline-none ring-orange-400 focus:ring-2"
            >
              <option value="all">All categories</option>
              <option value="50K">50K</option>
              <option value="100K">100K</option>
            </select>
          </label>

          <label className="text-sm text-zinc-700">
            <span className="mb-1 block font-medium">Payment Status</span>
            <select
              value={paymentFilter}
              onChange={(event) =>
                setPaymentFilter(event.target.value as "all" | "paid" | "unpaid")
              }
              className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 outline-none ring-orange-400 focus:ring-2"
            >
              <option value="all">All statuses</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
            </select>
          </label>
        </div>
      </section>

      {loading ? <p className="text-sm text-zinc-500">Searching…</p> : null}
      {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

      <section className="space-y-3 pb-8">
        {results.map((runner) => (
          <RunnerCard
            key={runner.id}
            runner={runner}
            query={query}
            isExpanded={expandedId === runner.id}
            onToggle={() => setExpandedId((current) => (current === runner.id ? null : runner.id))}
          />
        ))}

        {!loading && (hasQuery || hasActiveFilters) && results.length === 0 ? (
          <p className="rounded-lg border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-600">
            No runners found for your current search/filter.
          </p>
        ) : null}

        {!hasQuery && !hasActiveFilters ? (
          <p className="text-sm text-zinc-500">Showing latest runners. Type to narrow results.</p>
        ) : null}
      </section>
    </main>
  );
}
