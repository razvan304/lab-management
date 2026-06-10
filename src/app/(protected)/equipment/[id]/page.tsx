import { requireAuth } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/status-badge";
import { format } from "date-fns";
import Link from "next/link";
import { ArrowLeft, MapPin, Tag, Hash, FileText, Wrench } from "lucide-react";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EquipmentDetailPage({ params }: Props) {
  await requireAuth();
  const { id } = await params;

  const equipment = await prisma.equipment.findUnique({
    where: { id },
    include: {
      laboratory: true,
      bookings: {
        where: {
          endDateTime: { gte: new Date() },
          status: { in: ["APPROVED", "PENDING"] },
        },
        include: { user: { select: { name: true } } },
        orderBy: { startDateTime: "asc" },
        take: 10,
      },
    },
  });

  if (!equipment) {
    notFound();
  }

  const canBook = equipment.status === "AVAILABLE" || equipment.status === "BOOKED";

  return (
    <div>
      <Link
        href="/equipment"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4"
      >
        <ArrowLeft size={16} />
        Back to equipment
      </Link>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{equipment.name}</h1>
            <p className="text-gray-500 mt-1">{equipment.description}</p>
          </div>
          <StatusBadge status={equipment.status} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm">
              <Hash size={16} className="text-gray-400" />
              <span className="font-medium text-gray-700">Inventory Code:</span>
              <span className="text-gray-600">{equipment.inventoryCode}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Tag size={16} className="text-gray-400" />
              <span className="font-medium text-gray-700">Category:</span>
              <span className="text-gray-600">{equipment.category}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <MapPin size={16} className="text-gray-400" />
              <span className="font-medium text-gray-700">Laboratory:</span>
              <span className="text-gray-600">
                {equipment.laboratory.name} — {equipment.laboratory.location}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {equipment.technicalSpecifications && (
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                  <Wrench size={16} className="text-gray-400" />
                  Technical Specifications
                </div>
                <p className="text-sm text-gray-600 whitespace-pre-wrap pl-6">
                  {equipment.technicalSpecifications}
                </p>
              </div>
            )}
            {equipment.usageInstructions && (
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                  <FileText size={16} className="text-gray-400" />
                  Usage Instructions
                </div>
                <p className="text-sm text-gray-600 whitespace-pre-wrap pl-6">
                  {equipment.usageInstructions}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Book button */}
        {canBook && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <Link
              href={`/bookings/new?equipmentId=${equipment.id}`}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
            >
              Reserve This Equipment
            </Link>
          </div>
        )}
      </div>

      {/* Upcoming bookings */}
      <div className="mt-6 bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Upcoming Reservations
        </h2>
        {equipment.bookings.length === 0 ? (
          <p className="text-sm text-gray-500">No upcoming reservations for this equipment.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 pr-4 font-medium text-gray-700">Period</th>
                  <th className="text-left py-2 pr-4 font-medium text-gray-700">Reserved by</th>
                  <th className="text-left py-2 pr-4 font-medium text-gray-700">Purpose</th>
                  <th className="text-left py-2 font-medium text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {equipment.bookings.map((booking) => (
                  <tr key={booking.id} className="border-b border-gray-100">
                    <td className="py-2 pr-4 text-gray-600">
                      {format(new Date(booking.startDateTime), "MMM d, HH:mm")} —{" "}
                      {format(new Date(booking.endDateTime), "MMM d, HH:mm")}
                    </td>
                    <td className="py-2 pr-4 text-gray-600">{booking.user.name}</td>
                    <td className="py-2 pr-4 text-gray-600">{booking.purpose}</td>
                    <td className="py-2">
                      <StatusBadge status={booking.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
