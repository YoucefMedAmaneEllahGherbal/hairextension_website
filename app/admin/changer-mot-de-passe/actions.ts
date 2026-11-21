"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdminSession, setAdminSessionCookie } from "@/lib/auth/admin";

export async function changePasswordAction(prevState: unknown, formData: FormData) {
  // Allow mustChangePassword users to execute this action
  const session = await requireAdminSession({ allowMustChangePassword: true });

  const currentPassword = (formData.get("currentPassword") as string) || "";
  const newPassword = (formData.get("newPassword") as string) || "";
  const confirmPassword = (formData.get("confirmPassword") as string) || "";

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { error: "Veuillez remplir tous les champs." };
  }

  if (newPassword.length < 12) {
    return {
      error: "Le nouveau mot de passe doit comporter au moins 12 caractères.",
    };
  }

  if (newPassword !== confirmPassword) {
    return { error: "Les deux nouveaux mots de passe ne correspondent pas." };
  }

  // Retrieve user from DB to verify current password
  const user = await prisma.adminUser.findUnique({
    where: { id: session.sub },
  });

  if (!user) {
    return { error: "Utilisateur introuvable." };
  }

  const isCurrentValid = await bcrypt.compare(currentPassword, user.password);
  if (!isCurrentValid) {
    return { error: "Le mot de passe actuel est incorrect." };
  }

  // Hash new password with bcrypt
  const newHashedPassword = await bcrypt.hash(newPassword, 12);

  await prisma.adminUser.update({
    where: { id: user.id },
    data: {
      password: newHashedPassword,
      mustChangePassword: false,
    },
  });

  // Refresh session cookie with mustChangePassword = false
  await setAdminSessionCookie({
    userId: user.id,
    email: user.email,
    name: user.name,
    mustChangePassword: false,
  });

  redirect("/admin?msg=mot_de_passe_modifie");
}
