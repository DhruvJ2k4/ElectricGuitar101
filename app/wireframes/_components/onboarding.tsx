"use client";

import { useLayoutEffect, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, MicIcon } from "lucide-react";
import l001 from "@/content/lessons/L0-01-setup.json";
import { cn } from "@/lib/utils";
import { OptionGroup } from "./option-group";
import { Placeholder, WfButton, WfLink } from "./wf";

const STEP_TITLES = [
  "Welcome",
  "Your guitar",
  "Your amp",
  "How we'll listen",
  "First tuning",
  "Your rhythm",
  "Make it an app",
  "Lesson 1",
];

const STRINGS = ["6 · E", "5 · A", "4 · D", "3 · G", "2 · B", "1 · e"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const field = "min-h-11 rounded-md border border-neutral-600 bg-neutral-950 px-3 text-base";

export function Onboarding() {
  const [step, setStep] = useState(0);
  const [body, setBody] = useState<string | null>(null);
  const [pickups, setPickups] = useState<string | null>(null);
  const [selector, setSelector] = useState<string | null>(null);
  const [amp, setAmp] = useState<string | null>(null);
  const [input, setInput] = useState<string | null>(null);
  const [micAllowed, setMicAllowed] = useState(false);
  const [tuned, setTuned] = useState<boolean[]>(STRINGS.map(() => false));
  const [goal, setGoal] = useState<string | null>("15 min");

  useLayoutEffect(() => () => setStep(0), []);

  const total = STEP_TITLES.length;
  const next = () => setStep((s) => Math.min(total - 1, s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 p-4 pb-28 lg:py-10">
      <div>
        <p className="font-mono text-xs text-neutral-400" aria-live="polite">
          Step {step + 1} of {total} · {STEP_TITLES[step]}
        </p>
        <ol className="mt-2 grid grid-cols-8 gap-1" aria-hidden>
          {STEP_TITLES.map((t, i) => (
            <li key={t} className={cn("h-1.5 rounded-full", i <= step ? "bg-neutral-200" : "bg-neutral-700")} />
          ))}
        </ol>
      </div>

      {step === 0 ? (
        <section className="flex flex-col gap-4">
          <h1 className="text-3xl font-semibold">Let&apos;s get you playing.</h1>
          <p className="text-lg text-neutral-200">
            15 minutes a day. Sore fingers are normal for two weeks. We&apos;ll show you real progress.
          </p>
          <WfButton variant="primary" onClick={next} className="self-start">
            Start
          </WfButton>
        </section>
      ) : null}

      {step === 1 ? (
        <section className="flex flex-col gap-4">
          <h1 className="text-2xl font-semibold">Your guitar</h1>
          <OptionGroup
            legend="Body shape"
            name="body"
            options={["Strat-style", "Tele-style", "LP-style", "SG", "Superstrat", "Other"]}
            value={body}
            onChange={setBody}
          />
          <OptionGroup legend="Pickups" name="pickups" options={["SSS", "HSS", "HH"]} value={pickups} onChange={setPickups} columns={3} />
          <OptionGroup legend="Pickup selector" name="selector" options={["3-way", "5-way"]} value={selector} onChange={setSelector} />
          <Placeholder label="Avatar preview" className="min-h-24">
            Avatar holds: {body ?? "your guitar"}
            {pickups ? `, ${pickups}` : ""}
            {selector ? `, ${selector}` : ""}
          </Placeholder>
        </section>
      ) : null}

      {step === 2 ? (
        <section className="flex flex-col gap-4">
          <h1 className="text-2xl font-semibold">Your amp</h1>
          <OptionGroup
            legend="What do you plug into?"
            name="amp"
            options={["Small practice amp", "Modelling amp", "Multi-effects into headphones", "Not sure"]}
            value={amp}
            onChange={setAmp}
          />
          <label className="flex flex-col gap-1 text-sm">
            Model name (optional)
            <input className={field} placeholder="e.g. the name on the front panel" />
          </label>
        </section>
      ) : null}

      {step === 3 ? (
        <section className="flex flex-col gap-4">
          <h1 className="text-2xl font-semibold">How we&apos;ll listen</h1>
          <p className="text-sm text-neutral-300">Everything stays on this device. Nothing is uploaded.</p>
          <OptionGroup
            legend="Your setup"
            name="input"
            options={["Phone or laptop mic near the amp", "USB audio interface"]}
            value={input}
            onChange={setInput}
          />
          <WfButton variant={micAllowed ? "secondary" : "primary"} onClick={() => setMicAllowed(true)} className="self-start">
            <MicIcon aria-hidden className="size-4" />
            {micAllowed ? "Microphone allowed" : "Allow microphone"}
          </WfButton>
          {micAllowed ? (
            <Placeholder label="Live input meter" className="min-h-16">
              Play any string
            </Placeholder>
          ) : null}
          <WfButton variant="ghost" onClick={next} className="self-start">
            Skip: use self-check mode
          </WfButton>
        </section>
      ) : null}

      {step === 4 ? (
        <section className="flex flex-col gap-4">
          <h1 className="text-2xl font-semibold">First tuning</h1>
          <p className="text-sm text-neutral-300">String by string. Thickest first.</p>
          <Placeholder label="Tuner: note + cents needle" className="min-h-28" />
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {STRINGS.map((s, i) => (
              <li key={s}>
                <button
                  type="button"
                  aria-pressed={tuned[i]}
                  onClick={() => setTuned((t) => t.map((x, j) => (j === i ? !x : x)))}
                  className={cn(
                    "flex min-h-11 w-full items-center justify-between gap-2 rounded-md border px-3 text-sm",
                    tuned[i] ? "border-2 border-neutral-100 font-semibold" : "border-dashed border-neutral-600",
                  )}
                >
                  {s}
                  <span className="flex items-center gap-1 text-xs">
                    {tuned[i] ? <CheckIcon aria-hidden className="size-4" /> : null}
                    {tuned[i] ? "In tune" : "Not yet"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="text-xs text-neutral-400">Wireframe only: tap a string to mark it in tune.</p>
        </section>
      ) : null}

      {step === 5 ? (
        <section className="flex flex-col gap-4">
          <h1 className="text-2xl font-semibold">Your rhythm</h1>
          <OptionGroup legend="Daily goal" name="goal" options={["5 min", "15 min", "25 min"]} value={goal} onChange={setGoal} columns={3} />
          <label className="flex flex-col gap-1 text-sm">
            Reminder time
            <input type="time" defaultValue="19:00" className={field} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Rest day
            <select defaultValue="Sunday" className={field}>
              {DAYS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
        </section>
      ) : null}

      {step === 6 ? (
        <section className="flex flex-col gap-4">
          <h1 className="text-2xl font-semibold">Make it an app</h1>
          <p className="text-sm text-neutral-300">
            Add it to your Home Screen so reminders work. On iPhone, push reminders only work after this.
          </p>
          <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm">
            <li>iPhone: Share, then Add to Home Screen.</li>
            <li>Android: menu, then Install app.</li>
          </ol>
          <div className="flex flex-col gap-2 sm:flex-row">
            <WfButton variant="primary" onClick={next}>
              I&apos;ve added it
            </WfButton>
            <WfLink href="/wireframes/install">Show me step by step</WfLink>
          </div>
          <label className="flex flex-col gap-1 text-sm">
            Or get email reminders instead
            <input type="email" className={field} placeholder="you@example.com" autoComplete="email" />
          </label>
        </section>
      ) : null}

      {step === 7 ? (
        <section className="flex flex-col gap-4">
          <h1 className="text-2xl font-semibold">Lesson 1</h1>
          <p className="text-lg">{l001.title}</p>
          <p className="text-sm text-neutral-400">
            {l001.durationMinutes} min · Onboarding ends when the first playing step begins.
          </p>
          <WfLink href="/wireframes/lesson" variant="primary" className="self-start">
            Start lesson
          </WfLink>
          <p className="text-xs text-neutral-400">Wireframe: opens the L1-01 player, the only lesson wired up.</p>
        </section>
      ) : null}

      {step > 0 ? (
        <div className="fixed inset-x-0 bottom-0 flex gap-2 border-t border-neutral-700 bg-neutral-950 p-3 lg:static lg:border-0 lg:bg-transparent lg:p-0">
          <WfButton onClick={back} className="flex-1 lg:flex-none">
            <ArrowLeftIcon aria-hidden className="size-4" /> Back
          </WfButton>
          {step < total - 1 ? (
            <WfButton variant="primary" onClick={next} className="flex-1 lg:flex-none">
              Next <ArrowRightIcon aria-hidden className="size-4" />
            </WfButton>
          ) : null}
        </div>
      ) : null}
    </main>
  );
}
