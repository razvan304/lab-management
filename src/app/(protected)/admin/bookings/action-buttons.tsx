"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { cancelBooking, updateBookingStatus } from "@/actions/bookings";

interface Props {
  bookingId: string;
  status: string;
  canApprove: boolean;
  canCancel: boolean;
}

export function BookingActionButtons({
  bookingId,
  status,
  canApprove,
  canCancel,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleAction(newStatus: "APPROVED" | "REJECTED" | "CANCELLED") {
    setLoading(true);
    if (newStatus === "CANCELLED") {
      await cancelBooking(bookingId);
    } else {
      await updateBookingStatus(bookingId, newStatus);
    }
    router.refresh();
    setLoading(false);
  }

  if (status === "COMPLETED" || status === "CANCELLED" || status === "REJECTED") {
    return <span className="text-xs text-gray-400">No actions</span>;
  }

  return (
    <div className="flex items-center gap-2">
      {canApprove && status === "PENDING" && (
        <>
          <button
            onClick={() => handleAction("APPROVED")}
            disabled={loading}
            className="text-xs text-green-600 hover:text-green-800 font-medium disabled:opacity-50"
          >
            Approve
          </button>
          <button
            onClick={() => handleAction("REJECTED")}
            disabled={loading}
            className="text-xs text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
          >
            Reject
          </button>
        </>
      )}
      {canCancel && (status === "APPROVED" || status === "PENDING") && (
        <button
          onClick={() => handleAction("CANCELLED")}
          disabled={loading}
          className="text-xs text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
        >
          Cancel
        </button>
      )}
    </div>
  );
}
