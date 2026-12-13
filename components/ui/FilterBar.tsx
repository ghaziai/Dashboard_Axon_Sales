import Form from "next/form";
import Link from "next/link";
import type { FilterOptions, SalesFilters } from "@/lib/filters";

const FIELDS: { name: keyof SalesFilters; label: string; options: keyof FilterOptions }[] = [
  { name: "year", label: "Tahun", options: "years" },
  { name: "productLine", label: "Lini Produk", options: "productLines" },
  { name: "country", label: "Negara", options: "countries" },
  { name: "status", label: "Status Pesanan", options: "statuses" },
];

export function FilterBar({
  action,
  filters,
  options,
}: {
  action: string;
  filters: SalesFilters;
  options: FilterOptions;
}) {
  const active = Object.values(filters).some(Boolean);

  return (
    // The key resets the uncontrolled selects when the URL changes (back button, reset link).
    <Form
      key={JSON.stringify(filters)}
      action={action}
      className="mb-6 flex flex-wrap items-end gap-3 rounded-xl border border-zinc-200 bg-white p-4"
    >
      {FIELDS.map((field) => (
        <label key={field.name} className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
          {field.label}
          <select
            name={field.name}
            defaultValue={filters[field.name]}
            className="min-w-36 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-sm text-zinc-900"
          >
            <option value="">Semua</option>
            {options[field.options].map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      ))}
      <button
        type="submit"
        className="rounded-lg bg-zinc-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-zinc-700"
      >
        Terapkan
      </button>
      {active && (
        <Link href={action} className="py-1.5 text-sm text-zinc-600 underline">
          Reset
        </Link>
      )}
    </Form>
  );
}
