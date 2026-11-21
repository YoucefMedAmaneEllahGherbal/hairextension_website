"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { Resend } from "resend";
import { shopConfig } from "@/lib/shop-config";
import { checkRateLimit } from "@/lib/rate-limit";

const resendApiKey = process.env.RESEND_API_KEY;
const resend = resendApiKey ? new Resend(resendApiKey) : null;

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Le nom doit comporter au moins 2 caractères"),
  email: z.string().trim().email("Veuillez renseigner une adresse email valide"),
  phone: z.string().trim().optional(),
  subject: z.string().trim().min(3, "L'objet doit comporter au moins 3 caractères"),
  message: z.string().trim().min(10, "Votre message doit comporter au moins 10 caractères").max(2000, "Le message ne peut pas dépasser 2000 caractères"),
});

export async function submitContactAction(prevState: unknown, formData: FormData) {
  // 1. IP Rate Limiting: max 3 messages per 15 minutes
  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "127.0.0.1";

  const rateLimit = await checkRateLimit(ip, 3, 15 * 60_000, "contact");
  if (!rateLimit.success) {
    return {
      error: "Trop de messages envoyés récemment. Par mesure de sécurité, veuillez patienter quelques minutes.",
    };
  }

  // 2. Validate input
  const parseResult = contactFormSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") || undefined,
    subject: formData.get("subject"),
    message: formData.get("message"),
  });

  if (!parseResult.success) {
    const firstErr = parseResult.error.issues[0]?.message || "Données invalides";
    return { error: firstErr };
  }

  const { name, email, phone, subject, message } = parseResult.data;
  const ownerEmail = process.env.SHOP_OWNER_EMAIL || shopConfig.contactEmail;
  const fromEmail = process.env.EMAIL_FROM || "onboarding@resend.dev";

  // 3. Send email to owner
  if (resend) {
    try {
      await resend.emails.send({
        from: `${shopConfig.name} Contact <${fromEmail}>`,
        to: [ownerEmail],
        replyTo: email,
        subject: `[Contact Boutique] ${subject} - de ${name}`,
        text: `Nouveau message reçu depuis le formulaire de contact :\n\nDe : ${name} (${email})\nTéléphone : ${phone || "Non renseigné"}\nObjet : ${subject}\n\nMessage :\n${message}`,
        html: `
          <div style="font-family: sans-serif; line-height: 1.6; color: #2C2623; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ECE7DE; border-radius: 8px;">
            <h2 style="color: #B89461; margin-top: 0;">Nouveau message de contact</h2>
            <p><strong>De :</strong> ${name} (&lt;<a href="mailto:${email}">${email}</a>&gt;)</p>
            <p><strong>Téléphone :</strong> ${phone || "Non renseigné"}</p>
            <p><strong>Objet :</strong> ${subject}</p>
            <hr style="border: none; border-top: 1px solid #ECE7DE; margin: 20px 0;" />
            <div style="white-space: pre-wrap; background: #FAF8F5; padding: 15px; border-radius: 6px;">${message}</div>
          </div>
        `,
      });
    } catch (err) {
      console.error("[CONTACT ERROR] Failed to send contact email:", err);
      return {
        error: "Une erreur technique est survenue lors de l'envoi de votre message. Veuillez nous contacter directement par email.",
      };
    }
  } else {
    console.warn(`[CONTACT SIMULATION] Contact email from ${name} (${email}) logged to console.`);
  }

  return {
    success: true,
    message: "Votre message a bien été envoyé. Notre service client vous répondra dans les plus brefs délais.",
  };
}
