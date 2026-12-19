"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, ImageUp, QrCode, X } from "lucide-react";
import { sendEvent } from "@/components/Beacon";

// The browser's built-in code reader. It is not in TypeScript's built-in types, so describe the part we use.
interface Detector {
  detect(source: ImageBitmapSource): Promise<{ rawValue: string }[]>;
}
type DetectorClass = new (options?: { formats?: string[] }) => Detector;

const detectorClass = (): DetectorClass | null =>
  typeof window !== "undefined" ? ((window as unknown as { BarcodeDetector?: DetectorClass }).BarcodeDetector ?? null) : null;

/** Where a scanned code should take the visitor: a part page if it is a part link, else a search. */
export function destinationFor(raw: string): string {
  const text = raw.trim().slice(0, 200);
  try {
    const url = new URL(text);
    const match = url.pathname.match(/^\/parts\/([a-z0-9][a-z0-9-]*)\/?$/i);
    if (match) return `/parts/${match[1].toLowerCase()}`;
    const q = url.searchParams.get("q");
    if (q) return `/parts?q=${encodeURIComponent(q.slice(0, 100))}`;
  } catch {
    // not a link: treat it as a part number or name
  }
  return `/parts?q=${encodeURIComponent(text.slice(0, 100))}`;
}

// "Scan QR": point the camera at a code on a part or its box and the part opens straight away.
export default function QrScanButton({ tone = "dark" }: { tone?: "dark" | "light" | "app" }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const done = useRef(false);

  const stop = useCallback(() => {
    window.clearInterval(timer.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  }, []);

  const found = useCallback(
    (raw: string) => {
      if (done.current) return;
      done.current = true;
      stop();
      setOpen(false);
      sendEvent({ kind: "scan" });
      router.push(destinationFor(raw));
    },
    [router, stop],
  );

  useEffect(() => {
    if (!open) return;
    done.current = false;
    setMessage("");
    const Detector = detectorClass();
    if (!Detector) {
      setMessage("This browser cannot read codes. Try Chrome on an Android phone, or type the part number in the search box.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setMessage("The camera is not available here. Use “Scan from a photo”, or type the part number.");
      return;
    }
    let detector: Detector;
    try {
      detector = new Detector({ formats: ["qr_code", "code_128", "code_39", "ean_13", "ean_8", "data_matrix"] });
    } catch {
      detector = new Detector(); // this device supports only some formats: let it use them all
    }
    let cancelled = false;
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream.current = s;
        const el = video.current;
        if (!el) return;
        el.srcObject = s;
        void el.play();
        timer.current = window.setInterval(async () => {
          if (!video.current || video.current.readyState < 2) return;
          try {
            const codes = await detector.detect(video.current);
            if (codes[0]?.rawValue) found(codes[0].rawValue);
          } catch {
            // a frame that cannot be read is skipped
          }
        }, 300);
      })
      .catch(() => setMessage("We could not open the camera. Allow camera access for this site, or use “Scan from a photo”."));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKey);
      stop();
    };
  }, [open, found, stop]);

  const fromPhoto = async (file: File | undefined) => {
    const Detector = detectorClass();
    if (!file || !Detector) return;
    try {
      const bitmap = await createImageBitmap(file);
      const codes = await new Detector().detect(bitmap);
      if (codes[0]?.rawValue) found(codes[0].rawValue);
      else setMessage("No code found in that photo. Try a closer, sharper one.");
    } catch {
      setMessage("We could not read that photo. Try another one.");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Scan a QR code to find a part"
        className={
          tone === "app"
            ? "inline-flex h-11 w-11 items-center justify-center rounded-full text-ink/70 transition hover:bg-black/5 hover:text-brand"
            : `inline-flex items-center gap-2 rounded-xl px-4 py-3.5 text-base font-semibold transition ${
                tone === "dark" ? "bg-white/10 text-white hover:bg-white/20" : "bg-ink/5 text-ink hover:bg-ink/10"
              }`
        }
      >
        <QrCode size={tone === "app" ? 24 : 18} aria-hidden />
        {tone !== "app" && <span className="hidden sm:inline">Scan</span>}
      </button>

      {open && (
        <div role="dialog" aria-modal="true" aria-label="Scan a code" className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-md overflow-hidden rounded-3xl bg-night text-white shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4">
              <div>
                <p className="font-bold">Find a part instantly</p>
                <p className="text-sm text-white/60">Point the camera at the code on the part or its box.</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close scanner" className="rounded-xl p-2 hover:bg-white/10">
                <X size={18} aria-hidden />
              </button>
            </div>
            <div className="relative mx-4 aspect-square overflow-hidden rounded-2xl bg-black">
              <video ref={video} muted playsInline className="h-full w-full object-cover" />
              <div className="pointer-events-none absolute inset-8 rounded-3xl shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]" aria-hidden />
              {!message && <Camera className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white/30" size={36} aria-hidden />}
            </div>
            {message && <p className="px-5 pt-3 text-sm text-amber" role="status">{message}</p>}
            <div className="flex flex-wrap items-center gap-3 p-5">
              {detectorClass() && (
                <label className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl bg-white/10 px-4 py-3 text-sm font-bold transition hover:bg-white/20">
                  <ImageUp size={16} aria-hidden /> Scan from a photo
                  <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => void fromPhoto(e.target.files?.[0])} />
                </label>
              )}
              <button type="button" onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 text-sm font-bold text-white/70 hover:text-white">
                Type it instead
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
