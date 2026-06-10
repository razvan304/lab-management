import { requireBookingManager } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { StatusBadge } from "@/components/status-badge";
import { format } from "date-fns";
import { BookingActionButtons } from "./action-buttons";

export default async function AdminBookingsPage() {
  const session = await requireBookingManager();
  const isProfessor = session.user.role === "PROFESSOR";

  const bookings = await prisma.booking.findMany({
    where: isProfessor ? { user: { role: "USER" } } : undefined,
    include: {
      equipment: true,
      user: { select: { name: true, email: true, role: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {isProfessor ? "User Bookings" : "All Bookings"}
        </h1>
        <p className="text-gray-500 mt-1">
          {isProfessor
            ? "Cancel reservations made by general users"
            : "Manage all equipment reservations"}
        </p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-700">User</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Equipment</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Period</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Purpose</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-gray-900">{booking.user.name}</p>
                      <p className="text-gray-500 text-xs">{booking.user.email}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{booking.equipment.name}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {format(new Date(booking.startDateTime), "MMM d, HH:mm")} —{" "}
                    {format(new Date(booking.endDateTime), "MMM d, HH:mm")}
                  </td>
                  <td className="px-4 py-3 text-gray-600 max-w-[200px] truncate">
                    {booking.purpose}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={booking.status} />
                  </td>
                  <td className="px-4 py-3">
                    <BookingActionButtons
                      bookingId={booking.id}
                      status={booking.status}
                      canApprove={session.user.role === "ADMIN"}
                      canCancel={
                        session.user.role === "ADMIN" ||
                        (session.user.role === "PROFESSOR" && booking.user.role === "USER")
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
