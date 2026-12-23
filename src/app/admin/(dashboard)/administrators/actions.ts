"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin, getCurrentAdmin } from "@/lib/session";
import { hashPassword, verifyPassword } from "@/lib/password";
import { validatePassword } from "@/lib/password-policy";
import { canDeleteAccount } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { createInvitation } from "@/lib/invitation";
import { sendAdminInvitationEmail } from "@/lib/resend";

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}


export async function createAdminAction(formData: FormData) {
  const actor = await requireAdmin();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (!validEmail(email)) redirect("/admin/administrators?error=invalid_email");
  if (await prisma.user.findUnique({ where: { email } })) {
    redirect("/admin/administrators?error=already_exists");
  }

  const invitation = await createInvitation({
    email,
    role: "ADMIN",
    createdById: actor.id,
  });
  const inviteUrl = new URL(
    `/admin/accept-invite?token=${encodeURIComponent(invitation.rawToken)}`,
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://update.kcmsc.edu.bd",
  ).toString();

  try {
    await sendAdminInvitationEmail(email, inviteUrl, invitation.expiresAt);
  } catch (error) {
    await prisma.accountInvitation.updateMany({
      where: {
        email,
        role: "ADMIN",
        acceptedAt: null,
        expiresAt: { gt: new Date() },
      },
      data: { expiresAt: new Date() },
    });
    console.error("Administrator invitation email failed.", error);
    redirect("/admin/administrators?error=invitation_email_failed");
  }

  await logAudit({
    userId: actor.id,
    actorLabel: actor.email,
    action: "INVITE_ADMIN",
    targetType: "AccountInvitation",
    targetId: email,
  });

  revalidatePath("/admin/administrators");
  redirect("/admin/administrators?invited=admin");
}

export async function changeOwnAdminPasswordAction(formData: FormData) {
  const actor = await requireAdmin();
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  const target = await prisma.user.findUnique({ where: { id: actor.id } });
  if (!target) redirect("/admin/settings?error=not_found");
  if (!(await verifyPassword(currentPassword, target.passwordHash))) {
    redirect("/admin/settings?error=wrong_current_password");
  }

  const passwordIssue = validatePassword(password, target.email);
  if (passwordIssue) redirect("/admin/settings?error=weak_password");
  if (password !== confirmPassword) redirect("/admin/settings?error=password_mismatch");

  await prisma.user.update({ where: { id: actor.id }, data: { passwordHash: await hashPassword(password) } });
  await logAudit({
    userId: actor.id,
    actorLabel: actor.email,
    action: "CHANGE_OWN_PASSWORD",
    targetType: "User",
    targetId: actor.id
  });

  revalidatePath("/admin/settings");
  redirect("/admin/settings?changed=1");
}

export async function deleteOwnAdminAccountAction(formData: FormData) {
  const actor = await requireAdmin();
  const targetId = String(formData.get("userId") ?? "");

  if (!canDeleteAccount(actor, targetId)) {
    throw new Error("You can only delete your own administrator account.");
  }

  const remainingAdmins = await prisma.user.count({ where: { role: "ADMIN" } });
  if (remainingAdmins <= 1) {
    redirect("/admin/administrators?error=last_admin");
  }

  await logAudit({
    userId: actor.id,
    actorLabel: actor.email,
    action: "SELF_DELETE_ADMIN",
    targetType: "User",
    targetId: actor.id
  });

  await prisma.user.delete({ where: { id: targetId } });
  redirect("/admin/login");
}

export async function getAdministratorsData() {
  const currentAdmin = await getCurrentAdmin();
  const [admins, auditLogs] = await Promise.all([
    prisma.user.findMany({
      where: { role: "ADMIN" },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, email: true, createdAt: true },
    }),
    prisma.auditLog.findMany({
      where: {
        OR: [
          { action: { in: ["CREATE_ADMIN", "INVITE_ADMIN", "SELF_DELETE_ADMIN", "CHANGE_OWN_PASSWORD"] } },
          { action: { startsWith: "RESET_" } },
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true,
        actorLabel: true,
        action: true,
        targetType: true,
        targetId: true,
        createdAt: true,
      },
    }),
  ]);
  return { currentAdmin, admins, auditLogs };
}
