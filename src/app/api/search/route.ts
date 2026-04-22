import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

function escapeIlike(value: string): string {
  return value.replaceAll("%", "\\%").replaceAll("_", "\\_").trim();
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() ?? "";
  const category = searchParams.get("category")?.trim() ?? "all";
  const payment = searchParams.get("payment")?.trim() ?? "all";

  try {
    const supabase = createSupabaseServerClient();
    let queryBuilder = supabase.from("runners").select("*");

    if (query) {
      const escaped = escapeIlike(query);
      const filter = `%${escaped}%`;
      queryBuilder = queryBuilder.or(
        `first_name.ilike.${filter},last_name.ilike.${filter},bib.ilike.${filter}`,
      );
    }

    if (category !== "all") {
      queryBuilder = queryBuilder.ilike("category", category);
    }

    if (payment === "paid") {
      queryBuilder = queryBuilder.eq("is_active", true);
    }

    if (payment === "unpaid") {
      queryBuilder = queryBuilder.eq("is_active", false);
    }

    const { data, error } = await queryBuilder
      .order("first_name", { ascending: true, nullsFirst: false })
      .limit(200);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data: data ?? [] });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unexpected error",
      },
      { status: 500 },
    );
  }
}
