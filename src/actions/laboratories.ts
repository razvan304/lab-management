"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { laboratorySchema } from "@/lib/validations";

export async function createLaboratory(data: Record<string, string>) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return { error: "Unauthorized" };
  }

  const parsed = laboratorySchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  await prisma.laboratory.create({
    data: {
      name: parsed.data.name,
      location: parsed.data.location,
      description: parsed.data.description || null,
    },
  });

  return { success: true };
}

export async function updateLaboratory(id: string, data: Record<string, string>) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return { error: "Unauthorized" };
  }

  const parsed = laboratorySchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  await prisma.laboratory.update({
    where: { id },
    data: {
      name: parsed.data.name,
      location: parsed.data.location,
      description: parsed.data.description || null,
    },
  });

  return { success: true };
}

export async function deleteLaboratory(id: string) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return { error: "Unauthorized" };
  }

  // Check if laboratory has equipment
  const equipmentCount = await prisma.equipment.count({
    where: { laboratoryId: id },
  });

  if (equipmentCount > 0) {
    return { error: "Cannot delete laboratory with assigned equipment. Remove equipment first." };
  }

  await prisma.laboratory.delete({ where: { id } });

  return { success: true };
}
