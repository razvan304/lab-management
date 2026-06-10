import { requireAdmin } from "@/lib/auth-guard";
import { UserForm } from "@/components/user-form";

export default async function NewUserPage() {
  await requireAdmin();

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Create User</h1>
      <UserForm />
    </div>
  );
}
