import { requireAdmin } from "@/lib/auth-guard";
import { LaboratoryForm } from "@/components/laboratory-form";

export default async function NewLaboratoryPage() {
  await requireAdmin();

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Add New Laboratory</h1>
      <LaboratoryForm />
    </div>
  );
}
