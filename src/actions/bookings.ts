"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { bookingSchema } from "@/lib/validations";

export async function createBooking(data: {
  equipmentId: string;
  startDateTime: string;
  endDateTime: string;
  purpose: string;
}) {
  const session = await auth();
  if (!session?.user) {
    return { error: "Unauthorized" };
  }

  const parsed = bookingSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const startDateTime = new Date(parsed.data.startDateTime);
  const endDateTime = new Date(parsed.data.endDateTime);

  if (startDateTime >= endDateTime) {
    return { error: "End date must be after start date" };
  }

  if (startDateTime < new Date()) {
    return { error: "Start date must be in the future" };
  }

  // Check equipment exists and is bookable
  const equipment = await prisma.equipment.findUnique({
    where: { id: parsed.data.equipmentId },
  });

  if (!equipment) {
    return { error: "Equipment not found" };
  }

  if (equipment.status === "MAINTENANCE" || equipment.status === "INACTIVE") {
    return { error: "This equipment is not available for booking" };
  }

  // Check for overlapping bookings
  const overlapping = await prisma.booking.findFirst({
    where: {
      equipmentId: parsed.data.equipmentId,
      status: { in: ["APPROVED", "PENDING"] },
      AND: [
        { startDateTime: { lt: endDateTime } },
        { endDateTime: { gt: startDateTime } },
      ],
    },
  });

  if (overlapping) {
    return { error: "This equipment is already booked for the selected time period" };
  }

  await prisma.booking.create({
    data: {
      equipmentId: parsed.data.equipmentId,
      userId: session.user.id,
      startDateTime,
      endDateTime,
      purpose: parsed.data.purpose,
      status: "APPROVED",
    },
  });

  return { success: true };
}

export async function cancelBooking(bookingId: string) {
  const session = await auth();
  if (!session?.user) {
    return { error: "Unauthorized" };
  }

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      user: { select: { role: true } },
    },
  });

  if (!booking) {
    return { error: "Booking not found" };
  }

  const canCancelOwnBooking = booking.userId === session.user.id;
  const canAdminCancel = session.user.role === "ADMIN";
  const canProfessorCancelUserBooking =
    session.user.role === "PROFESSOR" && booking.user.role === "USER";

  if (!canCancelOwnBooking && !canAdminCancel && !canProfessorCancelUserBooking) {
    return { error: "Unauthorized" };
  }

  if (booking.status !== "APPROVED" && booking.status !== "PENDING") {
    return { error: "This booking cannot be cancelled" };
  }

  await prisma.booking.update({
    where: { id: bookingId },
    data: { status: "CANCELLED" },
  });

  return { success: true };
}

export async function updateBookingStatus(
  bookingId: string,
  status: "APPROVED" | "REJECTED" | "CANCELLED"
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return { error: "Unauthorized" };
  }

  await prisma.booking.update({
    where: { id: bookingId },
    data: { status },
  });

  return { success: true };
}
