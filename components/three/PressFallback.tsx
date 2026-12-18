import { Cog } from "lucide-react";

// What visitors see while the 3D loads, and instead of it on devices that cannot run it
// (no WebGL, reduced-motion preference, data saver) or if it ever fails. Pure CSS, no scripts.
export default function PressFallback() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden" aria-hidden>
      <div className="absolute h-3/4 w-3/4 rounded-full bg-brand/20 blur-3xl" />
      <Cog className="spin-slow absolute text-brand" style={{ width: "46%", height: "46%", left: "10%", top: "18%" }} strokeWidth={1.1} />
      <Cog className="spin-slow-reverse absolute text-white/80" style={{ width: "32%", height: "32%", right: "12%", top: "12%" }} strokeWidth={1.1} />
      <Cog className="spin-slow-reverse absolute text-white/40" style={{ width: "24%", height: "24%", right: "26%", bottom: "10%" }} strokeWidth={1.1} />
    </div>
  );
}
