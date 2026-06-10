"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteUser } from "@/actions/users";

interface Props {
  userId: string;
  disabled?: boolean;
}

export function DeleteUserButton({ userId, disabled = false }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    if (disabled) return;
    if (!confirm("Delete this user and their related bookings?")) return;

    setError("");
    setLoading(true);
    const result = await deleteUser(userId);

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    router.refresh();
    setLoading(false);
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleDelete}
        disabled={disabled || loading}
        className="text-xs text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
      >
        {loading ? "Deleting..." : "Delete"}
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}
