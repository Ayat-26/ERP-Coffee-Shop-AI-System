"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import SectionTitle from "@/components/dashboard/shared/SectionTitle";

import type { SalesChartItem } from "@/types/dashboard";

interface SalesChartProps {
  data: SalesChartItem[];
}

const formatNumber = (value: number) =>
  new Intl.NumberFormat("ar-YE", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);

export default function SalesChart({ data }: SalesChartProps) {
  return (
    <section className="min-w-0 rounded-lg border border-border bg-surface p-3 sm:p-5">
      <SectionTitle title="مبيعات آخر 7 أيام" />

      <p className="mb-4 text-xs text-text-secondary">
        حركة المبيعات اليومية
      </p>

      <div className="h-[260px] w-full min-w-0 sm:h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 5, left: -15, bottom: 0 }}
          >
            <defs>
              <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#65432F" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#65432F" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="#EAE7E3"
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#75685F", fontSize: 11 }}
              tickMargin={10}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#75685F", fontSize: 11 }}
              tickFormatter={formatNumber}
              width={45}
            />

            <Tooltip
              formatter={(value) => [
                `${new Intl.NumberFormat("ar-YE").format(Number(value))} ر.ي`,
                "المبيعات",
              ]}
              contentStyle={{
                border: "1px solid #EAE7E3",
                borderRadius: "8px",
                fontSize: "12px",
                direction: "rtl",
              }}
            />

            <Area
              type="monotone"
              dataKey="total_sales"
              stroke="#65432F"
              strokeWidth={2}
              fill="url(#salesGradient)"
              activeDot={{ r: 5, fill: "#65432F" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}