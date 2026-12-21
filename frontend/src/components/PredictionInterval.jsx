
import {
  ChartNoAxesCombined,
  Info,
  TrendingUp,
} from "lucide-react";

import { currency } from "../utils/format";

export default function PredictionInterval({
  scenario,
  budget,
}) {

  if (!scenario) return null;

  const prediction = scenario.ml_prediction;

  const lower =
    scenario.lower_estimate ??
    prediction?.lower_estimate;

  const estimated =
    scenario.predicted_total ??
    prediction?.estimated_cost;

  const upper =
    scenario.upper_estimate ??
    prediction?.upper_estimate;

  const values = [lower, estimated, upper, budget];

  const valid = values.every(
    (value) =>
      value != null &&
      Number.isFinite(Number(value)) &&
      Number(value) >= 0
  ) && lower <= estimated && estimated <= upper;

  const scaleMax = valid
    ? Math.max(upper, estimated, budget, 1) * 1.15
    : 1;

  const position = (value) =>
    Math.max(
      0,
      Math.min(100, Number(value) / scaleMax * 100)
    );

  const additional = valid
    ? Math.max(0, upper - budget)
    : null;

  return (

    <section className="premium-card p-5 md:p-6
      space-y-6">

      <div className="flex items-start
        justify-between gap-3">

        <div>

          <h2 className="text-lg font-bold
            text-slate-900">
            Financial Uncertainty Analysis
          </h2>

          <p className="text-xs text-slate-500 mt-1">
            Compare the ML prediction interval
            with your available budget.
          </p>

        </div>

        <div className="bg-teal-50 text-teal-700
          rounded-xl p-3">

          <ChartNoAxesCombined size={22} />

        </div>

      </div>

      <div className="grid sm:grid-cols-3 gap-3">

        {[
          ["Lower estimate", lower],
          ["ML prediction", estimated],
          ["Upper estimate", upper],
        ].map(([label, value]) => (

          <div
            key={label}
            className="bg-slate-50 border
              border-slate-100 rounded-xl p-4"
          >

            <p className="text-xs text-slate-500">
              {label}
            </p>

            <p className="text-xl font-bold
              text-slate-900 mt-2">
              {currency(value)}
            </p>

          </div>

        ))}

      </div>

      {valid ? (

        <>

          <div className="rounded-2xl bg-slate-50
            border border-slate-100 p-5">

            <div className="flex justify-between
              items-center gap-3">

              <p className="text-xs font-medium
                text-slate-500">
                Estimated cost range
              </p>

              <p className="text-xs font-semibold
                text-amber-700">
                Budget: {currency(budget)}
              </p>

            </div>

            <div
              className="relative h-24 mt-5"
              role="img"
              aria-label={
                `Prediction interval ${currency(lower)}
                to ${currency(upper)}, predicted cost
                ${currency(estimated)}, budget
                ${currency(budget)}`
              }
            >

              {/* BASE AXIS */}

              <div className="absolute top-10
                w-full h-2 rounded-full bg-slate-200" />

              {/* PREDICTION INTERVAL */}

              <div
                className="absolute top-9 h-4
                  rounded-full bg-teal-300"
                style={{
                  left: `${position(lower)}%`,
                  width: `${
                    position(upper) - position(lower)
                  }%`,
                }}
              />

              {/* ML POINT ESTIMATE */}

              <div
                className="absolute top-8 w-6 h-6
                  rounded-full bg-teal-700
                  border-4 border-white shadow-sm
                  -translate-x-1/2 z-10"
                style={{
                  left: `${position(estimated)}%`,
                }}
              />

              {/* AVAILABLE BUDGET MARKER */}

              <div
                className="absolute top-3 h-16
                  border-l-2 border-dashed
                  border-amber-500 z-20"
                style={{
                  left: `${position(budget)}%`,
                }}
              />

              <div className="absolute bottom-0
                left-0 right-0 flex justify-between
                text-[10px] text-slate-500">

                <span>₹0</span>

                <span>{currency(scaleMax / 2)}</span>

                <span>{currency(scaleMax)}</span>

              </div>

            </div>

            <div className="flex flex-wrap
              gap-x-5 gap-y-2 mt-5
              text-[11px] text-slate-500">

              <span className="flex items-center gap-2">
                <span className="w-4 h-2
                  bg-teal-300 rounded-full" />
                Prediction interval
              </span>

              <span className="flex items-center gap-2">
                <span className="w-3 h-3
                  bg-teal-700 rounded-full" />
                ML prediction
              </span>

              <span className="flex items-center gap-2">
                <span className="w-4 border-t-2
                  border-dashed border-amber-500" />
                Available budget
              </span>

            </div>

          </div>

          <div className={`rounded-xl border p-4 ${
            additional > 0
              ? "bg-amber-50 border-amber-100"
              : "bg-emerald-50 border-emerald-100"
          }`}>

            <div className="flex items-start gap-3">

              <TrendingUp
                size={21}
                className="text-slate-600 shrink-0"
              />

              <div>

                <p className="text-xs text-slate-600">
                  Additional budget to cover upper estimate
                </p>

                <p className="text-2xl font-bold
                  text-slate-900 mt-2">
                  {currency(additional)}
                </p>

                <p className="text-xs text-slate-600
                  mt-2">

                  {additional === 0
                    ? "The ML interval fits within your available budget."
                    : lower > budget
                    ? "The entire ML interval exceeds your available budget."
                    : "The upper ML estimate exceeds your available budget."}

                </p>

              </div>

            </div>

          </div>

        </>

      ) : (

        <p className="text-sm text-slate-500">
          A complete prediction interval is unavailable.
        </p>

      )}

      <div className="flex items-start gap-2
        text-[11px] text-slate-500">

        <Info size={15} className="shrink-0" />

        <p>
          Prediction intervals target 90% coverage
          on synthetic data. Real-world coverage has
          not been established, and costs are not guaranteed.
        </p>

      </div>

    </section>

  );
}
