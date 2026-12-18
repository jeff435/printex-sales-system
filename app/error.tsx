"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";

// Shown if the inventory could not be reached even after waiting and retrying. The message
// says what happened and what to do, instead of a bare "Something went wrong".
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl px-4 pb-20 pt-36">
      <h1 className="text-3xl font-extrabold tracking-tight">Our parts list is taking a moment</h1>
      <p className="prose-lines mt-3 text-lg text-muted">
        The stock system is starting up after a rest, which can take up to a minute. Nothing is wrong with your device. Please try
        again in a moment.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 font-semibold text-white transition hover:bg-brand-dark"
        >
          <RefreshCw size={18} aria-hidden /> Try again
        </button>
        <Link href="/contact" className="rounded-xl border border-line px-5 py-3 font-semibold transition hover:border-brand hover:text-brand">
          Contact us instead
        </Link>
      </div>
    </div>
  );
}
