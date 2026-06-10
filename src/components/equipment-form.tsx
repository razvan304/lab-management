"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { createEquipment, updateEquipment } from "@/actions/equipment";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface Laboratory {
  id: string;
  name: string;
}

interface Equipment {
  id: string;
  name: string;
  inventoryCode: string;
  category: string;
  description: string | null;
  technicalSpecifications: string | null;
  usageInstructions: string | null;
  status: string;
  laboratoryId: string;
  imageUrl: string | null;
  manualUrl: string | null;
}

interface Props {
  laboratories: Laboratory[];
  equipment?: Equipment;
}

export function EquipmentForm({ laboratories, equipment }: Props) {
  const router = useRouter();
  const isEditing = !!equipment;

  const [form, setForm] = useState({
    name: equipment?.name ?? "",
    inventoryCode: equipment?.inventoryCode ?? "",
    category: equipment?.category ?? "",
    description: equipment?.description ?? "",
    technicalSpecifications: equipment?.technicalSpecifications ?? "",
    usageInstructions: equipment?.usageInstructions ?? "",
    status: equipment?.status ?? "AVAILABLE",
    laboratoryId: equipment?.laboratoryId ?? "",
    imageUrl: equipment?.imageUrl ?? "",
    manualUrl: equipment?.manualUrl ?? "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = isEditing
      ? await updateEquipment(equipment!.id, form)
      : await createEquipment(form);

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/admin/equipment");
      router.refresh();
    }
  }

  return (
    <>
      <Link
        href="/admin/equipment"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4"
      >
        <ArrowLeft size={16} />
        Back to equipment list
      </Link>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="name"
            label="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            id="inventoryCode"
            label="Inventory Code"
            value={form.inventoryCode}
            onChange={(e) => setForm({ ...form, inventoryCode: e.target.value })}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="category"
            label="Category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            required
          />
          <div className="space-y-1">
            <label htmlFor="laboratoryId" className="block text-sm font-medium text-gray-700">
              Laboratory
            </label>
            <select
              id="laboratoryId"
              value={form.laboratoryId}
              onChange={(e) => setForm({ ...form, laboratoryId: e.target.value })}
              required
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Select laboratory</option>
              {laboratories.map((lab) => (
                <option key={lab.id} value={lab.id}>
                  {lab.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="status" className="block text-sm font-medium text-gray-700">
            Status
          </label>
          <select
            id="status"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="AVAILABLE">Available</option>
            <option value="BOOKED">Booked</option>
            <option value="MAINTENANCE">Maintenance</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>

        <Textarea
          id="description"
          label="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={2}
        />

        <Textarea
          id="technicalSpecifications"
          label="Technical Specifications"
          value={form.technicalSpecifications}
          onChange={(e) => setForm({ ...form, technicalSpecifications: e.target.value })}
          rows={3}
        />

        <Textarea
          id="usageInstructions"
          label="Usage Instructions"
          value={form.usageInstructions}
          onChange={(e) => setForm({ ...form, usageInstructions: e.target.value })}
          rows={3}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="imageUrl"
            label="Image URL (optional)"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
          />
          <Input
            id="manualUrl"
            label="Manual URL (optional)"
            value={form.manualUrl}
            onChange={(e) => setForm({ ...form, manualUrl: e.target.value })}
          />
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={loading}>
            {loading ? "Saving..." : isEditing ? "Update Equipment" : "Add Equipment"}
          </Button>
          <Button type="button" variant="secondary" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </>
  );
}
