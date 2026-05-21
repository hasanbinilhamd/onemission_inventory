import { createClient } from "@/lib/supabase/client";
import { INVENTORY_BUCKET } from "./types";

/**
 * Upload an inventory image directly to Supabase Storage.
 * Returns the public URL (bucket is public-read).
 * In demo mode (no env vars), returns a base64 data URL so the UI still works.
 */
export async function uploadInventoryImage(
  file: File,
  itemId: string
): Promise<{ ok: true; url: string; demoMode?: boolean } | { ok: false; error: string }> {
  if (!file.type.startsWith("image/")) {
    return { ok: false, error: "File harus berupa gambar" };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { ok: false, error: "Ukuran file maksimum 5MB" };
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Demo mode — return base64 data URL
  if (!url || !key) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve({ ok: true, demoMode: true, url: e.target?.result as string });
      reader.onerror = () => resolve({ ok: false, error: "Gagal membaca file" });
      reader.readAsDataURL(file);
    });
  }

  try {
    const supabase = createClient();
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${itemId}/${Date.now()}.${ext}`;

    const { error: uploadErr } = await supabase.storage
      .from(INVENTORY_BUCKET)
      .upload(path, file, {
        cacheControl: "3600",
        upsert: true,
        contentType: file.type,
      });

    if (uploadErr) return { ok: false, error: uploadErr.message };

    const { data } = supabase.storage.from(INVENTORY_BUCKET).getPublicUrl(path);
    return { ok: true, url: data.publicUrl };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Upload gagal" };
  }
}

/** Remove an image from Storage by its full public URL. */
export async function deleteInventoryImage(publicUrl: string): Promise<void> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url || !publicUrl) return;
  try {
    const supabase = createClient();
    const marker = `/storage/v1/object/public/${INVENTORY_BUCKET}/`;
    const idx = publicUrl.indexOf(marker);
    if (idx < 0) return;
    const path = publicUrl.slice(idx + marker.length);
    await supabase.storage.from(INVENTORY_BUCKET).remove([path]);
  } catch {
    /* ignore */
  }
}
