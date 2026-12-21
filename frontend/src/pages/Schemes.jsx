
import { useEffect, useState } from "react";

import {
  ShieldCheck,
  ExternalLink,
  LoaderCircle,
} from "lucide-react";

import { getSchemes } from "../api/client";
import { getError } from "../utils/format";

function safeUrl(value) {
  try {
    const url = new URL(value);

    return url.protocol === "https:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export default function Schemes() {
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getSchemes()
      .then(setSchemes)
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">

      <section className="bg-gradient-to-br
        from-[#102e3b] to-teal-700
        text-white rounded-3xl p-8">

        <ShieldCheck size={40} />

        <h1 className="text-3xl font-bold mt-4">
          Government Healthcare Schemes
        </h1>

        <p className="text-teal-100 mt-3 max-w-2xl">
          Explore public healthcare assistance programs
          and verify eligibility through official portals.
        </p>

      </section>

      <div className="bg-amber-50 text-amber-800
        p-4 rounded-xl text-sm">
        Scheme eligibility, coverage and benefits must
        be verified through the relevant official authority.
        No automatic discounts have been applied to estimates.
      </div>

      {loading && (
        <LoaderCircle className="animate-spin text-teal-700" />
      )}

      {error && (
        <p className="text-red-600">{error}</p>
      )}

      {!loading && !error && schemes.length === 0 && (
        <p>No schemes available in the catalog.</p>
      )}

      <div className="grid md:grid-cols-2 gap-5">

        {schemes.map((scheme) => (

          <article
            key={scheme.scheme_id}
            className="bg-white border border-slate-200
              rounded-2xl p-6 space-y-4"
          >

            <div className="bg-teal-50 text-teal-700
              w-14 h-14 rounded-xl flex items-center
              justify-center">

              <ShieldCheck size={28} />

            </div>

            <h2 className="text-xl font-bold">
              {scheme.name}
            </h2>

            <p className="text-sm text-slate-500">
              Check the official portal for eligibility,
              current benefits and participating facilities.
            </p>

            <p className="text-sm text-amber-700">
              Eligibility verification required
            </p>

            {safeUrl(scheme.official_url) && (
              <a
                href={safeUrl(scheme.official_url)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2
                  bg-teal-700 text-white
                  px-5 py-3 rounded-xl"
              >
                Visit Official Portal
                <ExternalLink size={17} />
              </a>
            )}

          </article>

        ))}

      </div>

    </div>
  );
}
