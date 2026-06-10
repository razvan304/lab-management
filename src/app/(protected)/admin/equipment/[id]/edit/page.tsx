import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { EquipmentForm } from "@/components/equipment-form";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditEquipmentPage({ params }: Props) {
  await requireAdmin();
  const { id } = await params;

  const [equipment, laboratories] = await Promise.all([
    prisma.equipment.findUnique({ where: { id } }),
    prisma.laboratory.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!equipment) {
    notFound();
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit Equipment</h1>
      <EquipmentForm laboratories={laboratories} equipment={equipment} />
    </div>
  );
}
