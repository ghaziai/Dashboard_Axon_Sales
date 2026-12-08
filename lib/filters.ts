import type { SaleFact } from "@/lib/data/sales-facts";

export type SalesFilters = {
  year: string;
  productLine: string;
  country: string;
  status: string;
};

export type FilterOptions = {
  years: string[];
  productLines: string[];
  countries: string[];
  statuses: string[];
};

export type SearchParams = Record<string, string | string[] | undefined>;

// The source data has padded values (e.g. "Norway  "), so compare trimmed.
const clean = (value: string) => value.trim();

export function parseFilters(params: SearchParams): SalesFilters {
  const read = (key: string) => {
    const value = params[key];
    return clean((Array.isArray(value) ? value[0] : value) ?? "");
  };
  return {
    year: read("year"),
    productLine: read("productLine"),
    country: read("country"),
    status: read("status"),
  };
}

export function applyFilters(facts: SaleFact[], filters: SalesFilters): SaleFact[] {
  return facts.filter(
    (f) =>
      (!filters.year || f.orderDate.startsWith(`${filters.year}-`)) &&
      (!filters.productLine || clean(f.productLine) === filters.productLine) &&
      (!filters.country || clean(f.country) === filters.country) &&
      (!filters.status || clean(f.status) === filters.status),
  );
}

export function buildFilterOptions(facts: SaleFact[]): FilterOptions {
  const unique = (pick: (f: SaleFact) => string) =>
    [...new Set(facts.map((f) => clean(pick(f))))].sort((a, b) => a.localeCompare(b));
  return {
    years: unique((f) => f.orderDate.slice(0, 4)),
    productLines: unique((f) => f.productLine),
    countries: unique((f) => f.country),
    statuses: unique((f) => f.status),
  };
}
