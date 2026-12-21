
import {
  Hospital,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ChartNoAxesCombined,
  BedDouble,
  ShieldCheck,
  IndianRupee,
} from "lucide-react";

import {
  currency,
  formatLabel,
} from "../utils/format";

import FinancialInsight from "./FinancialInsight";

const categoryStyles = {
  government:
    "bg-teal-50 text-teal-700 border-teal-100",
  private:
    "bg-indigo-50 text-indigo-700 border-indigo-100",
  trust:
    "bg-amber-50 text-amber-700 border-amber-100",
};

export default function HospitalCard({ hospital }) {

  const prediction = hospital.ml_prediction;

  const total =
    hospital.catalog_total ??
    hospital.estimated_medical_total ??
    hospital.medical_total;

  const lower =
    hospital.lower_estimate ??
    prediction?.lower_estimate;

  const upper =
    hospital.upper_estimate ??
    prediction?.upper_estimate;

  const estimated =
    hospital.predicted_total ??
    prediction?.estimated_cost;

  const affordable =
    hospital.financial_analysis?.catalog_within_budget ??
    hospital.within_budget;

  const category =
    hospital.hospital_category ??
    hospital.category;

  return (

    <article className="premium-card
      p-4 sm:p-5 space-y-5 min-w-0">

      {/* HOSPITAL HEADER */}

      <div className="flex items-start gap-3">

        <div className="w-12 h-12
          rounded-2xl bg-teal-50 text-teal-700
          flex items-center justify-center
          shrink-0">

          <Hospital size={25} />

        </div>

        <div className="flex-1 min-w-0">

          <h3 className="font-bold
            text-slate-900 leading-snug
            break-words">

            {hospital.hospital_name}

          </h3>

          <p className="flex items-center gap-1.5
            text-xs text-slate-500 mt-2">

            <MapPin size={14} />

            {hospital.city}

          </p>

          <div className="flex flex-wrap
            items-center gap-2 mt-3">

            {category && (

              <span className={`border rounded-lg
                px-2 py-1 text-[10px]
                font-medium ${
                  categoryStyles[category] ||
                  "bg-slate-50 text-slate-600 border-slate-200"
                }`}>

                {formatLabel(category)}

              </span>

            )}

            {hospital.room_category && (

              <span className="flex items-center
                gap-1 text-[10px] text-slate-600
                bg-slate-100 px-2 py-1 rounded-lg">

                <BedDouble size={12} />

                {formatLabel(hospital.room_category)}

              </span>

            )}

          </div>

        </div>

        {hospital.rank != null && (

          <div className="shrink-0 rounded-lg
            bg-slate-50 border border-slate-200
            px-2.5 py-1.5 text-xs font-bold
            text-slate-600">

            #{hospital.rank}

          </div>

        )}

      </div>

      {/* TREATMENT INFORMATION */}

      {hospital.treatment && (

        <div className="text-xs text-slate-600">

          <span className="font-medium">

            Treatment:

          </span>

          {" "}{hospital.treatment}

        </div>

      )}

      {/* CATALOG COST */}

      {total != null && (

        <div className="rounded-2xl bg-slate-50
          border border-slate-100 p-4">

          <div className="flex items-center
            justify-between gap-2">

            <p className="text-xs text-slate-500
              font-medium">

              Estimated catalog cost

            </p>

            <IndianRupee
              size={17}
              className="text-slate-400"
            />

          </div>

          <p className="text-3xl font-bold
            tracking-tight text-[#102e3b] mt-2">

            {currency(total)}

          </p>

          {affordable != null && (

            <div className={`flex items-center
              gap-2 mt-3 text-xs font-medium ${
                affordable
                  ? "text-emerald-700"
                  : "text-red-700"
              }`}>

              {affordable ? (

                <CheckCircle2 size={16} />

              ) : (

                <AlertCircle size={16} />

              )}

              {affordable
                ? "Catalog cost within budget"
                : "Catalog cost exceeds budget"}

            </div>

          )}

        </div>

      )}

      {/* MACHINE LEARNING ESTIMATE */}

      {estimated != null && (

        <div className="space-y-3">

          <div className="flex items-center
            justify-between gap-3">

            <div>

              <p className="text-xs text-slate-500">

                Category-level ML estimate

              </p>

              <p className="text-xl font-bold
                text-slate-800 mt-1">

                {currency(estimated)}

              </p>

            </div>

            <div className="bg-teal-50
              text-teal-700 rounded-xl p-3">

              <ChartNoAxesCombined size={22} />

            </div>

          </div>

          {lower != null && upper != null && (

            <div className="bg-slate-50
              border border-slate-100
              rounded-xl p-3">

              <p className="text-[11px]
                text-slate-500">

                ML prediction interval

              </p>

              <div className="flex items-center
                gap-2 mt-3">

                <span className="text-xs font-semibold
                  text-slate-700">

                  {currency(lower)}

                </span>

                <div
                  aria-hidden="true"
                  className="flex-1 h-1.5 rounded-full
                    bg-gradient-to-r
                    from-teal-200 to-teal-500"
                />

                <span className="text-xs font-semibold
                  text-slate-700">

                  {currency(upper)}

                </span>

              </div>

              <p className="text-[10px]
                text-slate-500 mt-3">

                Indicative range, not a guaranteed price.

              </p>

            </div>

          )}

        </div>

      )}

      {/* FINANCIAL INTELLIGENCE */}

      <FinancialInsight hospital={hospital} />

      {/* RESPONSIBLE AI FOOTER */}

      <div className="flex items-start gap-2
        border-t border-slate-100 pt-3">

        <ShieldCheck
          size={14}
          className="text-slate-400 shrink-0"
        />

        <p className="text-[10px]
          text-slate-500 leading-relaxed">

          Synthetic facility · Financial comparison only.
          Not a clinical quality assessment.

        </p>

      </div>

    </article>

  );
}
