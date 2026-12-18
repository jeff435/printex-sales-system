import { Check, Clock, MessageCircle } from "lucide-react";
import type { Availability } from "@/lib/inventory";
import { AVAILABILITY_LABEL } from "@/lib/format";

// Status is shown with an icon and words, never colour alone.
const STYLE: Record<Availability, string> = {
  in_stock: "bg-green-50 text-green-800 ring-green-200",
  limited: "bg-amber-50 text-amber-900 ring-amber-200",
  on_request: "bg-slate-100 text-slate-700 ring-slate-200",
};

export default function AvailabilityBadge({ value }: { value: Availability }) {
  const Icon = value === "in_stock" ? Check : value === "limited" ? Clock : MessageCircle;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${STYLE[value]}`}>
      <Icon size={13} aria-hidden />
      {AVAILABILITY_LABEL[value]}
    </span>
  );
}
