
import {
  useEffect,
  useState,
  useRef,
} from "react";

import { motion } from "framer-motion";

import {
  Wallet,
  MapPin,
  Layers,
  LoaderCircle,
  SlidersHorizontal,
  Sparkles,
  ShieldCheck,
  Stethoscope,
  Hospital,
  BedDouble,
  IndianRupee,
  ArrowRight,
  Bookmark,
  AlertTriangle,
  Filter,
  Info,
  CheckCircle2,
  ChartNoAxesCombined,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import {
  getCities,
  getTreatments,
  optimizeHealthcare,
} from "../api/client";

import {
  currency,
  formatLabel,
  getError,
} from "../utils/format";

import { saveHealthcarePlan } from "../utils/storage";

import HospitalCard from "../components/HospitalCard";
import ScenarioSummary from "../components/ScenarioSummary";
import CostBreakdown from "../components/CostBreakdown";
import PredictionInterval from "../components/PredictionInterval";

const inputClass =
  "w-full border border-slate-200 rounded-xl " +
  "p-3 bg-white text-sm text-slate-700 " +
  "outline-none focus:border-teal-500 " +
  "focus:ring-2 focus:ring-teal-100";

const riskMapping = {
  within_interval_budget: "low",
  above_budget: "high",
  low: "low",
  moderate: "moderate",
  high: "high",
  unknown: "unknown",
};

const getRisk = (scenario) =>
  riskMapping[
    scenario.financial_analysis?.risk_level
  ] ?? "unknown";

const getTotal = (scenario) =>
  scenario.catalog_total ??
  scenario.estimated_medical_total ??
  scenario.medical_total ??
  Infinity;

export default function Optimizer() {

  const navigate = useNavigate();

  const requestRef = useRef(false);

  const [cities, setCities] = useState([]);
  const [treatments, setTreatments] = useState([]);

  const [form, setForm] = useState({
    city: "",
    treatment: "",
    budget: 25000,
    hospital_category: "all",
    room_category: "all",
    include_other_cities: false,
    travel_budget_per_other_city: 2000,
    max_results: 10,
  });

  const [result, setResult] = useState(null);
  const [submittedForm, setSubmittedForm] = useState(null);

  const [loading, setLoading] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [error, setError] = useState("");

  const [affordableOnly, setAffordableOnly] = useState(false);
  const [riskFilter, setRiskFilter] = useState("all");
  const [sortBy, setSortBy] = useState("recommended");

  // LOAD SUPPORTED CITIES AND TREATMENTS

  useEffect(() => {

    let active = true;

    Promise.all([
      getCities(),
      getTreatments(),
    ])
      .then(([cityData, treatmentData]) => {

        if (!active) return;

        setCities(cityData);
        setTreatments(treatmentData);

        setForm((previous) => ({
          ...previous,

          city: cityData.includes("Sagar")
            ? "Sagar"
            : cityData[0] ?? "",

          treatment: treatmentData.find(
            (item) =>
              item.name === "Gallbladder surgery"
          )?.name ?? treatmentData[0]?.name ?? "",
        }));

      })
      .catch((error) => {
        if (active) setError(getError(error));
      })
      .finally(() => {
        if (active) setCatalogLoading(false);
      });

    return () => {
      active = false;
    };

  }, []);

  // UPDATE SIMULATOR PREFERENCES

  const update = (key, value) => {

    if (requestRef.current) return;

    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    setResult(null);
    setSubmittedForm(null);
    setError("");

  };

  // SUBMIT OPTIMIZATION REQUEST

  const submit = async (event) => {

    event.preventDefault();

    if (requestRef.current) return;

    if (
      !form.city ||
      !form.treatment ||
      !Number.isInteger(form.budget) ||
      form.budget < 1 ||
      form.budget > 500000
    ) {
      setError(
        "Select a city, treatment and valid healthcare budget."
      );
      return;
    }

    if (
      form.include_other_cities &&
      (
        !Number.isInteger(
          form.travel_budget_per_other_city
        ) ||
        form.travel_budget_per_other_city < 0
      )
    ) {
      setError("Enter a valid travel allowance.");
      return;
    }

    requestRef.current = true;

    const payload = { ...form };

    setLoading(true);
    setError("");
    setResult(null);
    setSubmittedForm(payload);

    setAffordableOnly(false);
    setRiskFilter("all");
    setSortBy("recommended");

    try {

      const data = await optimizeHealthcare(payload);

      setResult(data);

    } catch (error) {

      setError(getError(error));

    } finally {

      requestRef.current = false;
      setLoading(false);

    }

  };

  // SAVE HEALTHCARE PLAN

  const savePlan = (scenario) => {

    if (!scenario || !submittedForm) return;

    try {

      saveHealthcarePlan(
        scenario,
        result?.budget ?? submittedForm.budget
      );

      navigate("/my-plan");

    } catch {

      setError("Unable to save the healthcare plan.");

    }

  };

  // PREPARE RESULT DATA

  const top = result?.top_financial_option;

  const budget =
    result?.budget ??
    submittedForm?.budget ??
    form.budget;

  const scenarios = result?.scenarios ?? [];

  const filteredScenarios = scenarios.filter(
    (scenario) => {

      const affordable =
        scenario.financial_analysis
          ?.catalog_within_budget ??
        scenario.within_budget;

      if (affordableOnly && affordable !== true) {
        return false;
      }

      if (
        riskFilter !== "all" &&
        getRisk(scenario) !== riskFilter
      ) {
        return false;
      }

      return true;

    }
  );

  if (sortBy === "lowest_cost") {

    filteredScenarios.sort(
      (a, b) => getTotal(a) - getTotal(b)
    );

  }

  if (sortBy === "lowest_risk") {

    const order = {
      low: 0,
      moderate: 1,
      high: 2,
      unknown: 3,
    };

    filteredScenarios.sort(
      (a, b) =>
        order[getRisk(a)] -
        order[getRisk(b)] ||
        getTotal(a) - getTotal(b)
    );

  }

  const hasResults =
    result?.status === "success" && Boolean(top);

  return (

    <div className="space-y-6 pb-8">

      {/* PAGE INTRODUCTION */}

      <div>

        <p className="text-xs font-semibold
          tracking-widest text-teal-700 mb-2">

          INTELLIGENT FINANCIAL PLANNING

        </p>

        <h1 className="text-3xl md:text-4xl
          font-bold tracking-tight text-slate-900">

          What-If Cost Optimizer

        </h1>

        <p className="text-sm text-slate-500 mt-2">

          Simulate healthcare scenarios, compare costs
          and understand financial uncertainty.

        </p>

      </div>

      {/* PREMIUM HERO */}

      <section className="relative overflow-hidden
        rounded-3xl bg-gradient-to-br
        from-[#102e3b] via-[#115e59] to-teal-700
        text-white p-6 md:p-9">

        <div className="absolute -right-16 -top-20
          w-72 h-72 rounded-full border
          border-white/10 pointer-events-none" />

        <div className="absolute -right-8 -bottom-24
          w-72 h-72 rounded-full border
          border-white/10 pointer-events-none" />

        <div className="relative flex items-center
          justify-between gap-6">

          <div className="max-w-2xl">

            <div className="inline-flex items-center
              gap-2 bg-white/10 border border-white/15
              rounded-full px-3 py-1.5 text-[10px]
              font-medium text-teal-100">

              <Sparkles size={14} />

              AI-POWERED COST INTELLIGENCE

            </div>

            <h2 className="text-2xl md:text-3xl
              font-bold leading-tight mt-4">

              Explore possibilities.
              <br />

              <span className="text-teal-200">
                Plan healthcare smarter.
              </span>

            </h2>

            <p className="text-sm text-teal-100
              leading-relaxed mt-3">

              Compare hospital categories, room
              preferences and alternative cities
              using your available healthcare budget.

            </p>

          </div>

          <div className="hidden md:flex w-24 h-24
            rounded-3xl bg-white/10 border
            border-white/20 items-center
            justify-center shrink-0">

            <ChartNoAxesCombined
              size={46}
              strokeWidth={1.5}
              className="text-teal-200"
            />

          </div>

        </div>

      </section>

      {/* MAIN OPTIMIZER WORKSPACE */}

      <div className="grid xl:grid-cols-[330px_minmax(0,1fr)]
        gap-6 items-start">

        {/* LEFT: SCENARIO CONFIGURATION */}

        <form
          onSubmit={submit}
          className="premium-card p-5 space-y-5
            xl:sticky xl:top-24"
        >

          <div className="flex items-center gap-3">

            <div className="bg-teal-50 text-teal-700
              rounded-xl p-3">

              <SlidersHorizontal size={22} />

            </div>

            <div>

              <h2 className="font-bold text-slate-900">
                Scenario Configuration
              </h2>

              <p className="text-[11px]
                text-slate-500 mt-1">
                Customize your preferences
              </p>

            </div>

          </div>

          <fieldset
            disabled={loading || catalogLoading}
            className="space-y-5 min-w-0
              disabled:opacity-60"
          >

            {/* CITY */}

            <label className="block">

              <span className="flex items-center
                gap-2 text-xs font-semibold
                text-slate-600 mb-2">

                <MapPin size={15} />

                Preferred city

              </span>

              <select
                required
                value={form.city}
                onChange={(event) =>
                  update("city", event.target.value)
                }
                className={inputClass}
              >

                <option value="">
                  Select city
                </option>

                {cities.map((city) => (

                  <option key={city} value={city}>
                    {city}
                  </option>

                ))}

              </select>

            </label>

            {/* TREATMENT */}

            <label className="block">

              <span className="flex items-center
                gap-2 text-xs font-semibold
                text-slate-600 mb-2">

                <Stethoscope size={15} />

                Clinician-advised treatment

              </span>

              <select
                required
                value={form.treatment}
                onChange={(event) =>
                  update("treatment", event.target.value)
                }
                className={inputClass}
              >

                <option value="">
                  Select treatment
                </option>

                {treatments.map((item) => (

                  <option
                    key={item.treatment_id}
                    value={item.name}
                  >
                    {item.name}
                  </option>

                ))}

              </select>

            </label>

            {/* BUDGET CONFIGURATION */}

            <div className="bg-teal-50/60 border
              border-teal-100 rounded-2xl p-4">

              <div className="flex items-center
                gap-2 text-xs font-semibold
                text-teal-800">

                <Wallet size={16} />

                Available budget

              </div>

              <p className="text-3xl font-bold
                tracking-tight text-teal-800 mt-3">

                {currency(form.budget)}

              </p>

              <input
                type="range"
                min={1000}
                max={500000}
                step={500}
                value={Math.max(1000, form.budget)}
                aria-label="Healthcare budget slider"
                onChange={(event) =>
                  update(
                    "budget",
                    Number(event.target.value)
                  )
                }
                className="w-full accent-teal-700
                  mt-4"
              />

              <div className="flex justify-between
                text-[10px] text-teal-700 mt-1">

                <span>₹1,000</span>

                <span>₹5,00,000</span>

              </div>

              <div className="relative mt-4">

                <IndianRupee
                  size={16}
                  className="absolute left-3 top-3.5
                    text-slate-400"
                />

                <input
                  type="number"
                  min={1}
                  max={500000}
                  step={1}
                  required
                  aria-label="Exact budget amount"
                  value={form.budget}
                  onChange={(event) =>
                    update(
                      "budget",
                      Number(event.target.value)
                    )
                  }
                  className={`${inputClass} pl-9`}
                />

              </div>

            </div>

            {/* HOSPITAL CATEGORY */}

            <label className="block">

              <span className="flex items-center
                gap-2 text-xs font-semibold
                text-slate-600 mb-2">

                <Hospital size={15} />

                Hospital category

              </span>

              <select
                value={form.hospital_category}
                onChange={(event) =>
                  update(
                    "hospital_category",
                    event.target.value
                  )
                }
                className={inputClass}
              >

                {[
                  "all",
                  "government",
                  "trust",
                  "private",
                ].map((value) => (

                  <option key={value} value={value}>

                    {value === "all"
                      ? "All categories"
                      : formatLabel(value)}

                  </option>

                ))}

              </select>

            </label>

            {/* ROOM PREFERENCE */}

            <label className="block">

              <span className="flex items-center
                gap-2 text-xs font-semibold
                text-slate-600 mb-2">

                <BedDouble size={15} />

                Room preference

              </span>

              <select
                value={form.room_category}
                onChange={(event) =>
                  update(
                    "room_category",
                    event.target.value
                  )
                }
                className={inputClass}
              >

                {[
                  "all",
                  "general",
                  "semi_private",
                  "private",
                ].map((value) => (

                  <option key={value} value={value}>

                    {value === "all"
                      ? "All room types"
                      : formatLabel(value)}

                  </option>

                ))}

              </select>

            </label>

            {/* ALTERNATIVE CITY COMPARISON */}

            <div className="border border-slate-200
              rounded-xl p-4 space-y-4">

              <label className="flex items-start
                gap-3 cursor-pointer">

                <input
                  type="checkbox"
                  checked={form.include_other_cities}
                  onChange={(event) =>
                    update(
                      "include_other_cities",
                      event.target.checked
                    )
                  }
                  className="w-4 h-4 mt-1
                    accent-teal-700 shrink-0"
                />

                <div>

                  <p className="text-sm font-semibold
                    text-slate-800">

                    Explore alternative cities

                  </p>

                  <p className="text-[11px]
                    text-slate-500 mt-1">

                    Compare financial options
                    beyond your preferred city.

                  </p>

                </div>

              </label>

              {form.include_other_cities && (

                <label className="block">

                  <span className="text-xs
                    font-medium text-slate-600">

                    Travel allowance per alternative city

                  </span>

                  <input
                    type="number"
                    min={0}
                    step={1}
                    required
                    value={
                      form.travel_budget_per_other_city
                    }
                    onChange={(event) =>
                      update(
                        "travel_budget_per_other_city",
                        Number(event.target.value)
                      )
                    }
                    className={`${inputClass} mt-2`}
                  />

                  <p className="text-[10px]
                    text-slate-500 mt-2">

                    User-defined allowance, not an
                    actual transport quotation.

                  </p>

                </label>

              )}

            </div>

          </fieldset>

          {/* ANALYZE BUTTON */}

          <button
            type="submit"
            disabled={
              loading ||
              catalogLoading ||
              !form.city ||
              !form.treatment
            }
            className="w-full flex items-center
              justify-center gap-2 rounded-xl
              bg-teal-700 hover:bg-teal-800
              text-white py-3.5 px-3
              text-sm font-semibold shadow-sm
              transition-colors disabled:opacity-50"
          >

            {loading ? (

              <LoaderCircle
                size={19}
                className="animate-spin"
              />

            ) : (

              <Sparkles size={19} />

            )}

            {catalogLoading
              ? "Loading catalog..."
              : loading
              ? "Analyzing scenarios..."
              : "Analyze Healthcare Scenarios"}

          </button>

          <div className="flex items-start gap-2
            text-[10px] text-slate-500">

            <ShieldCheck
              size={15}
              className="shrink-0 text-teal-600"
            />

            <p>
              Financial simulation only.
              Not a clinical treatment recommendation.
            </p>

          </div>

        </form>

        {/* RIGHT: FINANCIAL RESULTS */}

        <div className="space-y-6 min-w-0">

          {/* ERROR STATE */}

          {error && (

            <div
              role="alert"
              className="flex items-start gap-3
                bg-red-50 border border-red-100
                text-red-700 rounded-xl p-4"
            >

              <AlertTriangle
                size={20}
                className="shrink-0"
              />

              <div>

                <p className="font-semibold text-sm">
                  Unable to complete request
                </p>

                <p className="text-xs mt-2">
                  {error}
                </p>

              </div>

            </div>

          )}

          {/* LOADING STATE */}

          {loading && (

            <div
              role="status"
              className="premium-card
                p-8 md:p-14 text-center"
            >

              <div className="w-20 h-20
                rounded-3xl bg-teal-50
                text-teal-700 mx-auto
                flex items-center justify-center">

                <LoaderCircle
                  size={38}
                  className="animate-spin"
                />

              </div>

              <h2 className="text-xl font-bold
                text-slate-900 mt-6">

                Analyzing your healthcare scenarios

              </h2>

              <p className="text-sm text-slate-500
                max-w-md mx-auto mt-3">

                Evaluating catalog costs,
                ML prediction intervals and
                financial affordability.

              </p>

              <div className="flex flex-wrap
                justify-center gap-3 mt-6">

                {[
                  "Hospital comparison",
                  "Cost prediction",
                  "Budget assessment",
                ].map((item) => (

                  <span
                    key={item}
                    className="bg-slate-50
                      border border-slate-200
                      rounded-full px-3 py-2
                      text-[11px] text-slate-600"
                  >

                    {item}

                  </span>

                ))}

              </div>

            </div>

          )}

          {/* INITIAL EMPTY STATE */}

          {!result && !loading && !error && (

            <div className="premium-card
              p-8 md:p-12 text-center">

              <div className="w-20 h-20
                rounded-3xl bg-teal-50
                text-teal-700 mx-auto
                flex items-center justify-center">

                <Wallet size={38} />

              </div>

              <h2 className="text-2xl font-bold
                text-slate-900 mt-6">

                Your financial insights start here

              </h2>

              <p className="text-sm text-slate-500
                max-w-md mx-auto mt-3">

                Configure your healthcare preferences
                and run the optimizer to explore
                available financial scenarios.

              </p>

              <div className="grid sm:grid-cols-3
                gap-3 mt-8 text-left">

                {[
                  {
                    title: "Compare",
                    description:
                      "Explore multiple hospital and room combinations.",
                    icon: Layers,
                  },
                  {
                    title: "Understand",
                    description:
                      "Review cost estimates and financial uncertainty.",
                    icon: ChartNoAxesCombined,
                  },
                  {
                    title: "Plan",
                    description:
                      "Save a scenario and track your expenses.",
                    icon: Bookmark,
                  },
                ].map(({
                  title,
                  description,
                  icon: Icon,
                }) => (

                  <div
                    key={title}
                    className="bg-slate-50
                      border border-slate-100
                      rounded-xl p-4"
                  >

                    <Icon
                      size={22}
                      className="text-teal-700"
                    />

                    <h3 className="font-semibold
                      text-sm mt-3">

                      {title}

                    </h3>

                    <p className="text-xs
                      text-slate-500 mt-2">

                      {description}

                    </p>

                  </div>

                ))}

              </div>

            </div>

          )}

          {/* NO RESULTS */}

          {result && !hasResults && !loading && (

            <div className="flex items-start
              gap-3 bg-amber-50 border
              border-amber-100 text-amber-800
              rounded-xl p-5">

              <Info size={20} className="shrink-0" />

              <div>

                <p className="font-semibold">
                  No matching financial options
                </p>

                <p className="text-sm mt-2">

                  {result.message ||
                    "Try changing the city, hospital category or room preference."}

                </p>

              </div>

            </div>

          )}

          {/* SUCCESSFUL RESULTS */}

          {hasResults && (

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >

              {/* RESULTS HEADING */}

              <div className="flex flex-wrap
                items-center justify-between gap-3">

                <div>

                  <h2 className="text-xl font-bold
                    text-slate-900">

                    Financial Analysis

                  </h2>

                  <p className="text-xs
                    text-slate-500 mt-1">

                    {submittedForm?.treatment}
                    {" · "}
                    {submittedForm?.city}
                    {" · "}
                    {currency(budget)}

                  </p>

                </div>

                <span className="flex items-center
                  gap-1.5 bg-teal-50 text-teal-700
                  border border-teal-100
                  rounded-full px-3 py-2
                  text-[11px] font-medium">

                  <CheckCircle2 size={15} />

                  Analysis complete

                </span>

              </div>

              {/* FINANCIAL KPI CARDS */}

              <ScenarioSummary
                summary={result.summary}
              />

              {/* UNCERTAINTY WARNING */}

              {result.summary
                ?.interval_within_budget_scenarios === 0 && (

                <div className="flex items-start
                  gap-3 bg-amber-50 border
                  border-amber-100 rounded-xl
                  p-4 text-amber-800">

                  <AlertTriangle
                    size={21}
                    className="shrink-0"
                  />

                  <div>

                    <p className="font-semibold
                      text-sm">

                      Budget uncertainty

                    </p>

                    <p className="text-xs mt-2
                      leading-relaxed">

                      None of the evaluated ML prediction
                      intervals fit entirely within
                      your available budget.

                    </p>

                  </div>

                </div>

              )}

              {/* TOP OPTION AND COST BREAKDOWN */}

              <div className="grid 2xl:grid-cols-2
                gap-5 items-start">

                <div className="space-y-3 min-w-0">

                  <div className="flex items-center
                    gap-2">

                    <Sparkles
                      size={18}
                      className="text-teal-700"
                    />

                    <h2 className="font-bold
                      text-lg text-slate-900">

                      Top Financial Option

                    </h2>

                  </div>

                  <p className="text-xs text-slate-500">

                    Selected by the financial ranking engine,
                    not clinical quality.

                  </p>

                  <HospitalCard hospital={top} />

                  <button
                    type="button"
                    onClick={() => savePlan(top)}
                    className="w-full bg-teal-700
                      hover:bg-teal-800 text-white
                      rounded-xl py-3.5 font-semibold
                      text-sm flex items-center
                      justify-center gap-2"
                  >

                    <Bookmark size={18} />

                    Save Healthcare Plan

                    <ArrowRight size={17} />

                  </button>

                </div>

                <CostBreakdown scenario={top} />

              </div>

              {/* PREDICTION INTERVAL VISUALIZATION */}

              <PredictionInterval
                scenario={top}
                budget={budget}
              />

              {/* SCENARIO COMPARISON */}

              <section className="space-y-4">

                <div>

                  <h2 className="text-xl font-bold
                    text-slate-900">

                    Compare Optimized Scenarios

                  </h2>

                  <p className="text-xs
                    text-slate-500 mt-2">

                    Explore the returned financial
                    options using filters and sorting.

                  </p>

                </div>

                {/* FILTER TOOLBAR */}

                <div className="premium-card p-4
                  space-y-4">

                  <div className="flex items-center
                    gap-2 text-sm font-semibold">

                    <Filter
                      size={17}
                      className="text-teal-700"
                    />

                    Filter returned scenarios

                  </div>

                  <div className="grid sm:grid-cols-2
                    gap-3">

                    <label className="block">

                      <span className="text-xs
                        text-slate-500">

                        Financial risk

                      </span>

                      <select
                        value={riskFilter}
                        onChange={(event) =>
                          setRiskFilter(event.target.value)
                        }
                        className={`${inputClass} mt-2`}
                      >

                        <option value="all">
                          All risk levels
                        </option>

                        <option value="low">
                          Low risk
                        </option>

                        <option value="moderate">
                          Moderate risk
                        </option>

                        <option value="high">
                          High risk
                        </option>

                        <option value="unknown">
                          Undetermined risk
                        </option>

                      </select>

                    </label>

                    <label className="block">

                      <span className="text-xs
                        text-slate-500">

                        Sort scenarios

                      </span>

                      <select
                        value={sortBy}
                        onChange={(event) =>
                          setSortBy(event.target.value)
                        }
                        className={`${inputClass} mt-2`}
                      >

                        <option value="recommended">
                          Original financial ranking
                        </option>

                        <option value="lowest_cost">
                          Lowest catalog cost
                        </option>

                        <option value="lowest_risk">
                          Lowest financial risk
                        </option>

                      </select>

                    </label>

                  </div>

                  <label className="flex items-center
                    gap-2 text-xs text-slate-700
                    cursor-pointer">

                    <input
                      type="checkbox"
                      checked={affordableOnly}
                      onChange={(event) =>
                        setAffordableOnly(
                          event.target.checked
                        )
                      }
                      className="accent-teal-700
                        w-4 h-4"
                    />

                    Show catalog-affordable options only

                  </label>

                  <div className="border-t
                    border-slate-100 pt-3
                    flex items-center justify-between">

                    <p className="text-xs
                      text-slate-500">

                      Showing {filteredScenarios.length}
                      {" "}of {scenarios.length}
                      {" "}returned scenarios

                    </p>

                    <button
                      type="button"
                      onClick={() => {

                        setAffordableOnly(false);
                        setRiskFilter("all");
                        setSortBy("recommended");

                      }}
                      className="text-xs
                        font-medium text-teal-700
                        hover:underline"
                    >

                      Reset filters

                    </button>

                  </div>

                </div>

                {/* FILTERED RESULTS */}

                {filteredScenarios.length === 0 ? (

                  <div className="premium-card
                    p-8 text-center">

                    <Filter
                      size={30}
                      className="mx-auto
                        text-slate-400"
                    />

                    <p className="font-semibold mt-3">
                      No scenarios match these filters
                    </p>

                    <p className="text-xs
                      text-slate-500 mt-2">

                      Reset or adjust your filters
                      to explore other options.

                    </p>

                  </div>

                ) : (

                  <div className="grid
                    2xl:grid-cols-2 gap-4">

                    {filteredScenarios.map(
                      (scenario, index) => (

                        <div
                          key={
                            `${scenario.hospital_id}-` +
                            `${scenario.room_category}-` +
                            `${index}`
                          }
                          className="flex flex-col
                            gap-3 min-w-0"
                        >

                          <div className="flex-1">

                            <HospitalCard
                              hospital={scenario}
                            />

                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              savePlan(scenario)
                            }
                            className="w-full flex
                              items-center
                              justify-center gap-2
                              border border-teal-200
                              bg-white text-teal-700
                              hover:bg-teal-50
                              rounded-xl py-3
                              text-sm font-semibold
                              transition-colors"
                          >

                            <Bookmark size={17} />

                            Save This Plan

                          </button>

                        </div>

                      )
                    )}

                  </div>

                )}

              </section>

              {/* ASSUMPTIONS AND RESPONSIBLE AI */}

              <div className="bg-slate-100
                border border-slate-200
                rounded-2xl p-5">

                <div className="flex items-center
                  gap-2 text-slate-700">

                  <ShieldCheck
                    size={20}
                    className="text-teal-700"
                  />

                  <h3 className="font-semibold text-sm">

                    Simulation Assumptions

                  </h3>

                </div>

                <div className="space-y-2 mt-4">

                  {(result.assumptions ?? []).map(
                    (item, index) => (

                      <p
                        key={index}
                        className="flex items-start
                          gap-2 text-xs
                          text-slate-600"
                      >

                        <span>•</span>

                        <span>{item}</span>

                      </p>

                    )
                  )}

                </div>

                <p className="border-t
                  border-slate-200 pt-4 mt-4
                  text-xs text-slate-500
                  leading-relaxed">

                  {result.disclaimer ||
                    "Synthetic demonstration data. Financial estimates are indicative and are not verified hospital quotations."}

                </p>

              </div>

            </motion.div>

          )}

        </div>

      </div>

    </div>

  );
}
