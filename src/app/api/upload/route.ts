import { NextResponse } from "next/server";
import { normalizeRunnerRow } from "@/lib/normalize";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import { Runner } from "@/lib/types";

const BATCH_SIZE = 500;

function splitIntoBatches<T>(items: T[], batchSize: number): T[][] {
  const batches: T[][] = [];
  for (let index = 0; index < items.length; index += batchSize) {
    batches.push(items.slice(index, index + batchSize));
  }
  return batches;
}

export async function POST(request: Request) {
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();

  if (!adminPassword) {
    return NextResponse.json(
      { error: "Server is missing ADMIN_PASSWORD configuration." },
      { status: 500 },
    );
  }

  let payload: { rows?: Record<string, unknown>[]; adminPassword?: string };
  try {
    payload = (await request.json()) as { rows?: Record<string, unknown>[]; adminPassword?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const providedPassword = payload.adminPassword?.trim();
  if (providedPassword !== adminPassword) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = Array.isArray(payload.rows) ? payload.rows : [];
  if (!rows.length) {
    return NextResponse.json({ error: "No rows provided." }, { status: 400 });
  }

  const normalizedRows = rows
    .map((row) => normalizeRunnerRow(row))
    .filter((row): row is Runner => row !== null);

  if (!normalizedRows.length) {
    return NextResponse.json({ error: "No valid rows found in upload." }, { status: 400 });
  }

  try {
    const supabase = createSupabaseServerClient();
    const batches = splitIntoBatches(normalizedRows, BATCH_SIZE);

    const { error: deleteError } = await supabase
      .from("runners")
      .delete()
      .not("id", "is", null);

    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 500 });
    }

    for (const batch of batches) {
      const { error } = await supabase.from("runners").insert(batch);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
    }

    return NextResponse.json({
      loaded: normalizedRows.length,
      skipped: rows.length - normalizedRows.length,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unexpected error",
      },
      { status: 500 },
    );
  }
}
