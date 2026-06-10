"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteEquipment } from "@/actions/equipment";

export function DeleteEquipmentButton({ equipmentId }: { equipmentId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this equipment?")) return;
    setLoading(true);
    await deleteEquipment(equipmentId);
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
