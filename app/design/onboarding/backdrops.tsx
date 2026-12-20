"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Art } from "../_components/art/art";
import type { OnboardingArt } from "../_theme/art";
import { usePrefersReducedMotion } from "../_lib/hooks";

/**
 * Themed background per onboarding step. The founder's photo art drops into
 * public/art/onboarding/<name>.webp; until then each scene is built from light:
 * a tinted room gradient (never a flat fill), slow drifting haze, the scene's own
 * light source, and the app's film grain on top. Motion is slow drift only (no
 * periodic pulses that could read as a beat), and stops under reduced motion.
 */

/** The room every scene sits in: tinted ceiling to dark floor, a floor bounce and drifting haze. */
function Room({ top, floor, haze, children }: { top: string; floor: string; haze: string; children?: ReactNode }) {
  const reduced = usePrefersReducedMotion();
  return (
    <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${top} 0%, #0a090c 46%, #050406 100%)` }}>
      <div className="absolute inset-x-0 bottom-0 h-[45%]" style={{ background: `radial-gradient(70% 90% at 50% 100%, ${floor}, transparent 70%)` }} />
      <motion.div
        className="absolute inset-[-15%]"
        style={{ background: `radial-gradient(40% 30% at 30% 40%, ${haze}, transparent 70%), radial-gradient(36% 28% at 72% 58%, ${haze}, transparent 70%)` }}
        animate={reduced ? undefined : { x: ["0%", "4%", "-2%", "0%"], y: ["0%", "-3%", "2%", "0%"] }}
        transition={{ duration: 38, repeat: Infinity, ease: "easeInOut" }}
      />
      {children}
    </div>
  );
}

