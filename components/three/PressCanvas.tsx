"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode, useEffect, useRef, useState } from "react";
import PressFallback from "@/components/three/PressFallback";
import type { SceneMode } from "@/components/three/PressScene";

// The 3D code (three.js) is a big download, so it is fetched only here, in the browser, and only
// when this component actually runs.
const PressScene = dynamic(() => import("@/components/three/PressScene"), {
  ssr: false,
  loading: () => <PressFallback />,
});

const NO_PROGRESS = { current: 0 };

// If the 3D ever throws (an old graphics driver, a lost context), show the illustration instead
// of breaking the page.
class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function PressCanvas({
  mode,
  progress,
  className = "",
  label,
}: {
  mode: SceneMode;
  /** 0..1, only used by the "explode" mode (scroll position) */
  progress?: { current: number };
  className?: string;
  label: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [canRun, setCanRun] = useState(false);
  const [visible, setVisible] = useState(false);

  // Run the 3D only where it will work and the visitor has not asked for less motion or data.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    let webgl = false;
    try {
      const probe = document.createElement("canvas");
      webgl = Boolean(probe.getContext("webgl2") || probe.getContext("webgl"));
    } catch {
      webgl = false;
    }
    setCanRun(webgl && !reduce && !saver);
  }, []);

  // Draw frames only while it is on screen: no battery or CPU use when scrolled away.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "120px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className={className} role="img" aria-label={label}>
      {canRun ? (
        <Boundary fallback={<PressFallback />}>
          <PressScene mode={mode} progress={progress ?? NO_PROGRESS} active={visible} />
        </Boundary>
      ) : (
        <PressFallback />
      )}
    </div>
  );
}
