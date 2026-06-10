"use client";

import { Suspense } from "react";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { createBooking } from "@/actions/bookings";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NewBookingPage() {
  return (
    <Suspense fallback={null}>
      <NewBookingForm />
    </Suspense>
  );
}

function NewBookingForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const equipmentId = searchParams.get("equipmentId") ?? "";

  const [form, setForm] = useState({
    equipmentId,
    startDateTime: "",
    endDateTime: "",
    purpose: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await createBooking(form);

      if (result.error) {
        setError(result.error);
        setLoading(false);
        return;
      }

      window.location.assign("/bookings");
    } catch {
      setError("Could not create booking. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Link
        href="/equipment"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4"
      >
        <ArrowLeft size={16} />
        Back
      </Link>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h1 className="text-xl font-bold text-gray-900 mb-6">New Booking</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <Input
            id="equipmentId"
            label="Equipment ID"
            value={form.equipmentId}
            onChange={(e) => setForm({ ...form, equipmentId: e.target.value })}
            required
            placeholder="Equipment ID (from URL)"
          />

          <Input
            id="startDateTime"
            label="Start Date & Time"
            type="datetime-local"
            value={form.startDateTime}
            onChange={(e) => setForm({ ...form, startDateTime: e.target.value })}
            required
          />

          <Input
            id="endDateTime"
            label="End Date & Time"
            type="datetime-local"
            value={form.endDateTime}
            onChange={(e) => setForm({ ...form, endDateTime: e.target.value })}
            required
          />

          <Textarea
            id="purpose"
            label="Purpose"
            placeholder="Describe the purpose of your reservation..."
            value={form.purpose}
            onChange={(e) => setForm({ ...form, purpose: e.target.value })}
            required
            rows={3}
          />

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Booking"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => router.back()}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
