import { getSalesData } from "@/lib/data/sales-facts";
import { buildEmployeeAnalysis } from "@/features/employees/services/employee-analysis";
import { FilterBar } from "@/components/ui/FilterBar";
import { applyFilters, buildFilterOptions, parseFilters, type SearchParams } from "@/lib/filters";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { DataTable, EmptyState } from "@/components/ui/DataTable";
import { RevenueBarChart } from "@/components/ui/charts/RevenueBarChart";
import { formatCurrency, formatNumber } from "@/lib/format";

export default async function EmployeesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { facts: allFacts, employees, offices } = await getSalesData();
  const filters = parseFilters(await searchParams);
  const facts = applyFilters(allFacts, filters);
  const { repPerformance } = buildEmployeeAnalysis(facts, employees, offices);

  return (
    <div>
      <PageHeader
        title="Analisis Karyawan"
        description="Kinerja perwakilan penjualan: pendapatan, jumlah pelanggan, dan jumlah pesanan yang ditangani."
      />

      <FilterBar action="/employees" filters={filters} options={buildFilterOptions(allFacts)} />

      {facts.length === 0 ? (
        <Card>
          <EmptyState message="Tidak ada penjualan yang cocok dengan filter ini." />
        </Card>
      ) : (
        <>
          <Card title="Pendapatan per Perwakilan Penjualan">
            <RevenueBarChart
              data={repPerformance.map((r) => ({ label: r.name, revenue: r.revenue }))}
              height={Math.max(280, repPerformance.length * 32)}
            />
          </Card>

          <div className="mt-6">
            <Card title="Rincian Kinerja Perwakilan Penjualan">
              <DataTable
                rowKey={(row) => row.employeeNumber}
                rows={repPerformance}
                columns={[
                  { header: "Nama", render: (row) => row.name },
                  { header: "Jabatan", render: (row) => row.jobTitle },
                  { header: "Kantor", render: (row) => row.officeCity },
                  { header: "Pelanggan", align: "right", render: (row) => formatNumber(row.customers) },
                  { header: "Pesanan", align: "right", render: (row) => formatNumber(row.orders) },
                  { header: "Pendapatan", align: "right", render: (row) => formatCurrency(row.revenue) },
                ]}
              />
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
