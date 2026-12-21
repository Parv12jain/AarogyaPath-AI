
import { useEffect, useState } from "react";

import {
  NavLink,
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  HeartPulse,
  LayoutDashboard,
  Bot,
  SlidersHorizontal,
  Menu,
  X,
  ShieldCheck,
  Hospital,
  ClipboardList,
  ChartNoAxesCombined,
  ChevronRight,
  Sparkles,
  Activity,
} from "lucide-react";

// NAVIGATION GROUPS

const navigation = [
  {
    group: "WORKSPACE",
    items: [
      {
        name: "Overview",
        path: "/",
        icon: LayoutDashboard,
      },
      {
        name: "AI Healthcare Assistant",
        path: "/chat",
        icon: Bot,
      },
      {
        name: "Cost Optimizer",
        path: "/optimizer",
        icon: SlidersHorizontal,
      },
      {
        name: "Hospital Discovery",
        path: "/hospitals",
        icon: Hospital,
      },
    ],
  },
  {
    group: "FINANCIAL PLANNING",
    items: [
      {
        name: "My Healthcare Plan",
        path: "/my-plan",
        icon: ClipboardList,
      },
      {
        name: "Government Schemes",
        path: "/schemes",
        icon: ShieldCheck,
      },
    ],
  },
  {
    group: "PLATFORM",
    items: [
      {
        name: "Admin Analytics",
        path: "/analytics",
        icon: ChartNoAxesCombined,
      },
    ],
  },
];

const pageDescriptions = {
  "/": "Your intelligent healthcare workspace",
  "/chat": "Conversational healthcare navigation",
  "/optimizer": "Explore budget-aware treatment scenarios",
  "/hospitals": "Discover synthetic healthcare facilities",
  "/my-plan": "Manage healthcare plans and expenses",
  "/schemes": "Explore government healthcare resources",
  "/analytics": "Dataset insights and model performance",
};

