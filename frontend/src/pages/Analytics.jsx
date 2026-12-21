
import { useEffect, useState } from "react";

import {
  Hospital,
  Database,
  MapPin,
  Stethoscope,
  Activity,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";

import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";

import { getAnalytics } from "../api/client";
import { currency, getError } from "../utils/format";
import StatCard from "../components/Statcard";

const colors = [
  "#0f766e",
  "#6366f1",
  "#f59e0b",
];

const panelClass =
  "bg-white border border-slate-200 rounded-2xl p-5";

export default function Analytics() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getAnalytics()
      .then(setData)
      .catch((err) => setError(getError(err)));
  }, []);

  if (error) {
    return (
      <p className="bg-red-50 text-red-700 p-4 rounded-xl">
        {error}
      </p>
    );
  }

  if (!data) {
    return (
      <LoaderCircle
        size={36}
        className="animate-spin text-teal-700 mx-auto mt-20"
      />
    );
  }

  const stats = data.stats;

  return (
    <div className="space-y-6">

      <div>

        <h1 className="text-3xl font-bold">
          Healthcare Analytics
        </h1>

        <p className="text-slate-500 mt-2">
          Dataset insights and machine learning transparency.
        </p>

      </div>

      <div className="bg-amber-50 text-amber-800
        rounded-xl p-4 text-sm">
        Public demonstration dashboard.
        All statistics describe synthetic data.
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">

        <StatCard
          title="Healthcare facilities"
          value={stats.hospitals}
          icon={Hospital}
        />

        <StatCard
          title="Treatment catalog"
          value={stats.treatments}
          icon={Stethoscope}
        />

        <StatCard
          title="Pricing records"
          value={stats.pricing_records}
          icon={Database}
        />

        <StatCard
          title="Supported cities"
          value={stats.cities}
          icon={MapPin}
        />

        <StatCard
          title="Diagnostic services"
          value={stats.diagnostics}
          icon={Activity}
        />

        <StatCard
          title="Government schemes"
          value={stats.schemes}
          icon={ShieldCheck}
        />

      </div>

      <div className="grid lg:grid-cols-2 gap-5">

        <div className={panelClass}>

          <h2 className="font-bold text-lg mb-5">
            Facilities by City
          </h2>

          <div className="h-72">

            <ResponsiveContainer width="100%" height="100%">

              <BarChart data={data.city_distribution}>

                <CartesianGrid strokeDasharray="3 3" />

                <XAxis dataKey="city" />

                <YAxis allowDecimals={false} />

                <Tooltip />

                <Bar
                  dataKey="count"
                  name="Facilities"
                  fill="#0f766e"
                  radius={[6, 6, 0, 0]}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>

        <div className={panelClass}>

          <h2 className="font-bold text-lg mb-5">
            Hospital Categories
          </h2>

          <div className="h-72">

            <ResponsiveContainer width="100%" height="100%">

              <PieChart>

                <Pie
                  data={data.category_distribution}
                  dataKey="count"
                  nameKey="category"
                  innerRadius={60}
                  outerRadius={100}
                >

                  {data.category_distribution.map(
                    (item, index) => (
                      <Cell
                        key={item.category}
                        fill={colors[index % colors.length]}
                      />
                    )
                  )}

                </Pie>

                <Tooltip />

                <Legend />

              </PieChart>

            </ResponsiveContainer>

          </div>

        </div>

      </div>

      <div className={panelClass}>

        <h2 className="font-bold text-lg mb-5">
          Average Catalog Treatment Costs
        </h2>

        <p className="text-xs text-slate-500 mb-4">
          Average across available synthetic pricing scenarios.
        </p>

        <div className="h-[450px]">

          <ResponsiveContainer width="100%" height="100%">

            <BarChart
              data={data.treatment_costs}
              layout="vertical"
              margin={{ left: 25, right: 25 }}
            >

              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                type="number"
                tickFormatter={(value) =>
                  `₹${Math.round(value / 1000)}k`
                }
              />

              <YAxis
                type="category"
                dataKey="treatment"
                width={130}
                tick={{ fontSize: 11 }}
              />

              <Tooltip formatter={(value) => currency(value)} />

              <Bar
                dataKey="average_cost"
                name="Average catalog cost"
                fill="#14b8a6"
                radius={[0, 6, 6, 0]}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>

      </div>

      <div className={panelClass}>

        <h2 className="font-bold text-lg">
          Machine Learning Performance
        </h2>

        <p className="text-sm text-slate-500 mt-2">
          Saved evaluation metrics from our trained model.
          Synthetic evaluation is not clinical validation.
        </p>

        {Object.keys(data.model_metrics ?? {}).length > 0 ? (

          <pre className="bg-slate-50 p-4 rounded-xl
            mt-4 text-xs overflow-x-auto whitespace-pre-wrap">

            {JSON.stringify(data.model_metrics, null, 2)}

          </pre>

        ) : (

          <p className="text-slate-500 mt-4">
            Saved metrics file is unavailable.
          </p>

        )}

      </div>

    </div>
  );
}
