
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Wallet,
  ClipboardList,
  Plus,
  Trash2,
  IndianRupee,
  Download,
} from "lucide-react";

import { downloadHealthcareReport } from "../utils/pdfReport";

import {
  getPlans,
  savePlans,
} from "../utils/storage";

import {
  currency,
  formatLabel,
} from "../utils/format";

import StatCard from "../components/Statcard";

function PlanCard({ plan, onUpdate, onDelete }) {

  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [downloadError, setDownloadError] = useState("");

  const spent = plan.expenses.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const remaining = plan.budget - spent;

  const percentage = plan.budget > 0
    ? (spent / plan.budget) * 100
    : 0;

  // ADD EXPENSE

  const addExpense = (event) => {
    event.preventDefault();

    const value = Number(amount);

    if (
      !name.trim() ||
      !Number.isFinite(value) ||
      value <= 0
    ) return;

    onUpdate({
      ...plan,
      expenses: [
        ...plan.expenses,
        {
          id: crypto.randomUUID(),
          name: name.trim(),
          amount: value,
          date: new Date().toISOString(),
        },
      ],
    });

    setName("");
    setAmount("");
  };

  // REMOVE EXPENSE

  const removeExpense = (id) => {
    onUpdate({
      ...plan,
      expenses: plan.expenses.filter(
        (expense) => expense.id !== id
      ),
    });
  };

  // DOWNLOAD HEALTHCARE PDF REPORT

  const handleDownload = () => {
    try {
      setDownloadError("");
      downloadHealthcareReport(plan);
    } catch (error) {
      console.error("PDF generation failed:", error);
      setDownloadError(
        "Unable to generate the healthcare report. Please try again."
      );
    }
  };

  return (
    <section className="bg-white border border-slate-200
      rounded-2xl p-6 space-y-6">

      {/* PLAN HEADER */}

      <div className="flex justify-between items-start">

        <div>

          <h2 className="text-xl font-bold">
            {plan.treatment}
          </h2>

          <p className="text-slate-500 mt-1">
            {plan.hospital_name} · {plan.city}
          </p>

          <p className="text-teal-700 text-sm mt-2">
            {formatLabel(plan.hospital_category)}
            {" · "}
            {formatLabel(plan.room_category)}
          </p>

        </div>

        <button
          type="button"
          onClick={() => {
            if (window.confirm("Delete this saved plan?")) {
              onDelete(plan.id);
            }
          }}
          className="text-red-500 p-2"
          aria-label="Delete plan"
        >
          <Trash2 size={20} />
        </button>

      </div>

      {/* FINANCIAL SUMMARY */}

      <div className="grid sm:grid-cols-2
        xl:grid-cols-4 gap-3">

        <StatCard
          title="Available budget"
          value={currency(plan.budget)}
          icon={Wallet}
        />

        <StatCard
          title="Estimated catalog cost"
          value={currency(plan.estimated_cost)}
          icon={ClipboardList}
        />

        <StatCard
          title="Recorded expenses"
          value={currency(spent)}
          icon={IndianRupee}
        />

        <StatCard
          title="Remaining budget"
          value={currency(remaining)}
          icon={Wallet}
        />

      </div>

      {/* BUDGET UTILIZATION */}

      <div>

        <div className="flex justify-between text-sm mb-2">

          <span>Budget utilization</span>

          <strong>{percentage.toFixed(1)}%</strong>

        </div>

        <div className="h-3 bg-slate-100
          rounded-full overflow-hidden">

          <div
            className={`h-full rounded-full
              transition-all duration-500 ${
                remaining < 0
                  ? "bg-red-500"
                  : "bg-teal-600"
              }`}
            style={{
              width: `${Math.min(percentage, 100)}%`,
            }}
          />

        </div>

        {remaining < 0 && (

          <p className="text-red-600 text-sm mt-2">

            Budget exceeded by {currency(-remaining)}

          </p>

        )}

      </div>

      {/* ML PREDICTION INTERVAL */}

      <div className="bg-slate-50 rounded-xl p-4">

        <p className="text-sm text-slate-500">
          Original ML prediction interval
        </p>

        <p className="font-semibold mt-1">
          {currency(plan.lower_estimate)}
          {" – "}
          {currency(plan.upper_estimate)}
        </p>

      </div>

      {/* ADD EXPENSE FORM */}

      <h3 className="font-bold text-lg">
        Add Expense
      </h3>

      <form
        onSubmit={addExpense}
        className="grid sm:grid-cols-[1fr_160px_auto]
          gap-3"
      >

        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Expense category"
          aria-label="Expense category"
          maxLength={80}
          required
          className="border border-slate-200
            rounded-xl p-3 outline-none
            focus:border-teal-500"
        />

        <input
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount (₹)"
          aria-label="Expense amount"
          required
          className="border border-slate-200
            rounded-xl p-3 outline-none
            focus:border-teal-500"
        />

        <button
          type="submit"
          className="bg-teal-700 hover:bg-teal-800
            text-white rounded-xl px-5 py-3
            flex items-center justify-center gap-2
            transition-colors"
        >

          <Plus size={18} />

          Add

        </button>

      </form>

      {/* EXPENSE HISTORY */}

      <h3 className="font-bold text-lg">
        Expense History
      </h3>

      {plan.expenses.length === 0 && (

        <p className="text-slate-500 text-sm">
          No expenses recorded yet.
        </p>

      )}

      <div className="space-y-2">

        {plan.expenses.map((expense) => (

          <div
            key={expense.id}
            className="flex items-center justify-between
              bg-slate-50 rounded-xl p-4 gap-3"
          >

            <div>

              <p className="font-medium">
                {expense.name}
              </p>

              <p className="text-xs text-slate-500">
                {new Date(expense.date)
                  .toLocaleDateString("en-IN")}
              </p>

            </div>

            <div className="flex items-center gap-4">

              <strong>
                {currency(expense.amount)}
              </strong>

              <button
                type="button"
                onClick={() => removeExpense(expense.id)}
                className="text-red-500"
                aria-label="Delete expense"
              >
                <Trash2 size={17} />
              </button>

            </div>

          </div>

        ))}

      </div>

      {/* NEW: DOWNLOAD HEALTHCARE REPORT */}

      <div className="border-t border-slate-200 pt-5
        space-y-3">

        <h3 className="font-bold text-lg">
          Healthcare Financial Report
        </h3>

        <p className="text-sm text-slate-500">

          Download your personalized healthcare financial
          plan, estimated costs, prediction interval
          and recorded expenses as a PDF.

        </p>

        <button
          type="button"
          onClick={handleDownload}
          className="w-full flex items-center
            justify-center gap-2 bg-teal-700
            hover:bg-teal-800 text-white
            rounded-xl px-4 py-3 font-medium
            transition-colors"
        >

          <Download size={18} />

          Download Healthcare Report

        </button>

        {downloadError && (

          <p role="alert" className="text-sm text-red-600">

            {downloadError}

          </p>

        )}

        <p className="text-xs text-slate-400 text-center">

          PDF report generated locally in your browser.
          Synthetic data · Financial guidance only.

        </p>

      </div>

    </section>
  );
}

