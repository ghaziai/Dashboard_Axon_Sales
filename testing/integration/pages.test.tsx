import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import OverviewPage from "@/app/page";
import SalesPage from "@/app/sales/page";
import EmployeesPage from "@/app/employees/page";
import OfficesPage from "@/app/offices/page";
import InsightsPage from "@/app/insights/page";
import ErrorState from "@/app/error";
import type { SearchParams } from "@/lib/filters";

// Supabase is the only thing replaced: filtering, aggregation and rendering are real.
vi.mock("@/lib/data/sales-facts", async (importOriginal) => {
  const fixtures = await import("../unit/fixtures");
  return {
    ...(await importOriginal<typeof import("@/lib/data/sales-facts")>()),
    getSalesData: async () => ({
      facts: fixtures.SAMPLE_FACTS,
      products: fixtures.SAMPLE_PRODUCTS,
      customers: fixtures.SAMPLE_CUSTOMERS,
      employees: fixtures.SAMPLE_EMPLOYEES,
      offices: fixtures.SAMPLE_OFFICES,
    }),
  };
});

type Page = (props: { searchParams: Promise<SearchParams> }) => Promise<React.ReactElement>;

const render = async (page: Page, params: SearchParams = {}) =>
  renderToStaticMarkup(await page({ searchParams: Promise.resolve(params) }));

const EMPTY_MESSAGE = "Tidak ada penjualan yang cocok dengan filter ini.";

const PAGES: [string, Page][] = [
  ["/", OverviewPage],
  ["/sales", SalesPage],
  ["/employees", EmployeesPage],
  ["/offices", OfficesPage],
  ["/insights", InsightsPage],
];

describe.each(PAGES)("halaman %s", (route, page) => {
  it("menampilkan data dan filter yang mengarah ke halaman itu sendiri", async () => {
    const html = await render(page);
    expect(html).toContain(`action="${route}"`);
    expect(html).toContain("<table");
    expect(html).not.toContain(EMPTY_MESSAGE);
  });

  it("menampilkan status kosong bila filter tidak cocok", async () => {
    const html = await render(page, { country: "Japan", status: "Cancelled" });
    expect(html).toContain(EMPTY_MESSAGE);
    expect(html).not.toContain("<table");
  });
});

describe("filter pada Ikhtisar", () => {
  it("menghitung ulang angka dan mempertahankan pilihan", async () => {
    const html = await render(OverviewPage, { year: "2024" });
    expect(html).toContain("Gizmo C");
    expect(html).not.toContain("Widget A");
    expect(html).toMatch(/<option value="2024" selected="">/);
    expect(html).toContain("Reset");
  });
});

describe("status error", () => {
  it("menampilkan pesan dan tombol coba lagi", () => {
    const html = renderToStaticMarkup(
      createElement(ErrorState, { error: new Error("Koneksi gagal"), reset: () => {} }),
    );
    expect(html).toContain("Koneksi gagal");
    expect(html).toContain("Coba lagi");
  });
});
