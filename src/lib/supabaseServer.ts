import { createClient } from "@supabase/supabase-js";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value.trim();
}

function sanitizeSecret(value: string): string {
  return value
    .trim()
    .split(/\s+/)[0]
    .replace(/^"|"$/g, "");
}

export function createSupabaseServerClient() {
  const url = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
  const serviceRoleKey = sanitizeSecret(requireEnv("SUPABASE_SERVICE_ROLE_KEY"));

  if (!serviceRoleKey || serviceRoleKey.includes("ADMIN_PASSWORD=") || /\s/.test(serviceRoleKey)) {
    throw new Error("Invalid SUPABASE_SERVICE_ROLE_KEY value. Check Vercel environment variables for extra text or whitespace.");
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
