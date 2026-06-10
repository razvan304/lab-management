import { requireAuth } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { StatusBadge } from "@/components/status-badge";
import { format } from "date-fns";
import { CalendarDays } from "lucide-react";
import { CancelBookingButton } from "./cancel-button";
import Link from "next/link";

export default async function BookingsPage() {
  const session = await requireAuth();

  const bookings = await prisma.booking.findMany({
    where: { userId: session.user.id },
    include: {
      equipment: { include: { laboratory: true } },
    },
    orderBy: { startDateTime: "desc" },
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Bookings</h1>
        <p className="text-gray-500 mt-1">View and manage your equipment reservations</p>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <CalendarDays className="mx-auto h-12 w-12 text-gray-300" />
          <h3 className="mt-4 text-lg font-medium text-gray-900">No bookings yet</h3>
          <p className="mt-2 text-gray-500">
            Browse equipment and make your first reservation.
          </p>
          <Link
            href="/equipment"
            className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
          >
            Browse Equipment
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-700">Equipment</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-700">Laboratory</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-700">Period</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-700">Purpose</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-700">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => {
                  const isFuture = new Date(booking.startDateTime) > new Date();
                  const canCancel =
                    isFuture &&
                    (booking.status === "APPROVED" || booking.status === "PENDING");

                  return (
                    <tr key={booking.id} className="border-t border-gray-100">
                      <td className="px-4 py-3 font-medium text-gray-900">
                        {booking.equipment.name}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {booking.equipment.laboratory.name}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {format(new Date(booking.startDateTime), "MMM d, HH:mm")} —{" "}
                        {format(new Date(booking.endDateTime), "MMM d, HH:mm")}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{booking.purpose}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={booking.status} />
                      </td>
                      <td className="px-4 py-3">
                        {canCancel && <CancelBookingButton bookingId={booking.id} />}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
