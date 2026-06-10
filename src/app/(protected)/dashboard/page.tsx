import { requireAuth } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { Microscope, CalendarDays, CheckCircle, AlertTriangle } from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await requireAuth();

  const [totalEquipment, availableEquipment, activeBookings, maintenanceCount] =
    await Promise.all([
      prisma.equipment.count(),
      prisma.equipment.count({ where: { status: "AVAILABLE" } }),
      prisma.booking.count({
        where: {
          status: { in: ["APPROVED", "PENDING"] },
          endDateTime: { gte: new Date() },
        },
      }),
      prisma.equipment.count({ where: { status: "MAINTENANCE" } }),
    ]);

  const stats = [
    {
      label: "Total Equipment",
      value: totalEquipment,
      icon: Microscope,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Available",
      value: availableEquipment,
      icon: CheckCircle,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      label: "Active Bookings",
      value: activeBookings,
      icon: CalendarDays,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      label: "Under Maintenance",
      value: maintenanceCount,
      icon: AlertTriangle,
      color: "text-yellow-600",
      bg: "bg-yellow-50",
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">
          Welcome back, {session.user.name}. Here&apos;s an overview of the laboratory equipment.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-lg border border-gray-200 p-6"
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-lg ${stat.bg}`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Link
            href="/equipment"
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <h3 className="font-medium text-gray-900">Browse Equipment</h3>
            <p className="text-sm text-gray-500 mt-1">
              View and search available laboratory equipment
            </p>
          </Link>
          <Link
            href="/bookings"
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <h3 className="font-medium text-gray-900">My Bookings</h3>
            <p className="text-sm text-gray-500 mt-1">
              View and manage your equipment reservations
            </p>
          </Link>
          {session.user.role === "ADMIN" && (
            <Link
              href="/admin/equipment"
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <h3 className="font-medium text-gray-900">Manage Equipment</h3>
              <p className="text-sm text-gray-500 mt-1">
                Add, edit, or archive laboratory equipment
              </p>
            </Link>
          )}
          {session.user.role === "PROFESSOR" && (
            <Link
              href="/admin/bookings"
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <h3 className="font-medium text-gray-900">User Bookings</h3>
              <p className="text-sm text-gray-500 mt-1">
                Review and cancel reservations made by general users
              </p>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
