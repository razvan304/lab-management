"use server";

import { Role } from "@prisma/client";
import { hashSync } from "bcryptjs";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const roleSchema = z.enum(["ADMIN", "PROFESSOR", "USER"]);

const createUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: roleSchema,
});

const updateUserSchema = createUserSchema.extend({
  password: z
    .string()
    .optional()
    .transform((value) => value?.trim() ?? "")
    .refine(
      (value) => value === "" || value.length >= 6,
      "Password must be at least 6 characters"
    ),
});

async function requireAdminSession() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return null;
  }

  return session;
}

export async function createUser(data: Record<string, string>) {
  const session = await requireAdminSession();
  if (!session) {
    return { error: "Unauthorized" };
  }

  const parsed = createUserSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const existing = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });

  if (existing) {
    return { error: "A user with this email already exists" };
  }

  await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: hashSync(parsed.data.password, 10),
      role: parsed.data.role as Role,
    },
  });

  return { success: true };
}

export async function updateUser(id: string, data: Record<string, string>) {
  const session = await requireAdminSession();
  if (!session) {
    return { error: "Unauthorized" };
  }

  const parsed = updateUserSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const existing = await prisma.user.findFirst({
    where: {
      email: parsed.data.email,
      NOT: { id },
    },
  });

  if (existing) {
    return { error: "A user with this email already exists" };
  }

  if (session.user.id === id && parsed.data.role !== "ADMIN") {
    return { error: "You cannot remove your own admin role" };
  }

  await prisma.user.update({
    where: { id },
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      role: parsed.data.role as Role,
      ...(parsed.data.password
        ? { passwordHash: hashSync(parsed.data.password, 10) }
        : {}),
    },
  });

  return { success: true };
}

export async function deleteUser(id: string) {
  const session = await requireAdminSession();
  if (!session) {
    return { error: "Unauthorized" };
  }

  if (session.user.id === id) {
    return { error: "You cannot delete your own account" };
  }

  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!user) {
    return { error: "User not found" };
  }

  await prisma.$transaction([
    prisma.booking.deleteMany({ where: { userId: id } }),
    prisma.maintenanceLog.deleteMany({ where: { createdById: id } }),
    prisma.user.delete({ where: { id } }),
  ]);

  return { success: true };
}
