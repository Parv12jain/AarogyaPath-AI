
import {
  ShieldCheck,
  AlertTriangle,
  AlertCircle,
  Info,
  Wallet,
  Lightbulb,
  TrendingUp,
} from "lucide-react";

import { currency } from "../utils/format";

// NORMALIZE KNOWN BACKEND RISK LABELS

const riskMapping = {
  within_interval_budget: "low",
  above_budget: "high",
  low: "low",
  moderate: "moderate",
  high: "high",
  unknown: "unknown",
};

// RISK PRESENTATION

const riskConfig = {

  low: {
    title: "Low financial risk",
    icon: ShieldCheck,
    style:
      "bg-emerald-50 text-emerald-800 border-emerald-100",
  },

  moderate: {
    title: "Moderate financial risk",
    icon: AlertTriangle,
    style:
      "bg-amber-50 text-amber-800 border-amber-100",
  },

  high: {
    title: "High financial risk",
    icon: AlertCircle,
    style:
      "bg-red-50 text-red-800 border-red-100",
  },

  unknown: {
    title: "Financial risk not determined",
    icon: Info,
    style:
      "bg-slate-50 text-slate-700 border-slate-200",
  },

};

export default function FinancialInsight({ hospital }) {

  const analysis = hospital.financial_analysis;

  if (!analysis) return null;

  const rawRisk = analysis.risk_level;

  const risk = riskMapping[rawRisk] ?? "unknown";

  const config = riskConfig[risk];

  const RiskIcon = config.icon;

  const utilization =
    analysis.budget_utilization != null
      ? Number(analysis.budget_utilization)
      : null;

  const hasUtilization =
    utilization != null &&
    Number.isFinite(utilization);

  const remaining = analysis.remaining_budget;

  const additional =
    analysis.additional_budget_for_upper_estimate;

  return (

    <div className="space-y-4
      border-t border-slate-200 pt-4">

      {/* FINANCIAL INTELLIGENCE HEADER */}

      <div className="flex items-center gap-2">

        <div className="bg-teal-50 text-teal-700
          p-2 rounded-lg">

          <Wallet size={17} />

        </div>

        <h4 className="font-bold text-sm
          text-slate-800">

          Financial Intelligence

        </h4>

      </div>

      {/* BUDGET UTILIZATION */}

      {hasUtilization && (

        <div className="space-y-2.5">

          <div className="flex items-center
            justify-between gap-3">

            <p className="text-xs text-slate-500">

              Catalog budget utilization

            </p>

            <span className={`text-sm font-bold ${
              utilization > 100
                ? "text-red-600"
                : "text-teal-700"
            }`}>

              {utilization.toFixed(1)}%

            </span>

          </div>

          <div
            role="progressbar"
            aria-label="Catalog budget utilization"
            aria-valuemin={0}
            aria-valuemax={Math.max(100, utilization)}
            aria-valuenow={Math.max(0, utilization)}
            aria-valuetext={`${utilization.toFixed(1)} percent`}
            className="h-2.5 bg-slate-100
              rounded-full overflow-hidden"
          >

            <div
              className={`h-full rounded-full
                transition-all duration-500 ${
                  utilization > 100
                    ? "bg-red-500"
                    : "bg-gradient-to-r from-teal-400 to-teal-700"
                }`}
              style={{
                width: `${Math.min(
                  100,
                  Math.max(0, utilization)
                )}%`,
              }}
            />

          </div>

          <div className="flex justify-between
            text-[10px] text-slate-400">

            <span>0%</span>

            <span>Budget limit · 100%</span>

          </div>

        </div>

      )}

      {/* REMAINING BUDGET OR SHORTFALL */}

      {remaining != null && (

        <div className="flex items-center
          justify-between gap-3 rounded-xl
          bg-slate-50 border border-slate-100 p-3">

          <p className="text-xs text-slate-600">

            {remaining >= 0
              ? "Remaining catalog budget"
              : "Catalog budget shortfall"}

          </p>

          <p className={`font-bold text-sm ${
            remaining >= 0
              ? "text-emerald-700"
              : "text-red-700"
          }`}>

            {currency(Math.abs(remaining))}

          </p>

        </div>

      )}

      {/* FINANCIAL RISK ASSESSMENT */}

      <div className={`border rounded-xl p-3
        ${config.style}`}>

        <div className="flex items-start gap-2">

          <RiskIcon
            size={19}
            className="shrink-0 mt-0.5"
          />

          <div>

            <p className="font-bold text-xs">

              {config.title}

            </p>

            <p className="text-xs mt-2
              leading-relaxed">

              {analysis.risk_explanation ||
                "Insufficient information to explain financial risk."}

            </p>

            {risk === "unknown" &&
              rawRisk &&
              rawRisk !== "unknown" && (

                <p className="text-[10px] mt-2">

                  Backend assessment:{" "}
                  {String(rawRisk).replaceAll("_", " ")}

                </p>

              )}

          </div>

        </div>

      </div>

      {/* ADDITIONAL BUDGET REQUIREMENT */}

      {additional > 0 && (

        <div className="rounded-xl bg-slate-50
          border border-slate-100 p-3">

          <div className="flex items-start gap-2">

            <TrendingUp
              size={17}
              className="text-slate-500 shrink-0"
            />

            <div>

              <p className="text-xs text-slate-500">

                Additional budget to cover upper estimate

              </p>

              <p className="text-xl font-bold
                text-slate-800 mt-2">

                {currency(additional)}

              </p>

              <p className="text-[10px]
                text-slate-500 mt-1">

                Based on the ML prediction interval,
                not a guaranteed final cost.

              </p>

            </div>

          </div>

        </div>

      )}

      {/* EXPLAINABLE RECOMMENDATION */}

      {hospital.recommendation_reason && (

        <div className="rounded-xl
          bg-teal-50 border border-teal-100 p-3">

          <div className="flex items-start gap-2">

            <Lightbulb
              size={18}
              className="text-teal-700 shrink-0"
            />

            <div>

              <p className="font-bold text-xs
                text-teal-800">

                Why this option?

              </p>

              <p className="text-xs text-teal-800
                leading-relaxed mt-2">

                {hospital.recommendation_reason}

              </p>

            </div>

          </div>

        </div>

      )}

      <p className="text-[10px]
        text-slate-500 leading-relaxed">

        Rule-based financial assessment using
        synthetic data. Risk labels are not probabilities
        or clinical recommendations.

      </p>

    </div>

  );
}