// MAIN HEALTHCARE PLANS PAGE

export default function MyPlan() {

  const [plans, setPlans] = useState(getPlans);
  const [error, setError] = useState("");

  const persist = (updated) => {
    try {

      savePlans(updated);
      setPlans(updated);
      setError("");

    } catch {

      setError(
        "Unable to save changes in this browser."
      );

    }
  };

  const updatePlan = (updated) => {

    persist(
      plans.map((plan) =>
        plan.id === updated.id ? updated : plan
      )
    );

  };

  const deletePlan = (id) => {

    persist(
      plans.filter((plan) => plan.id !== id)
    );

  };

  return (
    <div className="space-y-6">

      <h1 className="text-3xl font-bold">
        My Healthcare Plans
      </h1>

      <p className="text-slate-500">
        Manage saved financial scenarios and track expenses.
      </p>

      {/* PRIVACY DISCLAIMER */}

      <div className="bg-amber-50 text-amber-800
        rounded-xl p-4 text-sm">

        Demo plans are stored only in this browser.
        Do not enter personal or identifiable medical data.

      </div>

      {error && (

        <p className="text-red-600">
          {error}
        </p>

      )}

      {/* EMPTY STATE */}

      {plans.length === 0 && (

        <div className="bg-white border border-slate-200
          rounded-2xl p-12 text-center">

          <ClipboardList
            size={48}
            className="mx-auto text-teal-600"
          />

          <h2 className="text-xl font-bold mt-4">
            No saved healthcare plans
          </h2>

          <p className="text-slate-500 mt-2">
            Run the cost optimizer and save a scenario.
          </p>

          <Link
            to="/optimizer"
            className="inline-block bg-teal-700
              hover:bg-teal-800 text-white
              px-5 py-3 rounded-xl mt-5
              transition-colors"
          >
            Explore Cost Optimizer
          </Link>

        </div>

      )}

      {/* SAVED HEALTHCARE PLANS */}

      {plans.map((plan) => (

        <PlanCard
          key={plan.id}
          plan={plan}
          onUpdate={updatePlan}
          onDelete={deletePlan}
        />

      ))}

    </div>
  );
}
