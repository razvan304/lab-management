"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { equipmentSchema } from "@/lib/validations";

export async function createEquipment(data: Record<string, string>) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return { error: "Unauthorized" };
  }

  const parsed = equipmentSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  // Check unique inventory code
  const existing = await prisma.equipment.findUnique({
    where: { inventoryCode: parsed.data.inventoryCode },
  });

  if (existing) {
    return { error: "Inventory code already exists" };
  }

  await prisma.equipment.create({
    data: {
      name: parsed.data.name,
      inventoryCode: parsed.data.inventoryCode,
      category: parsed.data.category,
      description: parsed.data.description || null,
      technicalSpecifications: parsed.data.technicalSpecifications || null,
      usageInstructions: parsed.data.usageInstructions || null,
      status: parsed.data.status,
      laboratoryId: parsed.data.laboratoryId,
      imageUrl: parsed.data.imageUrl || null,
      manualUrl: parsed.data.manualUrl || null,
    },
  });

  return { success: true };
}

export async function updateEquipment(id: string, data: Record<string, string>) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return { error: "Unauthorized" };
  }

  const parsed = equipmentSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  // Check unique inventory code (excluding current)
  const existing = await prisma.equipment.findFirst({
    where: {
      inventoryCode: parsed.data.inventoryCode,
      NOT: { id },
    },
  });

  if (existing) {
    return { error: "Inventory code already exists" };
  }

  await prisma.equipment.update({
    where: { id },
    data: {
      name: parsed.data.name,
      inventoryCode: parsed.data.inventoryCode,
      category: parsed.data.category,
      description: parsed.data.description || null,
      technicalSpecifications: parsed.data.technicalSpecifications || null,
      usageInstructions: parsed.data.usageInstructions || null,
      status: parsed.data.status,
      laboratoryId: parsed.data.laboratoryId,
      imageUrl: parsed.data.imageUrl || null,
      manualUrl: parsed.data.manualUrl || null,
    },
  });

  return { success: true };
}

export async function deleteEquipment(id: string) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return { error: "Unauthorized" };
  }

  // Delete related bookings and maintenance logs first
  await prisma.booking.deleteMany({ where: { equipmentId: id } });
  await prisma.maintenanceLog.deleteMany({ where: { equipmentId: id } });
  await prisma.equipment.delete({ where: { id } });

  return { success: true };
}
