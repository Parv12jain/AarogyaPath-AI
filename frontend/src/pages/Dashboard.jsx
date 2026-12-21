
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  MapPin,
  Stethoscope,
  HeartPulse,
  ShieldCheck,
  Bot,
  ArrowRight,
  SlidersHorizontal,
  Hospital,
  ClipboardList,
  ChartNoAxesCombined,
  Sparkles,
  Activity,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Wallet,
  MessageSquare,
  FileDown,
} from "lucide-react";

import StatCard from "../components/Statcard";

import {
  getCities,
  getTreatments,
  getSpecialties,
  getSchemes,
} from "../api/client";

// PLATFORM FEATURES

const features = [
  {
    title: "AI Healthcare Assistant",
    description:
      "Navigate healthcare options through natural conversations in English or Hindi.",
    icon: Bot,
    path: "/chat",
    category: "CONVERSATIONAL AI",
    color: "bg-teal-50 text-teal-700",
  },
  {
    title: "What-If Cost Optimizer",
    description:
      "Compare treatment scenarios, room categories, cities and financial uncertainty.",
    icon: SlidersHorizontal,
    path: "/optimizer",
    category: "FINANCIAL INTELLIGENCE",
    color: "bg-indigo-50 text-indigo-700",
  },
  {
    title: "Hospital Discovery",
    description:
      "Explore synthetic healthcare facilities by city, specialty and hospital category.",
    icon: Hospital,
    path: "/hospitals",
    category: "LOCATION INTELLIGENCE",
    color: "bg-sky-50 text-sky-700",
  },
  {
    title: "My Healthcare Plan",
    description:
      "Save financial scenarios, track expenses and download personalized PDF reports.",
    icon: ClipboardList,
    path: "/my-plan",
    category: "PERSONAL PLANNING",
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    title: "Government Schemes",
    description:
      "Explore healthcare support schemes and visit official resources for verification.",
    icon: ShieldCheck,
    path: "/schemes",
    category: "HEALTHCARE RESOURCES",
    color: "bg-amber-50 text-amber-700",
  },
  {
    title: "Admin Analytics",
    description:
      "Explore dataset distributions, treatment costs and machine learning model metrics.",
    icon: ChartNoAxesCombined,
    path: "/analytics",
    category: "DATA ANALYTICS",
    color: "bg-violet-50 text-violet-700",
  },
];

// HEALTHCARE WORKFLOW

const workflow = [
  {
    number: "01",
    title: "Describe your needs",
    description:
      "Tell the AI your healthcare requirements, city and budget.",
    icon: MessageSquare,
  },
  {
    number: "02",
    title: "Compare your options",
    description:
      "Explore estimated costs and alternative financial scenarios.",
    icon: SlidersHorizontal,
  },
  {
    number: "03",
    title: "Plan your finances",
    description:
      "Understand budget utilization and estimated financial risk.",
    icon: Wallet,
  },
  {
    number: "04",
    title: "Save and track",
    description:
      "Track expenses and download your healthcare financial report.",
    icon: FileDown,
  },
];

