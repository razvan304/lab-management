import { requireAuth } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { StatusBadge } from "@/components/status-badge";
import Link from "next/link";
import { Microscope } from "lucide-react";

interface Props {
  searchParams: Promise<{
    search?: string;
    category?: string;
    laboratory?: string;
    status?: string;
  }>;
}

export default async function EquipmentPage({ searchParams }: Props) {
  await requireAuth();
  const params = await searchParams;

  const where: Record<string, unknown> = {};

  if (params.search) {
    where.OR = [
      { name: { contains: params.search, mode: "insensitive" } },
      { inventoryCode: { contains: params.search, mode: "insensitive" } },
    ];
  }
  if (params.category) {
    where.category = params.category;
  }
  if (params.laboratory) {
    where.laboratoryId = params.laboratory;
  }
  if (params.status) {
    where.status = params.status;
  }

  const [equipment, categories, laboratories] = await Promise.all([
    prisma.equipment.findMany({
      where,
      include: { laboratory: true },
      orderBy: { name: "asc" },
    }),
    prisma.equipment.findMany({
      select: { category: true },
      distinct: ["category"],
    }),
    prisma.laboratory.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Equipment</h1>
        <p className="text-gray-500 mt-1">Browse and search laboratory equipment</p>
      </div>

      {/* Filters */}
      <form className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <input
              id="search"
              name="search"
              type="text"
              placeholder="Name or inventory code..."
              defaultValue={params.search ?? ""}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              id="category"
              name="category"
              defaultValue={params.category ?? ""}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.category} value={c.category}>
                  {c.category}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="laboratory" className="block text-sm font-medium text-gray-700 mb-1">
              Laboratory
            </label>
            <select
              id="laboratory"
              name="laboratory"
              defaultValue={params.laboratory ?? ""}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">All laboratories</option>
              {laboratories.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              id="status"
              name="status"
              defaultValue={params.status ?? ""}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">All statuses</option>
              <option value="AVAILABLE">Available</option>
              <option value="BOOKED">Booked</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
          >
            Filter
          </button>
          <Link
            href="/equipment"
            className="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-50 transition-colors"
          >
            Clear
          </Link>
        </div>
      </form>

      {/* Equipment Grid */}
      {equipment.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <Microscope className="mx-auto h-12 w-12 text-gray-300" />
          <h3 className="mt-4 text-lg font-medium text-gray-900">No equipment found</h3>
          <p className="mt-2 text-gray-500">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {equipment.map((item) => (
            <Link
              key={item.id}
              href={`/equipment/${item.id}`}
              className="bg-white rounded-lg border border-gray-200 p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-gray-900 text-sm">{item.name}</h3>
                <StatusBadge status={item.status} />
              </div>
              <div className="space-y-1 text-sm text-gray-500">
                <p>Code: {item.inventoryCode}</p>
                <p>Category: {item.category}</p>
                <p>Lab: {item.laboratory.name}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
