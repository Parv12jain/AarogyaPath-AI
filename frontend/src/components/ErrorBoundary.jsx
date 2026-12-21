
import { Component } from "react";

import {
  AlertTriangle,
  RefreshCw,
  Home,
  ShieldCheck,
} from "lucide-react";

export default class ErrorBoundary extends Component {

  constructor(props) {

    super(props);

    this.state = {
      hasError: false,
    };

  }

  static getDerivedStateFromError() {

    return {
      hasError: true,
    };

  }

  componentDidCatch() {

    // Avoid logging sensitive healthcare information.

    console.error(
      "AarogyaPath encountered a rendering error."
    );

  }

  render() {

    if (!this.state.hasError) {
      return this.props.children;
    }

    return (

      <div className="min-h-screen bg-slate-50
        flex items-center justify-center p-6">

        <div className="max-w-lg w-full
          bg-white rounded-3xl border
          border-slate-200 shadow-sm
          p-8 md:p-10 text-center">

          <div className="w-20 h-20
            bg-amber-50 text-amber-600
            rounded-3xl mx-auto
            flex items-center justify-center">

            <AlertTriangle size={38} />

          </div>

          <p className="text-xs font-semibold
            tracking-widest text-teal-700 mt-6">

            AAROGYAPATH AI

          </p>

          <h1 className="text-2xl font-bold
            text-slate-900 mt-3">

            Something went wrong

          </h1>

          <p className="text-sm text-slate-500
            leading-relaxed mt-3">

            An unexpected application error occurred.
            Reload the page or return to your dashboard.

          </p>

          <div className="space-y-3 mt-7">

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full flex items-center
                justify-center gap-2 bg-teal-700
                hover:bg-teal-800 text-white
                rounded-xl py-3 font-semibold
                transition-colors"
            >

              <RefreshCw size={18} />

              Reload Application

            </button>

            <button
              type="button"
              onClick={() => window.location.assign("/")}
              className="w-full flex items-center
                justify-center gap-2 border
                border-slate-200 rounded-xl
                py-3 text-slate-700
                hover:bg-slate-50 font-medium"
            >

              <Home size={18} />

              Return to Dashboard

            </button>

          </div>

          <div className="border-t border-slate-100
            mt-7 pt-5 flex items-start
            gap-2 text-left">

            <ShieldCheck
              size={18}
              className="text-teal-700 shrink-0"
            />

            <p className="text-xs text-slate-500
              leading-relaxed">

              AarogyaPath AI is a healthcare navigation
              and financial planning prototype.
              For a medical emergency, seek immediate
              medical assistance or call 112 in India.

            </p>

          </div>

        </div>

      </div>

    );

  }

}
