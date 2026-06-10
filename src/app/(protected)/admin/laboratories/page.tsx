import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { Plus } from "lucide-react";
import Link from "next/link";
import { DeleteLaboratoryButton } from "./delete-button";

export default async function AdminLaboratoriesPage() {
  await requireAdmin();

  const laboratories = await prisma.laboratory.findMany({
    include: { _count: { select: { equipment: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Laboratories</h1>
          <p className="text-gray-500 mt-1">Manage laboratory rooms</p>
        </div>
        <Link
          href="/admin/laboratories/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
        >
          <Plus size={16} />
          Add Laboratory
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {laboratories.map((lab) => (
          <div key={lab.id} className="bg-white rounded-lg border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-900">{lab.name}</h3>
            <p className="text-sm text-gray-500 mt-1">{lab.location}</p>
            {lab.description && (
              <p className="text-sm text-gray-500 mt-2">{lab.description}</p>
            )}
            <p className="text-sm text-gray-400 mt-3">
              {lab._count.equipment} equipment items
            </p>
            <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
              <Link
                href={`/admin/laboratories/${lab.id}/edit`}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                Edit
              </Link>
              <DeleteLaboratoryButton laboratoryId={lab.id} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