export default function Dashboard() {

  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);

  const reduceMotion = useReducedMotion();

  // LOAD LIVE PLATFORM STATISTICS

  useEffect(() => {

    let active = true;

    setLoading(true);
    setError("");

    Promise.all([
      getCities(),
      getTreatments(),
      getSpecialties(),
      getSchemes(),
    ])
      .then(([cities, treatments, specialties, schemes]) => {

        if (!active) return;

        setStats({
          cities: cities.length,
          treatments: treatments.length,
          specialties: specialties.length,
          schemes: schemes.length,
        });

      })
      .catch(() => {

        if (!active) return;

        setStats(null);

        setError(
          "Unable to connect to the healthcare API."
        );

      })
      .finally(() => {

        if (active) {
          setLoading(false);
        }

      });

    return () => {
      active = false;
    };

  }, [retry]);

  // REUSABLE ANIMATION SETTINGS

  const fadeUp = {
    initial: reduceMotion
      ? false
      : { opacity: 0, y: 14 },

    animate: {
      opacity: 1,
      y: 0,
    },

    transition: {
      duration: reduceMotion ? 0 : 0.4,
    },
  };

  return (
    <div className="space-y-8 pb-6">

      {/* PAGE INTRODUCTION */}

      <motion.div
        {...fadeUp}
        className="flex flex-wrap
          items-center justify-between gap-4"
      >

        <div>

          <p className="text-xs font-semibold
            tracking-widest text-teal-700 mb-2">

            YOUR HEALTHCARE WORKSPACE

          </p>

          <h1 className="text-3xl md:text-4xl
            font-bold tracking-tight text-slate-900">

            Healthcare Overview

          </h1>

          <p className="text-slate-500 mt-2 text-sm">

            Understand healthcare costs and explore
            intelligent financial planning.

          </p>

        </div>

        {/* API CONNECTION STATUS */}

        <div
          role="status"
          className={`flex items-center gap-2
            px-4 py-2.5 rounded-xl border
            text-xs font-medium ${
              loading
                ? "bg-slate-50 border-slate-200 text-slate-600"
                : error
                ? "bg-red-50 border-red-100 text-red-700"
                : "bg-emerald-50 border-emerald-100 text-emerald-700"
            }`}
        >

          {loading ? (

            <RefreshCw
              size={15}
              className="animate-spin"
            />

          ) : error ? (

            <AlertCircle size={15} />

          ) : (

            <CheckCircle2 size={15} />

          )}

          {loading
            ? "Connecting to API"
            : error
            ? "API unavailable"
            : "Healthcare API connected"}

        </div>

      </motion.div>

      {/* HERO SECTION */}

      <motion.section
        {...fadeUp}
        className="relative overflow-hidden
          rounded-3xl bg-gradient-to-br
          from-[#102e3b] via-[#115e59]
          to-teal-700 text-white
          p-7 md:p-12 shadow-xl
          shadow-teal-900/10"
      >

        {/* DECORATIVE BACKGROUND */}

        <div className="absolute inset-0
          hero-grid pointer-events-none"
        />

        <div className="absolute -right-20
          -top-24 w-96 h-96 rounded-full
          bg-teal-300/10 blur-3xl
          pointer-events-none"
        />

        <div className="relative z-10
          flex items-center justify-between gap-8">

          <div className="max-w-3xl">

            <div className="inline-flex
              items-center gap-2 rounded-full
              bg-white/10 border border-white/15
              px-3 py-2 text-[10px]
              font-semibold tracking-wider
              text-teal-100">

              <Sparkles size={14} />

              AI-POWERED HEALTHCARE INTELLIGENCE

            </div>

            <h2 className="text-3xl md:text-5xl
              font-bold leading-[1.15]
              tracking-tight mt-6">

              Better healthcare decisions.

              <span className="block text-teal-200 mt-2">

                Smarter financial planning.

              </span>

            </h2>

            <p className="text-teal-50/80
              max-w-2xl mt-5 leading-relaxed
              text-sm md:text-base">

              Explore healthcare options, compare
              estimated treatment expenses and
              understand financial uncertainty
              through artificial intelligence.

            </p>

            <div className="flex flex-wrap gap-3 mt-8">

              <Link
                to="/chat"
                className="bg-white text-teal-800
                  hover:bg-teal-50 px-5 py-3
                  rounded-xl font-semibold text-sm
                  flex items-center gap-2 shadow-lg"
              >

                <Bot size={20} />

                Ask AI Assistant

                <ArrowRight size={16} />

              </Link>

              <Link
                to="/optimizer"
                className="border border-white/30
                  bg-white/5 hover:bg-white/15
                  px-5 py-3 rounded-xl
                  font-medium text-sm
                  flex items-center gap-2"
              >

                <SlidersHorizontal size={18} />

                Cost Optimizer

              </Link>

            </div>

            <div className="flex flex-wrap
              items-center gap-x-5 gap-y-3 mt-8
              text-xs text-teal-100/80">

              <span className="flex items-center gap-2">

                <CheckCircle2 size={14} />

                English & Hindi

              </span>

              <span className="flex items-center gap-2">

                <CheckCircle2 size={14} />

                Explainable estimates

              </span>

              <span className="flex items-center gap-2">

                <CheckCircle2 size={14} />

                Budget-aware planning

              </span>

            </div>

          </div>

          {/* HERO ILLUSTRATION */}

          <div
            aria-hidden="true"
            className="hidden xl:flex relative
              w-56 h-56 shrink-0
              items-center justify-center"
          >

            <div className="absolute inset-0
              rounded-full border border-white/10"
            />

            <div className="absolute inset-5
              rounded-full border border-white/15"
            />

            <div className="absolute inset-10
              rounded-full border border-white/20"
            />

            <div className="w-28 h-28
              rounded-3xl bg-white/10
              backdrop-blur-md border border-white/20
              flex items-center justify-center
              shadow-2xl">

              <HeartPulse
                size={64}
                strokeWidth={1.5}
                className="text-teal-200"
              />

            </div>

            <div className="absolute top-3 right-4
              bg-white/15 backdrop-blur-md
              rounded-2xl p-3 border border-white/20">

              <Activity size={24} />

            </div>

            <div className="absolute bottom-4 left-2
              bg-white/15 backdrop-blur-md
              rounded-2xl p-3 border border-white/20">

              <Wallet size={24} />

            </div>

          </div>

        </div>

      </motion.section>

      {/* API ERROR */}

      {error && (

        <div
          role="alert"
          className="flex flex-wrap items-center
            justify-between gap-3 bg-red-50
            border border-red-100 rounded-2xl p-4"
        >

          <div className="flex items-center
            gap-3 text-red-700">

            <AlertCircle size={20} />

            <div>

              <p className="text-sm font-semibold">
                Connection unavailable
              </p>

              <p className="text-xs mt-1">
                {error}
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={() => setRetry((value) => value + 1)}
            className="flex items-center gap-2
              text-xs font-semibold bg-white
              text-red-700 border border-red-200
              rounded-lg px-3 py-2"
          >

            <RefreshCw size={14} />

            Retry connection

          </button>

        </div>

      )}

      {/* PLATFORM STATISTICS */}

      <section className="space-y-4">

        <div className="flex items-center
          justify-between">

          <div>

            <h2 className="text-xl font-bold
              text-slate-900">

              Platform at a glance

            </h2>

            <p className="text-sm text-slate-500 mt-1">

              Coverage of our demonstration dataset.

            </p>

          </div>

          <span className="hidden sm:block
            text-xs text-slate-400">

            API-driven statistics

          </span>

        </div>

        <div className="grid grid-cols-1
          sm:grid-cols-2 xl:grid-cols-4 gap-4">

          {loading ? (

            Array.from({ length: 4 }).map((_, index) => (

              <div
                key={index}
                className="premium-card p-5 space-y-4"
                aria-hidden="true"
              >

                <div className="skeleton w-11 h-11" />

                <div className="skeleton w-20 h-8" />

                <div className="skeleton w-32 h-4" />

              </div>

            ))

          ) : (

            <>

              <StatCard
                title="Supported Cities"
                value={stats?.cities ?? "—"}
                icon={MapPin}
                description="Geographical coverage"
              />

              <StatCard
                title="Treatments"
                value={stats?.treatments ?? "—"}
                icon={Stethoscope}
                description="Treatment catalog"
              />

              <StatCard
                title="Medical Specialties"
                value={stats?.specialties ?? "—"}
                icon={HeartPulse}
                description="Healthcare navigation"
              />

              <StatCard
                title="Healthcare Schemes"
                value={stats?.schemes ?? "—"}
                icon={ShieldCheck}
                description="Official resources"
              />

            </>

          )}

        </div>

      </section>

      {/* INTELLIGENT HEALTHCARE TOOLS */}

      <section className="space-y-5">

        <div>

          <p className="text-xs font-semibold
            tracking-widest text-teal-700 mb-2">

            EXPLORE THE PLATFORM

          </p>

          <h2 className="text-2xl font-bold
            tracking-tight text-slate-900">

            Intelligent healthcare tools

          </h2>

          <p className="text-sm text-slate-500 mt-2">

            Everything you need to explore and manage
            healthcare financial scenarios.

          </p>

        </div>

        <div className="grid md:grid-cols-2
          xl:grid-cols-3 gap-5">

          {features.map(
            ({
              title,
              description,
              icon: Icon,
              path,
              category,
              color,
            }, index) => (

              <motion.div
                key={path}
                initial={reduceMotion
                  ? false
                  : { opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.35,
                  delay: reduceMotion ? 0 : index * 0.06,
                }}
                whileHover={
                  reduceMotion ? undefined : { y: -4 }
                }
                className="h-full"
              >

                <Link
                  to={path}
                  className="premium-card group
                    block p-6 h-full"
                >

                  <div className="flex items-center
                    justify-between gap-3">

                    <div className={`w-13 h-13
                      rounded-2xl flex items-center
                      justify-center ${color}`}>

                      <Icon size={25} />

                    </div>

                    <ArrowRight
                      size={19}
                      className="text-slate-300
                        group-hover:text-teal-600
                        transition-colors"
                    />

                  </div>

                  <p className="text-[10px]
                    font-semibold tracking-wider
                    text-slate-400 mt-5">

                    {category}

                  </p>

                  <h3 className="text-lg font-bold
                    text-slate-900 mt-2">

                    {title}

                  </h3>

                  <p className="text-sm text-slate-500
                    leading-relaxed mt-3">

                    {description}

                  </p>

                  <span className="flex items-center
                    gap-2 text-teal-700 text-sm
                    font-semibold mt-6">

                    Explore feature

                    <ArrowRight size={15} />

                  </span>

                </Link>

              </motion.div>

            )
          )}

        </div>

      </section>

      {/* HOW IT WORKS */}

      <section className="premium-card p-6 md:p-8">

        <p className="text-xs font-semibold
          tracking-widest text-teal-700">

          SIMPLE AND INTELLIGENT

        </p>

        <h2 className="text-2xl font-bold
          text-slate-900 mt-2">

          How AarogyaPath works

        </h2>

        <p className="text-sm text-slate-500 mt-2">

          From healthcare questions to a structured
          financial plan.

        </p>

        <div className="grid sm:grid-cols-2
          xl:grid-cols-4 gap-6 mt-8">

          {workflow.map(
            ({ number, title, description, icon: Icon }) => (

              <div key={number} className="relative">

                <div className="flex items-center
                  justify-between">

                  <div className="bg-teal-50
                    text-teal-700 rounded-xl p-3">

                    <Icon size={23} />

                  </div>

                  <span className="text-3xl
                    font-bold text-slate-200">

                    {number}

                  </span>

                </div>

                <h3 className="font-bold
                  text-slate-800 mt-4">

                  {title}

                </h3>

                <p className="text-sm text-slate-500
                  leading-relaxed mt-2">

                  {description}

                </p>

              </div>

            )
          )}

        </div>

      </section>

      {/* RESPONSIBLE AI DISCLAIMER */}

      <section className="flex flex-col
        sm:flex-row items-start gap-4
        rounded-2xl bg-teal-50
        border border-teal-100 p-5">

        <div className="bg-white rounded-xl
          p-3 text-teal-700">

          <ShieldCheck size={24} />

        </div>

        <div>

          <h3 className="font-bold text-teal-900">

            Designed for responsible healthcare navigation

          </h3>

          <p className="text-sm text-teal-800/80
            leading-relaxed mt-2">

            AarogyaPath AI is a demonstration platform.
            Facility information and medical prices are
            synthetic. AI estimates support financial
            exploration and do not constitute medical
            diagnosis, treatment advice or verified
            hospital quotations.

          </p>

        </div>

      </section>

      {/* FOOTER */}

      <footer className="flex flex-wrap
        justify-between gap-3 border-t
        border-slate-200 pt-5
        text-xs text-slate-400">

        <span>
          AarogyaPath AI · Intelligent Healthcare Navigation
        </span>

        <span>
          Hackathon Prototype · Version 1.0
        </span>

      </footer>

    </div>
  );
}
