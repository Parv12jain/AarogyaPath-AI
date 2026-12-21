
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { ChartPie } from "lucide-react";

import {
  currency,
  formatLabel,
} from "../utils/format";

const colors = [
  "#0f766e",
  "#14b8a6",
  "#38bdf8",
  "#6366f1",
  "#f59e0b",
  "#94a3b8",
  "#c084fc",
  "#64748b",
];

export default function CostBreakdown({ scenario }) {

  if (!scenario) return null;

  const data = Object.entries(
    scenario.cost_breakdown ?? {}
  )
    .map(([name, value]) => ({
      name: formatLabel(name),
      value: Number(value),
    }))
    .filter(
      (item) =>
        Number.isFinite(item.value) &&
        item.value > 0
    );

  const total = data.reduce(
    (sum, item) => sum + item.value,
    0
  );

  return (

    <section className="premium-card p-5 space-y-5">

      <div className="flex items-start
        justify-between gap-3">

        <div>
          <h2 className="font-bold text-lg
            text-slate-900">
            Itemized Cost Breakdown
          </h2>

          <p className="text-xs text-slate-500 mt-1">
            Understand the estimated expense distribution.
          </p>
        </div>

        <div className="bg-teal-50 text-teal-700
          rounded-xl p-3">
          <ChartPie size={22} />
        </div>

      </div>

      {data.length === 0 ? (

        <p className="text-sm text-slate-500
          py-12 text-center">
          Itemized cost information is unavailable.
        </p>

      ) : (

        <>

          <div className="relative h-64 min-w-0">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <PieChart>

                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="58%"
                  outerRadius="82%"
                  paddingAngle={2}
                  stroke="none"
                  isAnimationActive={false}
                >

                  {data.map((item, index) => (

                    <Cell
                      key={item.name}
                      fill={colors[index % colors.length]}
                    />

                  ))}

                </Pie>

                <Tooltip
                  formatter={(value) => currency(value)}
                />

              </PieChart>

            </ResponsiveContainer>

            <div className="absolute inset-0
              flex flex-col items-center justify-center
              pointer-events-none">

              <p className="text-xs text-slate-500">
                Breakdown total
              </p>

              <p className="text-xl font-bold
                text-slate-900 mt-1">
                {currency(total)}
              </p>

            </div>

          </div>

          <div className="space-y-3">

            {data.map((item, index) => {

              const percentage =
                total > 0
                  ? (item.value / total) * 100
                  : 0;

              return (

                <div key={item.name}
                  className="space-y-2">

                  <div className="flex items-center
                    justify-between gap-3 text-xs">

                    <span className="flex items-center
                      gap-2 text-slate-600">

                      <span
                        className="w-2.5 h-2.5
                          rounded-full shrink-0"
                        style={{
                          backgroundColor:
                            colors[index % colors.length],
                        }}
                      />

                      {item.name}

                    </span>

                    <div className="flex items-center
                      gap-3">

                      <span className="text-slate-400">
                        {percentage.toFixed(1)}%
                      </span>

                      <strong className="text-slate-800">
                        {currency(item.value)}
                      </strong>

                    </div>

                  </div>

                  <div className="h-1.5 bg-slate-100
                    rounded-full overflow-hidden">

                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor:
                          colors[index % colors.length],
                      }}
                    />

                  </div>

                </div>

              );

            })}

          </div>

          <div className="border-t border-slate-200
            pt-4 flex items-center justify-between">

            <p className="text-sm font-semibold
              text-slate-600">
              Breakdown total
            </p>

            <p className="text-xl font-bold text-teal-700">
              {currency(total)}
            </p>

          </div>

        </>

      )}

      <p className="text-[11px] text-slate-500">
        Synthetic cost components returned by the simulator.
        Actual medical expenses may differ.
      </p>

    </section>

  );
}
