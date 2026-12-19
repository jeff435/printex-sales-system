import { Bike, Check, PackageCheck, Package, Store, ClipboardCheck, Inbox, XCircle } from "lucide-react";
import type { OrderTrack } from "@/lib/inventory";

/** Which of the five steps an order is at: 0 received … 4 received by the customer; -1 cancelled. */
export function orderStage(status: OrderTrack["status"]): number {
  switch (status) {
    case "new": return 0;
    case "created": case "contacted": case "quoted": return 1;
    case "packaging": return 2;
    case "dispatched": return 3;
    case "delivered": case "closed": return 4;
    default: return -1;
  }
}

/** A short status word for a badge: Received, Created, Packaging, On its way, Delivered… */
export function orderStageName(o: Pick<OrderTrack, "status" | "delivery_method">): string {
  const bike = o.delivery_method === "bike";
  switch (orderStage(o.status)) {
    case 0: return "Received";
    case 1: return "Created";
    case 2: return "Packaging";
    case 3: return bike ? "On its way" : "Ready to collect";
    case 4: return bike ? "Delivered" : "Collected";
    default: return "Cancelled";
  }
}
/** What to tell the customer, in plain words, for the step they are at. */
export function orderMessage(o: Pick<OrderTrack, "status" | "delivery_method" | "claimed_by" | "rider_name" | "rider_phone">): string {
  const bike = o.delivery_method === "bike";
  switch (orderStage(o.status)) {
    case 0: return "We have your order. Someone on our team will create it shortly.";
    case 1: return `Your order has been created${o.claimed_by ? ` by ${o.claimed_by}` : ""}. We are confirming the parts.`;
    case 2: return "We are packing your parts.";
    case 3:
      return bike
        ? `Your parts are on the way by bike${o.rider_name ? ` with ${o.rider_name}` : ""}${o.rider_phone ? ` (${o.rider_phone})` : ""}.`
        : "Your parts are packed and ready for you to collect.";
    case 4: return bike ? "Delivered. Thank you for ordering with us." : "Collected. Thank you for ordering with us.";
    default: return "This order was cancelled. Contact us if that is a surprise.";
  }
}

// The five steps of an order, with a tick for each one done. Words and ticks, never colour alone.
export default function OrderProgress({ order, tone = "light" }: { order: Pick<OrderTrack, "status" | "delivery_method">; tone?: "light" | "dark" }) {
  const at = orderStage(order.status);
  const bike = order.delivery_method === "bike";
  const steps = [
    { label: "Order received", icon: Inbox },
    { label: "Order created", icon: ClipboardCheck },
    { label: "Packaging", icon: Package },
    { label: bike ? "Sent by bike" : "Ready to collect", icon: bike ? Bike : Store },
    { label: bike ? "Received" : "Collected", icon: PackageCheck },
  ];
  const dark = tone === "dark";

  if (at === -1) {
    return (
      <p className={`flex items-center gap-2 font-bold ${dark ? "text-white" : "text-ink"}`}>
        <XCircle size={20} aria-hidden /> Cancelled
      </p>
    );
  }

  return (
    <ol className="grid grid-cols-5 gap-1" aria-label="Order progress">
      {steps.map(({ label, icon: Icon }, i) => {
        const done = at >= i;
        const current = at === i;
        return (
          <li key={label} className="min-w-0 text-center" aria-current={current ? "step" : undefined}>
            <span
              className={`mx-auto flex h-10 w-10 items-center justify-center rounded-full transition ${
                done ? "bg-brand text-white" : dark ? "bg-white/10 text-white/40" : "bg-ink/10 text-ink/40"
              } ${current ? "ring-4 ring-brand/25" : ""}`}
            >
              {done && !current ? <Check size={18} aria-hidden /> : <Icon size={18} aria-hidden />}
            </span>
            <span className={`mt-2 block text-[11px] leading-tight sm:text-xs ${current ? "font-bold" : dark ? "text-white/55" : "text-muted"}`}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
