"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronUp, ChevronDown, Circle } from "lucide-react";
import type { PortfolioRow } from "@/types/financials";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

type SortField =
  | "client_name"
  | "total_revenue"
  | "total_costs"
  | "margin"
  | "margin_pct";

interface PortfolioTableProps {
  rows: PortfolioRow[];
}

export function PortfolioTable({ rows }: PortfolioTableProps) {
  const [sortField, setSortField] = useState<SortField>("client_name");
  const [sortAsc, setSortAsc] = useState(true);

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  }

  const sortedRows = [...rows].sort((a, b) => {
    let cmp = 0;
    if (sortField === "client_name") {
      cmp = a.client_name.localeCompare(b.client_name);
    } else {
      const aVal = a[sortField] ?? 0;
      const bVal = b[sortField] ?? 0;
      cmp = (aVal as number) - (bVal as number);
    }
    return sortAsc ? cmp : -cmp;
  });

  if (rows.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-gray-400">
        No financial data yet. Add transactions from engagement detail pages.
      </p>
    );
  }

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field)
      return <span className="ml-1 inline-block w-3" />;
    return sortAsc ? (
      <ChevronUp className="ml-1 inline h-3 w-3" />
    ) : (
      <ChevronDown className="ml-1 inline h-3 w-3" />
    );
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
            <th
              className="cursor-pointer pb-2 pr-4 hover:text-gray-700"
              onClick={() => handleSort("client_name")}
            >
              Client
              <SortIcon field="client_name" />
            </th>
            <th className="pb-2 pr-4">Type</th>
            <th
              className="cursor-pointer pb-2 pr-4 text-right hover:text-gray-700"
              onClick={() => handleSort("total_revenue")}
            >
              Revenue
              <SortIcon field="total_revenue" />
            </th>
            <th
              className="cursor-pointer pb-2 pr-4 text-right hover:text-gray-700"
              onClick={() => handleSort("total_costs")}
            >
              Costs
              <SortIcon field="total_costs" />
            </th>
            <th
              className="cursor-pointer pb-2 pr-4 text-right hover:text-gray-700"
              onClick={() => handleSort("margin")}
            >
              Margin
              <SortIcon field="margin" />
            </th>
            <th
              className="cursor-pointer pb-2 pr-4 text-right hover:text-gray-700"
              onClick={() => handleSort("margin_pct")}
            >
              Margin %
              <SortIcon field="margin_pct" />
            </th>
            <th className="pb-2 text-center">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {sortedRows.map((row) => {
            const isProfitable = row.margin >= 0;
            return (
              <tr key={row.engagement_id} className="hover:bg-gray-50">
                <td className="py-3 pr-4">
                  <Link
                    href={`/pipeline/${row.engagement_id}`}
                    className="font-medium text-gray-900 hover:text-blue-600"
                  >
                    {row.client_name}
                  </Link>
                </td>
                <td className="py-3 pr-4 text-gray-500">
                  {row.project_type ?? "-"}
                </td>
                <td className="py-3 pr-4 text-right font-medium text-emerald-600">
                  {currencyFormatter.format(row.total_revenue)}
                </td>
                <td className="py-3 pr-4 text-right font-medium text-red-600">
                  {currencyFormatter.format(row.total_costs)}
                </td>
                <td
                  className={`py-3 pr-4 text-right font-medium ${
                    isProfitable ? "text-emerald-600" : "text-red-600"
                  }`}
                >
                  {currencyFormatter.format(row.margin)}
                </td>
                <td
                  className={`py-3 pr-4 text-right ${
                    isProfitable ? "text-emerald-600" : "text-red-600"
                  }`}
                >
                  {row.margin_pct != null
                    ? `${row.margin_pct.toFixed(1)}%`
                    : "-"}
                </td>
                <td className="py-3 text-center">
                  <Circle
                    className={`mx-auto h-3 w-3 ${
                      isProfitable
                        ? "fill-emerald-500 text-emerald-500"
                        : "fill-red-500 text-red-500"
                    }`}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
