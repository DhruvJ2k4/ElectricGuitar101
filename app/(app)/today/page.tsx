"use client";

import Link from "next/link";
import { TodayScreen } from "../../design/today/today-screen";
import { learnerGuitar, nextLesson, streak, useClientNow, useProgress } from "@/lib/progress";

/** Nothing marked until the learner's own days have loaded. */
const NO_WEEK = Array.from({ length: 7 }, () => "next" as const);

function weekMarks(days: string[], now: Date) {
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const key = (x: Date) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    if (days.includes(key(d))) return "done" as const;
    if (key(d) === key(now)) return "today" as const;
    return "next" as const;
  });
}

function greeting(now: Date) {
  const h = now.getHours();
  return h < 12 ? "Good morning." : h < 17 ? "Good afternoon." : "Good evening.";
}

export default function TodayPage() {
  const p = useProgress();
  const next = nextLesson(p);
  const now = useClientNow();
  return (
    <TodayScreen
      greeting={now ? greeting(now) : "Hello."}
      lesson={next ? { title: next.title, minutes: next.minutes } : undefined}
      chapterN={next?.chapter.number}
      index={next?.index}
      streak={now ? streak(p, now) : 0}
      week={now ? weekMarks(p.days, now) : NO_WEEK}
      guitar={learnerGuitar(p)}
      doneCard={
        next ? undefined : (
          <section className="flex min-h-[390px] flex-col justify-end rounded-[28px] border border-(--c-rule) bg-[linear-gradient(160deg,#15111a_0%,#0d0b0f_45%,#120c0a_100%)] p-6 sm:p-12">
            <p className="text-[15px] text-(--c-muted)">Bedroom, done</p>
            <h2 className="t-display mt-2 max-w-[14ch] text-[46px] sm:text-[72px]">Seven lessons in.</h2>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/library" className="btn btn-primary min-h-14 px-8 text-[18px]">
                Play a free song
              </Link>
              <Link href="/paywall?from=wall" className="btn btn-quiet min-h-14 px-6 text-[16px]">
                See the paid plan
              </Link>
            </div>
          </section>
        )
      }
    />
  );
}
