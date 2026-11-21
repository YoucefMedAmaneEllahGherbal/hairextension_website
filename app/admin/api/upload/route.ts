import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/admin";
import { uploadProductImage } from "@/lib/storage/supabase-storage";

export async function POST(req: NextRequest) {
  // 1. Session authorization check
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  // 2. CSRF / Origin verification
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host && !origin.includes(host)) {
    return NextResponse.json({ error: "Origine invalide" }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "Aucun fichier reçu." },
        { status: 400 }
      );
    }

    const uploadResult = await uploadProductImage(file);

    if (!uploadResult.success) {
      return NextResponse.json(
        { error: uploadResult.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      url: uploadResult.url,
    });
  } catch (err) {
    console.error("[UPLOAD ROUTE EXCEPTION]", err);
    return NextResponse.json(
      { error: "Erreur serveur lors de l'import de l'image." },
      { status: 500 }
    );
  }
}