function Scene({ scene }: { scene: OnboardingArt }) {
  const reduced = usePrefersReducedMotion();
  const drift = reduced ? {} : { animate: { x: [0, 18, 0], y: [0, -10, 0] }, transition: { duration: 18, repeat: Infinity, ease: "easeInOut" as const } };

  switch (scene) {
    case "welcome":
      return (
        <Room top="#1a0f0c" floor="rgba(255,110,40,0.16)" haze="rgba(255,150,90,0.06)">
          <motion.div {...drift} className="absolute inset-[-10%] bg-[radial-gradient(40%_36%_at_72%_78%,rgba(255,120,40,0.34),transparent_70%),radial-gradient(18%_16%_at_86%_70%,rgba(255,59,48,0.4),transparent_70%),radial-gradient(22%_18%_at_18%_14%,rgba(124,232,255,0.12),transparent_70%)]" />
          {/* amp pilot light */}
          <div className="absolute top-[68%] right-[14%] size-2.5 rounded-full bg-[#ff3b30] shadow-[0_0_24px_8px_rgba(255,59,48,0.6)]" />
          {/* grille-cloth weave catching the amp glow */}
          <div
            className="absolute right-0 bottom-0 h-[55%] w-[60%] opacity-[0.16] [mask-image:radial-gradient(60%_70%_at_70%_80%,black,transparent)]"
            style={{ backgroundImage: "repeating-linear-gradient(45deg, rgba(255,210,160,0.4) 0 1px, transparent 1px 4px), repeating-linear-gradient(-45deg, rgba(255,210,160,0.3) 0 1px, transparent 1px 4px)" }}
          />
        </Room>
      );
    case "guitar-pick":
      return (
        <Room top="#17120d" floor="color-mix(in oklab, var(--g-accent) 20%, transparent)" haze="rgba(255,236,200,0.05)">
          {[14, 38, 62, 86].map((x, i) => (
            <motion.div
              key={x}
              className="absolute top-0 h-full w-[30%] -translate-x-1/2 bg-[linear-gradient(180deg,rgba(255,236,200,0.16),rgba(255,236,200,0.03)_70%,transparent)] [clip-path:polygon(42%_0,58%_0,100%_100%,0_100%)]"
              style={{ left: `${x}%` }}
              initial={{ opacity: 0.6 }}
              animate={reduced ? { opacity: 0.8 } : { opacity: [0.6, 0.9, 0.6] }}
              transition={{ duration: 9 + i * 2.3, repeat: reduced ? 0 : Infinity, ease: "easeInOut" }}
            />
          ))}
          {/* pools of light on the showroom floor */}
          <div className="absolute inset-x-0 bottom-[6%] flex justify-around px-[4%]">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="h-6 w-[18%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,236,200,0.16),transparent)]" />
            ))}
          </div>
        </Room>
      );
    case "amp-pick":
      return (
        <Room top="#150c0a" floor="rgba(255,110,40,0.2)" haze="rgba(255,120,60,0.05)">
          <div className="absolute inset-x-[8%] top-[22%] flex justify-between">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <span key={i} className="size-2 rounded-full bg-[#ff4a2e] shadow-[0_0_18px_6px_rgba(255,74,46,0.45)]" />
            ))}
          </div>
          <div
            className="absolute inset-x-0 bottom-0 h-[50%] opacity-[0.14] [mask-image:linear-gradient(0deg,black,transparent)]"
            style={{ backgroundImage: "repeating-linear-gradient(45deg, rgba(255,210,160,0.4) 0 1px, transparent 1px 4px), repeating-linear-gradient(-45deg, rgba(255,210,160,0.3) 0 1px, transparent 1px 4px)" }}
          />
        </Room>
      );
    case "listen":
      return (
        <Room top="#081419" floor="rgba(124,232,255,0.1)" haze="rgba(124,232,255,0.05)">
          <svg viewBox="0 0 1200 400" preserveAspectRatio="none" className="absolute inset-x-0 top-[30%] h-[40%] w-full opacity-50">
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
        </Room>
      );
    case "tune":
      return (
        <Room top="#141010" floor="rgba(255,190,120,0.1)" haze="rgba(255,200,140,0.05)">
          <div className="absolute top-1/2 left-[-10%] h-[2px] w-[120%] -rotate-[14deg] overflow-hidden bg-[linear-gradient(90deg,transparent,rgba(230,233,238,0.5)_30%,rgba(230,233,238,0.6)_70%,transparent)] shadow-[0_0_20px_rgba(255,200,140,0.4)]">
            {/* a glint sliding slowly along the string */}
            <motion.span
              className="absolute inset-y-0 w-[18%] bg-[linear-gradient(90deg,transparent,rgba(255,226,180,1),transparent)]"
              initial={{ left: "40%" }}
              animate={reduced ? undefined : { left: ["-20%", "110%"] }}
              transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", repeatDelay: 3 }}
            />
          </div>
          <div className="absolute inset-0 bg-[radial-gradient(10%_14%_at_30%_30%,rgba(255,180,90,0.16),transparent),radial-gradient(8%_12%_at_75%_70%,rgba(255,180,90,0.12),transparent),radial-gradient(12%_16%_at_62%_22%,rgba(124,232,255,0.08),transparent)]" />
        </Room>
      );
    case "rhythm":
      // No pendulum here: the real one is on the step, swinging on its scheduled click.
      return (
        <Room top="#140e14" floor="color-mix(in oklab, var(--g-accent) 18%, transparent)" haze="rgba(255,190,140,0.05)">
          <svg viewBox="0 0 1200 500" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[55%] w-full opacity-40">
            {[1, 2, 3, 4].map((k) => (
              <ellipse key={k} cx="900" cy="470" rx={k * 150} ry={k * 34} fill="none" stroke="var(--g-accent)" strokeOpacity={0.5 / k} strokeWidth="1.2" />
            ))}
          </svg>
          <div className="absolute inset-0 bg-[radial-gradient(34%_40%_at_78%_44%,rgba(255,220,170,0.1),transparent_70%)]" />
        </Room>
      );
    case "ready":
      return (
        <Room top="#120d0a" floor="rgba(255,200,150,0.14)" haze="rgba(255,220,180,0.06)">
          <motion.div
            className="absolute top-[10%] left-1/2 h-[42%] w-[30%] max-w-[300px] -translate-x-1/2 rounded-t-[6px] bg-[linear-gradient(180deg,#ffe6c2,#ffb978_55%,rgba(255,150,80,0.12))] shadow-[0_0_140px_50px_rgba(255,180,110,0.3)]"
            initial={{ scaleX: reduced ? 1 : 0.05, opacity: 0.5 }}
            animate={{ scaleX: 1, opacity: 0.8 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          />
          {/* light spilling across the floor from the open door */}
          <div className="absolute inset-x-0 bottom-0 h-[56%] bg-[linear-gradient(0deg,#060507_45%,transparent)]" />
          <div className="absolute bottom-0 left-1/2 h-[48%] w-[70%] -translate-x-1/2 bg-[radial-gradient(50%_60%_at_50%_0%,rgba(255,210,160,0.12),transparent_70%)] [clip-path:polygon(38%_0,62%_0,100%_100%,0_100%)]" />
        </Room>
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
