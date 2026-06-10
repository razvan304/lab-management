"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteLaboratory } from "@/actions/laboratories";

export function DeleteLaboratoryButton({ laboratoryId }: { laboratoryId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm("Are you sure? This will fail if equipment is still assigned.")) return;
    setLoading(true);
    const result = await deleteLaboratory(laboratoryId);
    if (result.error) {
      alert(result.error);
    }
    router.refresh();
    setLoading(false);
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="text-sm text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
    >
      {loading ? "..." : "Delete"}
    </button>
  );
}
