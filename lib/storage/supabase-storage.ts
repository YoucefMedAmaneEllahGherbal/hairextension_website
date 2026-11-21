import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import crypto from "crypto";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

function getSupabaseAdmin() {
  const supabaseUrl =
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    return null;
  }

  return createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });
}

/**
 * Optimizes an image using sharp and uploads it to Supabase Storage (bucket: "products")
 * SERVER-SIDE ONLY. Never expose the service role key to the browser.
 */
export async function uploadProductImage(
  file: File | Blob
): Promise<{ success: boolean; url?: string; error?: string }> {
  // 1. Validate file size
  if (file.size > MAX_FILE_SIZE) {
    return {
      success: false,
      error: "Le fichier dépasse la taille maximale autorisée de 5 Mo.",
    };
  }

  // 2. Validate MIME type
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return {
      success: false,
      error:
        "Format non supporté. Veuillez importer une image JPEG, PNG ou WebP.",
    };
  }

  const arrayBuffer = await file.arrayBuffer();
  const inputBuffer = Buffer.from(arrayBuffer);

  // 3. Optimize with sharp: max 1600px width/height, converted to webp
  let optimizedBuffer: Buffer;
  try {
    optimizedBuffer = await sharp(inputBuffer)
      .resize({
        width: 1600,
        height: 1600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 80 })
      .toBuffer();
  } catch (err) {
    console.error("[STORAGE] Sharp optimization failed:", err);
    return {
      success: false,
      error: "Erreur lors du traitement et de l'optimisation de l'image.",
    };
  }

  // 4. Generate random filename
  const randomFileName = `${crypto.randomUUID()}.webp`;

  // 5. Upload to Supabase Storage bucket 'products'
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    console.warn(
      "[STORAGE WARNING] SUPABASE_SERVICE_ROLE_KEY or SUPABASE_URL not configured in environment. Using fallback data URL or mock."
    );
    // In local dev without Supabase Storage keys, return a safe data URI or placeholder
    const base64 = optimizedBuffer.toString("base64");
    return {
      success: true,
      url: `data:image/webp;base64,${base64}`,
    };
  }

  const bucketName = "products";
  const { data, error } = await supabase.storage
    .from(bucketName)
    .upload(randomFileName, optimizedBuffer, {
      contentType: "image/webp",
      upsert: false,
    });

  if (error) {
    console.error("[STORAGE ERROR] Supabase upload failed:", error);
    return {
      success: false,
      error: `Erreur d'import Supabase Storage: ${error.message}`,
    };
  }

  const { data: publicUrlData } = supabase.storage
    .from(bucketName)
    .getPublicUrl(data.path);

  return {
    success: true,
    url: publicUrlData.publicUrl,
  };
}
