import { z } from "zod";

/**
 * Regex for validating French phone numbers in common formats:
 * - 06 12 34 56 78
 * - 06.12.34.56.78
 * - 0612345678
 * - +33 6 12 34 56 78
 * - 0033 6 12 34 56 78
 */
export const frenchPhoneRegex = /^(?:(?:\+|00)33[\s.-]?|0)[1-9](?:[\s.-]?\d{2}){4}$/;

/**
 * French 5-digit postal code regex (e.g. 75008, 13001)
 */
export const frenchPostalCodeRegex = /^\d{5}$/;

export const checkoutFormSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "Le prénom doit comporter au moins 2 caractères")
    .max(50, "Le prénom ne peut pas dépasser 50 caractères"),
  lastName: z
    .string()
    .trim()
    .min(2, "Le nom doit comporter au moins 2 caractères")
    .max(50, "Le nom ne peut pas dépasser 50 caractères"),
  email: z
    .string()
    .trim()
    .email("Veuillez renseigner une adresse email valide")
    .max(100, "L'adresse email ne peut pas dépasser 100 caractères"),
  phone: z
    .string()
    .trim()
    .regex(
      frenchPhoneRegex,
      "Numéro de téléphone invalide (ex: 06 12 34 56 78 ou +33 6 12 34 56 78)"
    ),
  address: z
    .string()
    .trim()
    .min(5, "L'adresse doit comporter au moins 5 caractères")
    .max(150, "L'adresse ne peut pas dépasser 150 caractères"),
  addressLine2: z
    .string()
    .trim()
    .max(100, "Le complément d'adresse ne peut pas dépasser 100 caractères")
    .optional(),
  postalCode: z
    .string()
    .trim()
    .regex(frenchPostalCodeRegex, "Le code postal doit contenir exactement 5 chiffres"),
  city: z
    .string()
    .trim()
    .min(2, "La ville doit comporter au moins 2 caractères")
    .max(100, "La ville ne peut pas dépasser 100 caractères"),
  country: z.string().min(1, "Le pays est requis"),
  note: z
    .string()
    .trim()
    .max(500, "La note de commande ne peut pas dépasser 500 caractères")
    .optional(),
  acceptCGV: z.boolean().refine((val) => val === true, {
    message: "Vous devez accepter les conditions générales de vente pour continuer",
  }),
});

export type CheckoutFormData = z.infer<typeof checkoutFormSchema>;

/**
 * Server checkout payload: form data + items from client cart
 */
export const checkoutPayloadSchema = checkoutFormSchema.extend({
  items: z
    .array(
      z.object({
        variantId: z.string().min(1, "Identifiant de variante requis"),
        quantity: z
          .number()
          .int("La quantité doit être un nombre entier")
          .min(1, "La quantité minimale est de 1")
          .max(50, "La quantité maximale par article est de 50"),
      })
    )
    .min(1, "Votre panier est vide"),
});

export type CheckoutPayload = z.infer<typeof checkoutPayloadSchema>;
