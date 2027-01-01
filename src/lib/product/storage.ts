import { getSupabase } from "@/lib/supabase";
import type { DataResult } from "./types";

export type MediaBucket = "avatars" | "covers";

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) return "invalid_type";
  if (file.size > MAX_BYTES) return "too_large";
  return null;
}

/** Upload a user-owned image into a public Supabase Storage bucket. */
export async function uploadImage(
  bucket: MediaBucket,
  userId: string,
  file: File,
): Promise<DataResult<{ url: string }>> {
  const fileError = validateImageFile(file);
  if (fileError) return { ok: false, code: "validation", message: fileError };

  const supabase = await getSupabase();
  if (!supabase) return { ok: false, code: "not_configured" };

  const ext =
    file.name
      .split(".")
      .pop()
      ?.toLowerCase()
      .replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
  if (error) {
    const message = error.message ?? "";
    const code =
      message.toLowerCase().includes("bucket") || message.toLowerCase().includes("policy")
        ? "schema_outdated"
        : "generic";
    return { ok: false, code, message };
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return { ok: true, data: { url: data.publicUrl } };
}
