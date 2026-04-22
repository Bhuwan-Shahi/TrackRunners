"use client";

import * as XLSX from "xlsx";
import { useMemo, useState } from "react";

const REQUIRED_COLUMNS = ["id", "first_name", "last_name", "bib", "category", "price_applied"];

function validateColumns(headers: string[]): string[] {
  return REQUIRED_COLUMNS.filter((requiredColumn) => !headers.includes(requiredColumn));
}

export default function AdminPage() {
  const [adminPassword, setAdminPassword] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canUpload = useMemo(() => isUnlocked && adminPassword.trim().length > 0, [adminPassword, isUnlocked]);

  async function handleFile(file: File) {
    setMessage(null);
    setError(null);

    if (!canUpload) {
      setError("Enter admin password first.");
      return;
    }

    const extension = file.name.split(".").pop()?.toLowerCase();
    if (!extension || !["xlsx", "csv"].includes(extension)) {
      setError("Please upload a valid .xlsx or .csv file.");
      return;
    }

    try {
      setIsUploading(true);
      const fileData = await file.arrayBuffer();
      const workbook = XLSX.read(fileData, {
        type: "array",
        cellDates: true,
      });

      const firstSheetName = workbook.SheetNames[0];
      const firstSheet = workbook.Sheets[firstSheetName];
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, {
        defval: null,
      });

      if (!rows.length) {
        throw new Error("The uploaded file is empty.");
      }

      const headers = Object.keys(rows[0] ?? {});
      const missingColumns = validateColumns(headers);
      if (missingColumns.length > 0) {
        throw new Error(`Missing required columns: ${missingColumns.join(", ")}`);
      }

      const response = await fetch("/api/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify({ rows }),
      });

      const payload = (await response.json()) as {
        loaded?: number;
        skipped?: number;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Upload failed.");
      }

      setMessage(`${payload.loaded ?? 0} runners loaded successfully.${
        payload.skipped ? ` ${payload.skipped} rows skipped.` : ""
      } Previous dataset replaced.`);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <section className="rounded-2xl border border-orange-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-zinc-900">Admin Upload</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Upload the race export file to replace the current runner dataset in Supabase.
        </p>
        <p className="mt-1 text-sm text-red-700">
          Every new upload deletes previously loaded runners first.
        </p>

        <div className="mt-4 grid gap-3">
          <label htmlFor="admin-password" className="text-sm font-medium text-zinc-700">
            Admin password
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="admin-password"
              type="password"
              value={adminPassword}
              onChange={(event) => setAdminPassword(event.target.value)}
              className="w-full rounded-xl border border-zinc-300 px-4 py-2 outline-none ring-orange-400 focus:ring-2"
              placeholder="Enter admin password"
            />
            <button
              type="button"
              onClick={() => setIsUnlocked(adminPassword.trim().length > 0)}
              className="rounded-xl bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-800"
            >
              {isUnlocked ? "Unlocked" : "Unlock"}
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-orange-200 bg-white p-6 shadow-sm">
        <label
          htmlFor="upload-file"
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-orange-300 bg-orange-50/30 px-4 py-10 text-center"
        >
          <p className="text-sm font-medium text-zinc-700">Drop file here or click to choose</p>
          <p className="mt-2 text-xs text-zinc-500">Accepted formats: .xlsx, .csv</p>
          <input
            id="upload-file"
            type="file"
            accept=".xlsx,.csv"
            className="hidden"
            disabled={!canUpload || isUploading}
            onChange={(event) => {
              const nextFile = event.target.files?.[0];
              if (nextFile) {
                void handleFile(nextFile);
              }
              event.currentTarget.value = "";
            }}
          />
        </label>
        {!canUpload ? (
          <p className="mt-3 text-sm text-zinc-500">Unlock admin mode to enable upload.</p>
        ) : null}
      </section>

      {isUploading ? <p className="text-sm text-zinc-500">Uploading and processing file…</p> : null}
      {message ? <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</p> : null}
      {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
    </main>
  );
}
