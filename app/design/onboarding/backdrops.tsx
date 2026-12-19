"use client";

import { AnimatePresence, motion } from "motion/react";
import { Art } from "../_components/art/art";
import type { OnboardingArt } from "../_theme/art";
import { usePrefersReducedMotion } from "../_lib/hooks";

/**
 * Themed background per onboarding step. The founder's photo art drops into
 * public/art/onboarding/<name>.webp; until then each scene is drawn with light
 * only (CSS gradients and one SVG), so the steps still feel like places.
 */
function Scene({ scene }: { scene: OnboardingArt }) {
  const reduced = usePrefersReducedMotion();
  const drift = reduced ? {} : { animate: { x: [0, 18, 0], y: [0, -10, 0] }, transition: { duration: 18, repeat: Infinity, ease: "easeInOut" as const } };

  switch (scene) {
    case "welcome":
      return (
        <div className="absolute inset-0 bg-[#07060a]">
          <motion.div {...drift} className="absolute inset-[-10%] bg-[radial-gradient(40%_36%_at_72%_78%,rgba(255,120,40,0.34),transparent_70%),radial-gradient(18%_16%_at_86%_70%,rgba(255,59,48,0.4),transparent_70%),radial-gradient(14%_12%_at_22%_74%,rgba(124,232,255,0.16),transparent_70%)]" />
          <div className="absolute top-[68%] right-[14%] size-2.5 rounded-full bg-[#ff3b30] shadow-[0_0_24px_8px_rgba(255,59,48,0.6)]" />
        </div>
      );
    case "guitar-pick":
      return (
        <div className="absolute inset-0 bg-[#060508]">
          {[14, 38, 62, 86].map((x, i) => (
            <motion.div
              key={x}
              className="absolute top-0 h-full w-[30%] -translate-x-1/2 bg-[linear-gradient(180deg,rgba(255,236,200,0.14),rgba(255,236,200,0.02)_70%,transparent)] [clip-path:polygon(42%_0,58%_0,100%_100%,0_100%)]"
              style={{ left: `${x}%` }}
              initial={{ opacity: 0.5 }}
              animate={reduced ? { opacity: 0.8 } : { opacity: [0.55, 0.9, 0.55] }}
              transition={{ duration: 6 + i, repeat: reduced ? 0 : Infinity, ease: "easeInOut" }}
            />
          ))}
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-[radial-gradient(60%_80%_at_50%_100%,color-mix(in_oklab,var(--g-accent)_22%,transparent),transparent_70%)]" />
        </div>
      );
    case "amp-pick":
      return (
        <div className="absolute inset-0 bg-[#07060a]">
          <div className="absolute inset-0 bg-[radial-gradient(80%_40%_at_50%_100%,rgba(255,110,40,0.18),transparent_70%)]" />
          <div className="absolute inset-x-[8%] top-[22%] flex justify-between">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <motion.span
                key={i}
                className="size-2 rounded-full bg-[#ff4a2e] shadow-[0_0_18px_6px_rgba(255,74,46,0.5)]"
                animate={reduced ? undefined : { opacity: [1, 0.55, 1] }}
                transition={{ duration: 3 + i * 0.7, repeat: Infinity }}
              />
            ))}
          </div>
        </div>
      );
    case "listen":
      return (
        <div className="absolute inset-0 bg-[#05080a]">
          <svg viewBox="0 0 1200 400" preserveAspectRatio="none" className="absolute inset-x-0 top-[30%] h-[40%] w-full opacity-60">
            <motion.path
              d="M0 200 C100 200 120 120 200 200 S300 300 400 200 S520 60 600 200 S720 330 800 200 S920 110 1000 200 S1120 260 1200 200"
              fill="none"
              stroke="#7ce8ff"
              strokeWidth="2"
              initial={{ pathLength: reduced ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2.4, ease: "easeInOut" }}
            />
          </svg>
          <div className="absolute inset-0 bg-[radial-gradient(50%_40%_at_50%_50%,rgba(124,232,255,0.1),transparent_70%)]" />
        </div>
      );
    case "tune":
      return (
        <div className="absolute inset-0 bg-[#070608]">
          <div className="absolute top-1/2 left-[-10%] h-[2px] w-[120%] -rotate-[14deg] bg-[linear-gradient(90deg,transparent,rgba(230,233,238,0.6)_40%,rgba(255,220,170,0.9)_55%,transparent)] shadow-[0_0_20px_rgba(255,200,140,0.5)]" />
          <div className="absolute inset-0 bg-[radial-gradient(10%_14%_at_30%_30%,rgba(255,180,90,0.18),transparent),radial-gradient(8%_12%_at_75%_70%,rgba(255,180,90,0.14),transparent),radial-gradient(12%_16%_at_62%_22%,rgba(124,232,255,0.08),transparent)]" />
        </div>
      );
    case "rhythm":
      return (
        <div className="absolute inset-0 bg-[#070609]">
          <svg viewBox="0 0 600 400" className="absolute inset-x-0 top-[6%] mx-auto h-[70%] w-full opacity-50">
            <defs>
              <linearGradient id="ob-trail" x1="0" x2="1">
                <stop offset="0" stopColor="var(--g-accent)" stopOpacity="0" />
                <stop offset="0.5" stopColor="var(--g-accent)" stopOpacity="0.8" />
                <stop offset="1" stopColor="var(--g-accent)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M140 300 A200 200 0 0 1 460 300" fill="none" stroke="url(#ob-trail)" strokeWidth="3" />
            <motion.g style={{ originX: "300px", originY: "40px" }} animate={reduced ? undefined : { rotate: [-28, 28, -28] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}>
              <line x1="300" y1="40" x2="300" y2="320" stroke="rgba(243,238,230,0.35)" strokeWidth="2" />
              <circle cx="300" cy="250" r="9" fill="var(--g-accent)" />
            </motion.g>
          </svg>
        </div>
      );
    case "ready":
      return (
        <div className="absolute inset-0 bg-[#060507]">
          <motion.div
            className="absolute top-[10%] left-1/2 h-[42%] w-[30%] max-w-[300px] -translate-x-1/2 rounded-t-[6px] bg-[linear-gradient(180deg,#fff2de,#ffcf94_60%,rgba(255,170,100,0.15))] shadow-[0_0_120px_40px_rgba(255,200,150,0.28)]"
            initial={{ scaleX: reduced ? 1 : 0.05, opacity: 0.5 }}
            animate={{ scaleX: 1, opacity: 0.8 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          />
          <div className="absolute inset-x-0 bottom-0 h-[56%] bg-[linear-gradient(0deg,#060507_45%,transparent)]" />
        </div>
      );
  }
}

export function StepBackdrop({ scene }: { scene: OnboardingArt }) {
  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden">
      <AnimatePresence initial={false}>
        <motion.div key={scene} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}>
          <Art id={`onboarding/${scene}`} priority fallback={<Scene scene={scene} />} />
        </motion.div>
      </AnimatePresence>
      {/* Reading scrim: content always sits on a dark, even field */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,rgba(6,5,8,0.25),rgba(6,5,8,0.78))]" />
    </div>
  );
}
