import Link from "next/link";
import SearchForm from "@/components/SearchForm";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 pb-20 pt-36">
      <h1 className="text-3xl font-extrabold tracking-tight">We could not find that page</h1>
      <p className="prose-lines mt-3 text-lg text-muted">
        The part or page may have been renamed or removed. Search for it below, or go back to the{" "}
        <Link href="/parts" className="font-semibold text-brand hover:underline">full parts list</Link>.
      </p>
      <div className="mt-6">
        <SearchForm />
      </div>
    </div>
  );
}
