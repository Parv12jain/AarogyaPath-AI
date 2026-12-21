
import {
  Layers,
  Wallet,
  IndianRupee,
  MapPin,
} from "lucide-react";

import { currency } from "../utils/format";

export default function ScenarioSummary({ summary }) {
  if (!summary) return null;

  const stats = [
    {
      title: "Scenarios evaluated",
      value: summary.total_scenarios,
      description: "Financial combinations evaluated",
      icon: Layers,
      color: "bg-indigo-50 text-indigo-700",
    },
    {
      title: "Catalog affordable",
      value: summary.catalog_affordable_scenarios,
      description: "Options within catalog budget",
      icon: Wallet,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      title: "Lowest catalog cost",
      value: currency(summary.lowest_catalog_total),
      description: "Lowest evaluated catalog total",
      icon: IndianRupee,
      color: "bg-teal-50 text-teal-700",
    },
    {
      title: "Cities compared",
      value: summary.cities_compared?.length ?? 0,
      description: "Geographical coverage",
      icon: MapPin,
      color: "bg-sky-50 text-sky-700",
    },
  ];

  return (
    <div className="grid sm:grid-cols-2 2xl:grid-cols-4 gap-4">

      {stats.map(({
        title,
        value,
        description,
        icon: Icon,
        color,
      }) => (

        <div
          key={title}
          className="premium-card p-5 min-w-0"
        >

          <div className="flex items-center
            justify-between gap-2">

            <p className="text-xs font-medium
              text-slate-500">
              {title}
            </p>

            <div className={`p-2.5 rounded-xl ${color}`}>
              <Icon size={20} />
            </div>

          </div>

          <p className="text-2xl font-bold
            tracking-tight text-slate-900 mt-4">
            {value ?? "—"}
          </p>

          <p className="text-[11px]
            text-slate-500 mt-2">
            {description}
          </p>

        </div>

      ))}

    </div>
  );
}
