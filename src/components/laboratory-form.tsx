"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { createLaboratory, updateLaboratory } from "@/actions/laboratories";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface Laboratory {
  id: string;
  name: string;
  location: string;
  description: string | null;
}

interface Props {
  laboratory?: Laboratory;
}

export function LaboratoryForm({ laboratory }: Props) {
  const router = useRouter();
  const isEditing = !!laboratory;

  const [form, setForm] = useState({
    name: laboratory?.name ?? "",
    location: laboratory?.location ?? "",
    description: laboratory?.description ?? "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = isEditing
      ? await updateLaboratory(laboratory!.id, form)
      : await createLaboratory(form);

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/admin/laboratories");
      router.refresh();
    }
  }

  return (
    <>
      <Link
        href="/admin/laboratories"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4"
      >
        <ArrowLeft size={16} />
        Back to laboratories
      </Link>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <Input
          id="name"
          label="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />

        <Input
          id="location"
          label="Location"
          value={form.location}
          onChange={(e) => setForm({ ...form, location: e.target.value })}
          required
          placeholder="e.g. Building A, Room 101"
        />

        <Textarea
          id="description"
          label="Description (optional)"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={3}
        />

        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={loading}>
            {loading ? "Saving..." : isEditing ? "Update Laboratory" : "Add Laboratory"}
          </Button>
          <Button type="button" variant="secondary" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </>
  );
}
