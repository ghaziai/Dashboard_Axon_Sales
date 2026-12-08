import { getSalesData } from "@/lib/data/sales-facts";
import { buildInsights } from "@/features/analytics/services/insights";
import { FilterBar } from "@/components/ui/FilterBar";
import { applyFilters, buildFilterOptions, parseFilters, type SearchParams } from "@/lib/filters";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { DataTable, EmptyState } from "@/components/ui/DataTable";
import { formatCurrency, formatNumber } from "@/lib/format";

export default async function InsightsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { facts: allFacts, products, employees, offices } = await getSalesData();
  const filters = parseFilters(await searchParams);
  const facts = applyFilters(allFacts, filters);
  const { productOverlap, repCorrelation } = buildInsights(
    facts,
    products.filter((p) => facts.some((f) => f.productCode === p.productCode)),
    employees,
    offices,
  );

  return (
    <div>
      <PageHeader
        title="Wawasan Lanjutan"
        description="Pertanyaan analitik lintas-entitas yang tidak terikat pada satu domain fitur."
      />

      <FilterBar action="/insights" filters={filters} options={buildFilterOptions(allFacts)} />

      {facts.length === 0 ? (
        <Card>
          <EmptyState message="Tidak ada penjualan yang cocok dengan filter ini." />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card title="Produk terlaris vs. produk berpendapatan tertinggi">
              <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
                Dari {productOverlap.topByQuantity.length} produk dengan kuantitas terjual tertinggi,{" "}
                <strong>{productOverlap.overlapCount} produk</strong> juga masuk daftar
                produk dengan pendapatan tertinggi — kuantitas tinggi tidak selalu berarti
                pendapatan tertinggi, karena harga per unit berbeda-beda antar produk.
              </p>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    Top 5 Kuantitas
                  </p>
                  <ol className="list-inside list-decimal space-y-1 text-zinc-700 dark:text-zinc-300">
                    {productOverlap.topByQuantity.map((name) => (
                      <li key={name}>{name}</li>
                    ))}
                  </ol>
                </div>
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    Top 5 Pendapatan
                  </p>
                  <ol className="list-inside list-decimal space-y-1 text-zinc-700 dark:text-zinc-300">
                    {productOverlap.topByRevenue.map((name) => (
                      <li key={name}>{name}</li>
                    ))}
                  </ol>
                </div>
              </div>
            </Card>

            <Card title="Jumlah pelanggan vs. pendapatan per perwakilan penjualan">
              <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
                Koefisien korelasi Pearson antara jumlah pelanggan yang ditangani dan
                pendapatan yang dihasilkan per perwakilan penjualan:{" "}
                <strong>
                  {repCorrelation.correlation === null
                    ? "tidak dapat dihitung"
                    : repCorrelation.correlation.toFixed(2)}
                </strong>
                {repCorrelation.correlation !== null && (
                  <>
                    {" "}
                    (
                    {Math.abs(repCorrelation.correlation) > 0.6
                      ? "korelasi kuat"
                      : Math.abs(repCorrelation.correlation) > 0.3
                        ? "korelasi sedang"
                        : "korelasi lemah"}
                    ).
                  </>
                )}
              </p>
              <DataTable
                rowKey={(row) => row.name}
                rows={repCorrelation.points}
                columns={[
                  { header: "Perwakilan", render: (row) => row.name },
                  { header: "Pelanggan", align: "right", render: (row) => formatNumber(row.customers) },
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
