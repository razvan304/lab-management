import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { EquipmentForm } from "@/components/equipment-form";

export default async function NewEquipmentPage() {
  await requireAdmin();

  const laboratories = await prisma.laboratory.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Add New Equipment</h1>
      <EquipmentForm laboratories={laboratories} />
    </div>
  );
}
