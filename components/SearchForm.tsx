import { Search } from "lucide-react";

// A plain GET form: works without JavaScript and gives every search its own address.
export default function SearchForm({
  defaultValue = "",
  category,
  large = false,
}: {
  defaultValue?: string;
  category?: string;
  large?: boolean;
}) {
  return (
    <form action="/parts" method="get" role="search" className="w-full">
      <label htmlFor={large ? "hero-search" : "part-search"} className="mb-1.5 block text-sm font-semibold">
        Search by part name or part number
      </label>
      <div className="flex gap-2">
        <input
          id={large ? "hero-search" : "part-search"}
          type="search"
          name="q"
          defaultValue={defaultValue}
          maxLength={100}
          placeholder="e.g. gripper, bearing, M2.184.1111"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-xl border border-line bg-white px-4 py-3 text-base outline-none transition focus:border-brand"
        />
        {category && <input type="hidden" name="category" value={category} />}
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-3 text-base font-semibold text-white transition hover:bg-black"
        >
          <Search size={18} aria-hidden /> Search
        </button>
      </div>
    </form>
  );
}