export default function DashboardLayout() {

  const [open, setOpen] = useState(false);

  const location = useLocation();

  const currentPage = navigation
    .flatMap((group) => group.items)
    .find((item) => item.path === location.pathname);

  const pageTitle = currentPage?.name ?? "Workspace";

  const pageDescription =
    pageDescriptions[location.pathname] ??
    "AI-powered healthcare navigation";

  // CLOSE MOBILE MENU WHEN ROUTE CHANGES

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // CLOSE MENU USING ESCAPE

  useEffect(() => {

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };

  }, []);

  return (
    <div className="min-h-screen bg-[#f5f7fa]">

      {/* MOBILE OVERLAY */}

      {open && (
        <div
          className="fixed inset-0 z-30
            bg-slate-950/50 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* SIDEBAR */}

      <aside
        id="workspace-sidebar"
        className={`fixed inset-y-0 left-0 z-40
          w-72 bg-[#102e3b] text-white
          flex flex-col shadow-xl
          transition-transform duration-300
          ${open
            ? "translate-x-0"
            : "-translate-x-full invisible lg:visible"}
          lg:translate-x-0`}
      >

        {/* BRANDING */}

        <div className="px-5 pt-7 pb-6">

          <div className="flex items-center gap-3">

            <div className="w-12 h-12 shrink-0
              rounded-2xl bg-gradient-to-br
              from-teal-400 to-teal-600
              flex items-center justify-center
              shadow-lg shadow-teal-950/30">

              <HeartPulse size={27} />

            </div>

            <div className="min-w-0">

              <h1 className="text-xl font-bold
                tracking-tight whitespace-nowrap">

                AarogyaPath
                <span className="text-teal-300 ml-1">
                  AI
                </span>

              </h1>

              <p className="text-[9px] text-teal-200
                tracking-[0.18em] font-semibold mt-1">

                INTELLIGENT HEALTHCARE

              </p>

            </div>

            <button
              type="button"
              className="ml-auto lg:hidden
                text-slate-300 hover:text-white"
              onClick={() => setOpen(false)}
              aria-label="Close navigation"
            >

              <X size={20} />

            </button>

          </div>

          <div className="mt-6 rounded-xl
            bg-white/5 border border-white/10
            px-3 py-3 flex items-center gap-3">

            <div className="rounded-lg bg-teal-400/10
              p-2 text-teal-300">

              <Sparkles size={18} />

            </div>

            <div>

              <p className="text-xs font-semibold">
                Healthcare Workspace
              </p>

              <p className="text-[10px]
                text-slate-400 mt-1">

                AI-powered financial navigation

              </p>

            </div>

          </div>

        </div>

        {/* NAVIGATION */}

        <nav
          aria-label="Main navigation"
          className="flex-1 overflow-y-auto
            px-4 space-y-6 pb-5"
        >

          {navigation.map(({ group, items }) => (

            <div key={group}>

              <p className="px-3 mb-3 text-[10px]
                font-semibold tracking-[0.18em]
                text-slate-400">

                {group}

              </p>

              <div className="space-y-1.5">

                {items.map(
                  ({ name, path, icon: Icon }) => (

                    <NavLink
                      key={path}
                      to={path}
                      end={path === "/"}
                      onClick={() => setOpen(false)}
                      className={({ isActive }) =>
                        `group flex items-center
                        gap-3 px-3 py-3 rounded-xl
                        text-[13px] font-medium
                        transition-colors duration-200
                        ${
                          isActive
                            ? "bg-teal-600 text-white shadow-md"
                            : "text-slate-300 hover:bg-white/10 hover:text-white"
                        }`
                      }
                    >

                      {({ isActive }) => (

                        <>

                          <Icon
                            size={19}
                            className="shrink-0"
                          />

                          <span className="flex-1">
                            {name}
                          </span>

                          {isActive && (
                            <ChevronRight size={15} />
                          )}

                        </>

                      )}

                    </NavLink>

                  )
                )}

              </div>

            </div>

          ))}

        </nav>

        {/* RESPONSIBLE AI */}

        <div className="p-4 border-t border-white/10">

          <div className="rounded-2xl bg-white/5
            border border-white/10 p-4">

            <div className="flex items-center gap-2">

              <ShieldCheck
                size={19}
                className="text-teal-300"
              />

              <p className="text-sm font-semibold">
                Responsible AI
              </p>

            </div>

            <p className="text-[11px]
              text-slate-400 leading-relaxed mt-3">

              Financial guidance, not medical diagnosis.
              Facility and pricing information is synthetic.

            </p>

          </div>

          <div className="flex items-center
            justify-between mt-4 px-1">

            <span className="text-[10px] text-slate-400">
              AarogyaPath AI
            </span>

            <span className="text-[10px] text-teal-300">
              Version 1.0
            </span>

          </div>

        </div>

      </aside>

      {/* MAIN WORKSPACE */}

      <div className="lg:ml-72 min-w-0">

        {/* TOP NAVIGATION */}

        <header className="sticky top-0 z-20
          bg-white/90 backdrop-blur-xl
          border-b border-slate-200
          px-4 md:px-8 py-4">

          <div className="flex items-center
            justify-between gap-4">

            <div className="flex items-center
              gap-3 min-w-0">

              <button
                type="button"
                className="lg:hidden p-2 rounded-lg
                  hover:bg-slate-100 text-slate-700"
                onClick={() => setOpen(true)}
                aria-label="Open navigation"
                aria-expanded={open}
                aria-controls="workspace-sidebar"
              >

                <Menu size={22} />

              </button>

              <div className="min-w-0">

                <div className="hidden sm:flex
                  items-center gap-1 text-xs
                  text-slate-400 mb-1">

                  <span>Workspace</span>

                  <ChevronRight size={12} />

                  <span className="text-teal-700">
                    {pageTitle}
                  </span>

                </div>

                <h2 className="font-bold
                  text-slate-800 text-sm md:text-base">

                  {pageTitle}

                </h2>

                <p className="hidden sm:block
                  text-xs text-slate-500 mt-1">

                  {pageDescription}

                </p>

              </div>

            </div>

            <div className="flex items-center
              gap-3 shrink-0">

              <div className="hidden md:flex
                items-center gap-2 text-xs
                text-slate-500">

                <Activity
                  size={16}
                  className="text-teal-600"
                />

                Healthcare AI

              </div>

              <span className="flex items-center
                gap-2 text-[11px] font-semibold
                bg-amber-50 border border-amber-100
                text-amber-700 px-3 py-2 rounded-full">

                <span className="w-1.5 h-1.5
                  rounded-full bg-amber-500"
                />

                Demo Mode

              </span>

            </div>

          </div>

        </header>

        {/* PAGE CONTENT */}

        <main className="p-4 md:p-8
          max-w-[1600px] mx-auto min-w-0">

          <Outlet />

        </main>

      </div>

    </div>
  );
}
