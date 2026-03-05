"use client";

import { DollarSign, TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { PLSummary as PLSummaryType } from "@/types/financials";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

interface PLSummaryProps {
  financials: PLSummaryType;
}

export function PLSummaryCards({ financials }: PLSummaryProps) {
  const isProfitable = financials.margin >= 0;
  const marginPctDisplay =
    financials.margin_pct != null
      ? `${financials.margin_pct.toFixed(1)}%`
      : "0.0%";

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {/* Revenue card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Revenue</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900">
                {currencyFormatter.format(financials.total_revenue)}
              </p>
            </div>
            <div className="rounded-full bg-emerald-100 p-2.5">
              <DollarSign className="h-5 w-5 text-emerald-600" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Costs card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Costs</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900">
                {currencyFormatter.format(financials.total_costs)}
              </p>
            </div>
            <div className="rounded-full bg-red-100 p-2.5">
              <TrendingDown className="h-5 w-5 text-red-600" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Margin card — color-coded by profitability */}
      <Card
        className={
          isProfitable
            ? "border-emerald-200 bg-emerald-50"
            : "border-red-200 bg-red-50"
        }
      >
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p
                className={`text-sm font-medium ${
                  isProfitable ? "text-emerald-700" : "text-red-700"
                }`}
              >
                Margin
              </p>
              <p
                className={`mt-1 text-2xl font-semibold ${
                  isProfitable ? "text-emerald-900" : "text-red-900"
                }`}
              >
                {currencyFormatter.format(financials.margin)}{" "}
                <span className="text-base font-normal">
                  ({marginPctDisplay})
                </span>
              </p>
            </div>
            <div
              className={`rounded-full p-2.5 ${
                isProfitable ? "bg-emerald-200" : "bg-red-200"
              }`}
            >
              <TrendingUp
                className={`h-5 w-5 ${
                  isProfitable ? "text-emerald-700" : "text-red-700"
                }`}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
