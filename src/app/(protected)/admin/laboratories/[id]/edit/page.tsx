import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { LaboratoryForm } from "@/components/laboratory-form";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditLaboratoryPage({ params }: Props) {
  await requireAdmin();
  const { id } = await params;

  const laboratory = await prisma.laboratory.findUnique({ where: { id } });

  if (!laboratory) {
    notFound();
  }

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit Laboratory</h1>
      <LaboratoryForm laboratory={laboratory} />
    </div>
  );
}
