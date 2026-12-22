"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleCheckIcon,
  KeyboardIcon,
  MicIcon,
  MinusIcon,
  Music2Icon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  RepeatIcon,
  RotateCcwIcon,
  SlidersHorizontalIcon,
  TriangleAlertIcon,
  UsersIcon,
  XIcon,
} from "lucide-react";
import { HeadstockTuner } from "../_components/headstock-tuner";
import { StageTab, type NoteVerdict, type StageTabHandle } from "../_components/stage-tab";
import { WorldCanvas } from "../_components/world-canvas/world-canvas";
import { playBandBeat, setBandLevel } from "../_lib/band";
import { centsOff, startListening, stopListening, subscribe } from "../_lib/listen";
import { mulberry32 } from "../_lib/music";
import { SAMPLE_RUN, runAt, type RunSection } from "../_data/song-run";
import { SAMPLE_GUITAR, type GuitarType } from "../_theme/guitars";
import { WORLDS, type WorldId } from "../_theme/worlds";
import { Knob } from "../_components/knob";
import { LessonComplete } from "../_components/lesson-complete";
import { Pendulum } from "../_components/metronome";
import { PickReveal } from "../_components/pick-reveal";
import { LessonReady } from "./lesson-ready";
import { LessonUncounted } from "./lesson-uncounted";
import { rigFor } from "./rig-for";
import { QuickNote } from "../_components/quick-note";
import { Sheet } from "../_components/sheet";
import { CURRENT } from "../_data/journey";
import { LESSON as DEFAULT_LESSON, SECTION_LABEL, exerciseFor, type Lesson, type Section } from "../_data/lesson";
import { audibleNow, audioNow, click, pluck, stringFreq, uiTick } from "../_lib/audio";
import { BeatClock } from "../_lib/clock";
import { useBase } from "../_lib/base";
import { usePrefersReducedMotion } from "../_lib/hooks";
import { NO_CREDIT, ranLongEnough, sessionCredit, type SessionCredit } from "@/lib/session";
import { cn } from "@/lib/utils";

/**
 * Performance: no backdrop blur on this screen. Blurring over the moving playhead
 * and pendulum halved the frame rate in testing, and frames are what the beat
 * visuals are judged on.
 *
 * Hands-free lesson player (founder round 3): a learner holding a guitar can't
 * keep tapping Next. Each playing step runs for its planned passes on the click,
 * then the next step counts itself in (Ready, 3, 2, 1 on the beat) and starts.
 * Pause any time: tap anywhere on the stage, or Space / Enter. Hands-free can be
 * turned off, which makes each step loop until you press Next.
 *
 * The practice log is gone: an optional one-line Quick note lives in the footer
 * and on the lesson end.
 *
 * v7 (founder): the lesson opens on a ready screen with a short "watch it first"
 * demo; nothing runs until "I've got my guitar, start". From that tap on it is
 * hands-free, including the warm-up (a timed tune-up with "Tuned, start now").
 * Long steps play in rounds of about 2 minutes with a short breather between them,
 * shown as round dots; the top bar stays the only overall progress indicator.
 */

type Ev = { time: number; spb: number; kind: "count"; n: number } | { time: number; spb: number; kind: "beat"; pos: number; done: number } | { time: number; spb: number; kind: "end" };

const defaultNext = CURRENT.chapter.lessons[CURRENT.index + 1];

/** What the real app passes in; the design preview uses the sample lesson and journey. */
export interface LessonPlayerProps {
  lesson?: Lesson;
  /** e.g. "Lesson 2" */
  lessonLabel?: string;
  /** One line on what comes next, shown at the lesson end. Null = nothing built after this. */
  nextLabel?: string | null;
  nextPick?: { tier: 1 | 2 | 3 | 4 | 5; name: string; how: string } | null;
  /** Song run for song mode (from the song file's arrangement). */
  run?: RunSection[];
  closeHref?: string;
  rigHref?: string;
  nextHref?: string;
  /** Lets someone who didn't play this one open the next lesson anyway. */
  skipHref?: string;
  /** Show the pick reveal instead of the quiet end. */
  earned?: { tier: 1 | 2 | 3 | 4 | 5; name: string };
  firstLesson?: boolean;
  /** The learner's own guitar, for the tuner's headstock. */
  guitar?: GuitarType;
  /** Called once, when the learner finishes a lesson they really played. */
  onFinish?: (r: { minutes: number; xp: number }) => void;
}
const COUNT_LABEL = ["Ready", "3", "2", "1"];
const TIP_BARS = 4;
const BREATHER_S = 12;
/** One line per breather, in order. */
const BREATHER_TIPS = [
  "Shake out your fretting hand and let the arm hang.",
  "Loosen your thumb. It only rests behind the neck.",
  "Roll your shoulders and breathe out.",
  "Look away from the screen for a second, then back.",
  "Check your fingertips: sore is normal, sharp pain means stop.",
];
/** Song mode's world: the chapter song's genre (Western route = Arena for now). */
const SONG_WORLD: WorldId = "arena";
/** Listening windows (seconds): how far from the click a pick still counts, and "clean". */
const JUDGE_WINDOW = 0.18;
const CLEAN_WITHIN = 0.06;
type Expected = { time: number; beat: number; freq: number };
type ListenMode = "off" | "mic" | "demo";

/** How many times through the part this step asks for. */
function passesFor(section: Section, fast: boolean, lesson: Lesson) {
  const ex = exerciseFor(section, lesson);
  if (!ex) return 0;
  if (section.type === "check") return fast ? 2 : 4; // "Low E Stomp, 4 times"
  if (fast) return 2;
  const bpm = section.tempoBpm ?? 60;
  const passSeconds = ex.bars * 4 * (60 / bpm);
  return Math.max(2, Math.round((section.minutes * 60) / passSeconds));
}

/**
 * Rounds for a step (v7): the content can set `rounds`; otherwise any playing step of
 * 6 minutes or more splits into rounds of about 2 minutes, at most 4. The check never does.
 */
function roundsFor(section: Section, lesson: Lesson) {
  if (!exerciseFor(section, lesson) || section.type === "check") return 1;
  if (section.rounds) return section.rounds;
  if (section.minutes < 6) return 1;
  return Math.max(2, Math.min(4, Math.round(section.minutes / 2)));
}

function clockText(seconds: number) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function initialStep(param: string | null, count: number) {
  const n = Number(param);
  return Number.isInteger(n) && n >= 1 && n <= count ? n - 1 : 0;
}

/**
 * Next keeps a visited lesson alive in the background. Once a lesson has ended, leaving it
 * starts the next visit fresh; a lesson left half way still picks up where it was.
 */
export function LessonPlayer(props: LessonPlayerProps = {}) {
  const [visit, setVisit] = useState(0);
  const onLeaveEnded = useCallback(() => setVisit((v) => v + 1), []);
  return <LessonSession key={visit} {...props} onLeaveEnded={onLeaveEnded} />;
}

function LessonSession({
  onLeaveEnded,
  lesson: LESSON = DEFAULT_LESSON,
  lessonLabel = `Lesson ${CURRENT.index + 1}`,
  nextLabel = defaultNext ? `Lesson ${CURRENT.index + 2}, ${defaultNext.title}` : `Song day, ${CURRENT.chapter.song.title}`,
  nextPick = { tier: 1, name: "First song", how: `play ${CURRENT.chapter.song.title} at Slow tempo` },
  run = SAMPLE_RUN,
  closeHref = "/design/today",
  rigHref = "/design/rig",
  nextHref,
  skipHref,
  earned: earnedPick,
  firstLesson: firstLessonProp,
  onFinish,
  guitar = SAMPLE_GUITAR,
}: LessonPlayerProps & { onLeaveEnded: () => void }) {
  const search = useSearchParams();
  // In the real app nothing is simulated: the demo links below only work in the /design preview.
  const inApp = useBase() === "";
  const params = inApp ? new URLSearchParams() : search;
  const fast = params.get("fast") === "1";
  // The log section is retired in the design UI; its prompt became the Quick note.
  const [sections] = useState(() => LESSON.sections.filter((s) => s.type !== "log"));
  /** The part shown in the ready-screen demo: today's new skill, else the first exercise. */
  const demoSection = sections.find((s) => s.type === "new-skill" && s.exercise) ?? sections.find((s) => s.exercise);
  const [step, setStep] = useState(() => initialStep(params.get("step"), sections.length));
  const [status, setStatus] = useState<"idle" | "running" | "paused" | "breather" | "complete">("idle");
  const [handsFree, setHandsFree] = useState(true);
  const [speed, setSpeed] = useState(100);
  const [guide, setGuide] = useState(true);
  const [loop, setLoop] = useState({ a: 0, b: 8, on: false });
  const [activeBeat, setActiveBeat] = useState<number | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [done, setDone] = useState(0);
  const [tip, setTip] = useState(0);
  const [verdict, setVerdict] = useState<"pass" | "again" | null>(null);
  // Demo: ?end=1 opens the lesson end directly; ?earned=1 means this lesson earned a new pick.
  // "ask" = did you play along, "none" = nothing counted, "done" = the lesson end.
  const [ending, setEnding] = useState<"ask" | "none" | "done" | null>(() => (params.get("end") === "1" ? "done" : null));
  const finished = ending !== null;
  const closeEnd = useCallback(() => {
    setEnding(null);
    // The player behind was inert: hand focus back once it isn't.
    window.setTimeout(() => document.getElementById("step-title")?.focus(), 60);
  }, []);
  const preview: SessionCredit = { counted: true, minutes: LESSON.playingMinutes, xp: LESSON.playingMinutes * 10, pick: true };
  const [credit, setCredit] = useState<SessionCredit>(inApp ? NO_CREDIT : preview);
  // A counted lesson has ended even if its end screen was closed again before leaving.
  const ended = finished || (inApp && credit.counted);
  const endedRef = useRef(ended);
  useLayoutEffect(() => {
    endedRef.current = ended;
  }, [ended]);
  useLayoutEffect(
    () => () => {
      if (endedRef.current) onLeaveEnded();
    },
    [onLeaveEnded],
  );
  /** What really ran: seconds with the click on, seconds on the tuner, beats of the main part. */
  const ran = useRef({ played: 0, tune: 0, partBeats: 0 });
  /** The pick on offer when the lesson opened; finishing it must not take the reveal away. */
  const [pickOnOffer] = useState(earnedPick);
  const earned = (!!pickOnOffer && credit.pick) || params.get("earned") === "1";
  const [rigOpen, setRigOpen] = useState(false);
  const [keysOpen, setKeysOpen] = useState(false);
  const [arrivedAuto, setArrivedAuto] = useState(false);
  const reduced = usePrefersReducedMotion();
  const firstLesson = firstLessonProp ?? params.get("first") === "1";
  // v7: open on the ready screen, unless a demo link jumps to a step or the end.
  const [ready, setReady] = useState(() => !params.get("step") && params.get("end") !== "1" && params.get("ready") !== "0");
  const [round, setRound] = useState(0);
  const [breatherLeft, setBreatherLeft] = useState(0);
  // Timed warm-up state, tagged with the entry it belongs to (a fresh entry = a fresh countdown).
  const [warmEpoch, setWarmEpoch] = useState(0);
  const [warm, setWarm] = useState<{ key: string | null; left: number; running: boolean }>({ key: null, left: 0, running: false });
  // v8: listening marks, song mode with the band, round score.
  const [listen, setListen] = useState<ListenMode>(() => (params.get("listen") === "demo" ? "demo" : "off"));
  const [bandOff, setBandOff] = useState(() => params.get("song") === "0");
  const [bandLevel, setBandLvl] = useState(70);
  const [score, setScore] = useState({ clean: 0, total: 0 });
  const [lastScore, setLastScore] = useState<{ clean: number; total: number } | null>(null);
  const [sweep, setSweep] = useState(0);
  /** The step whose tuner has all six strings in tune. */
  const [tunedStep, setTunedStep] = useState<number | null>(null);
  const [runIdx, setRunIdx] = useState(0);
  const [micNote, setMicNote] = useState<string | null>(null);

  const section = sections[step];
  const exercise = exerciseFor(section, LESSON);
  const target = section.tempoBpm ?? 60;
  const bpm = Math.round((target * speed) / 100);
  const totalBeats = exercise ? exercise.bars * 4 : 8;
  const passes = passesFor(section, fast, LESSON);
  // Hands-free off loops one step until Next, so rounds only apply hands-free.
  const rounds = handsFree ? roundsFor(section, LESSON) : 1;
  const roundNow = Math.min(round, rounds - 1);
  const roundPasses = Math.ceil(passes / rounds);
  /** Beats in one run of the clock: the whole step, or one round of it. */
  const plannedBeats = roundPasses * totalBeats;
  const last = step === sections.length - 1;
  const isCheck = section.type === "check";
  /** Song mode: the apply step plays the part with the band, in the song's world. */
  const songMode = section.type === "apply" && !!exercise && !bandOff;

  const warmTotal = fast ? 10 : Math.round(section.minutes * 60);
  const warmKey = !ready && !exercise && handsFree ? `${warmEpoch}:${step}` : null;
  const warmFresh = warm.key !== warmKey;
  const warmLeft = warmKey === null ? null : warmFresh ? warmTotal : warm.left;
  const warmRunning = warmKey !== null && (warmFresh || warm.running);
  const toggleWarm = useCallback(() => {
    if (warmKey === null || warmLeft === null) return;
    setWarm({ key: warmKey, left: warmLeft, running: !warmRunning });
  }, [warmKey, warmLeft, warmRunning]);
  const tabRef = useRef<StageTabHandle>(null);
  const expected = useRef<Expected[]>([]);
  const onsets = useRef<number[]>([]);
  const pitches = useRef<{ time: number; freq: number }[]>([]);
  const scoreRef = useRef({ clean: 0, total: 0 });
  const rng = useRef(mulberry32(7));
  const bandLevelRef = useRef(bandLevel);
  useEffect(() => {
    bandLevelRef.current = bandLevel;
  }, [bandLevel]);
  const ringRef = useRef<SVGCircleElement>(null);
  const countRing = useRef<SVGCircleElement>(null);
  const clock = useRef<BeatClock | null>(null);
  const events = useRef<Ev[]>([]);
  const doneRef = useRef(0);
  const autoStart = useRef(false);
  const tipsLen = section.steps.length;
  const live = useRef({ bpm, guide, loop, exercise, totalBeats, plannedBeats, handsFree, tipsLen, listen, songMode, mainPart: section.type === "apply" });
  useEffect(() => {
    live.current = { bpm, guide, loop, exercise, totalBeats, plannedBeats, handsFree, tipsLen, listen, songMode, mainPart: section.type === "apply" };
  });

  // Mic listening: keep the last few seconds of pick attacks and pitch frames.
  useEffect(() => {
    if (listen !== "mic") return;
    return subscribe({
      onOnset(o) {
        onsets.current.push(o.time);
        if (onsets.current.length > 32) onsets.current.shift();
      },
      onPitch(f) {
        if (!f.freq) return;
        pitches.current.push({ time: f.time, freq: f.freq });
        if (pitches.current.length > 240) pitches.current.shift();
      },
    });
  }, [listen]);
  useEffect(() => () => stopListening(), []);
  useEffect(() => {
    setBandLevel(bandLevel / 100);
  }, [bandLevel]);

  const halt = useCallback(() => {
    clock.current?.stop();
    setActiveBeat(null);
    setCount(null);
    tabRef.current?.setPos(null);
  }, []);

  const start = useCallback(() => {
    if (!live.current.exercise) return;
    clock.current?.stop();
    events.current = [];
    expected.current = [];
    scoreRef.current = { clean: 0, total: 0 };
    setScore({ clean: 0, total: 0 });
    tabRef.current?.clearMarks();
    setRunIdx(0);
    setBandLevel(bandLevelRef.current / 100);
    let ended = false;
    clock.current = new BeatClock(
      () => live.current.bpm,
      (b) => {
        if (ended) return;
        const L = live.current;
        const ex = L.exercise!;
        // One bar of count-in on the beat: Ready, 3, 2, 1.
        if (b.index < 4) {
          click(b.time, b.index === 0, 0.55);
          events.current.push({ time: b.time, spb: b.secondsPerBeat, kind: "count", n: b.index });
        } else {
          const played = doneRef.current + (b.index - 4);
          if (L.handsFree && played >= L.plannedBeats) {
            // The planned passes are done: end exactly on this downbeat.
            ended = true;
            events.current.push({ time: b.time, spb: b.secondsPerBeat, kind: "end" });
            return;
          }
          const a = L.loop.on ? L.loop.a : 0;
          const len = L.loop.on ? L.loop.b - L.loop.a : L.totalBeats;
          const pos = a + ((b.index - 4) % Math.max(1, len));
          click(b.time, pos % 4 === 0, L.songMode ? 0.3 : 0.45);
          const here = ex.notes.filter((n) => n.beat === pos);
          // Guide notes would leak into the mic and be judged, so they rest while listening.
          if (L.guide && L.listen !== "mic") {
            here.forEach((n) => pluck(stringFreq(n.string, n.fret), { when: b.time, gain: 0.45, tone: 0.7 }));
          }
          if (L.songMode) {
            const barStart = pos - (pos % 4);
            const lead = ex.notes.find((n) => n.beat >= barStart && n.beat < barStart + 4) ?? ex.notes[0];
            const sec = runAt(run, Math.floor(played / L.totalBeats)).section;
            playBandBeat(b.time, b.secondsPerBeat, pos, stringFreq(lead.string, lead.fret) / 2, {
              drums: sec.layers.includes("drums"),
              bass: sec.layers.includes("bass"),
              extra: sec.layers.includes("extra"),
              kickOnly: sec.kickOnly,
            });
          }
          if (L.listen !== "off") {
            here.forEach((n) => expected.current.push({ time: b.time, beat: pos, freq: stringFreq(n.string, n.fret) }));
            if (expected.current.length > 32) expected.current.shift();
          }
          events.current.push({ time: b.time, spb: b.secondsPerBeat, kind: "beat", pos, done: played + 1 });
        }
        if (events.current.length > 48) events.current.shift();
      },
    );
    if (clock.current.start()) setStatus("running");
  }, [run]);

  const pause = useCallback(() => {
    halt();
    setStatus("paused");
  }, [halt]);

  /** Move on to the next round; `play` starts it (with its count-in), otherwise it waits paused. */
  const nextRound = useCallback(
    (play: boolean) => {
      setRound((r) => r + 1);
      doneRef.current = 0;
      setDone(0);
      if (play) start();
      else setStatus("paused");
    },
    [start],
  );

  const toggle = useCallback(() => {
    if (!exercise) {
      // Timed warm-up: Space / Enter pause and resume its countdown.
      toggleWarm();
      return;
    }
    if (status === "breather") {
      nextRound(false); // pause during a breather: the next round waits for you
      return;
    }
    if (clock.current?.running) pause();
    else {
      if (status === "complete") {
        doneRef.current = 0;
        setDone(0);
        setRound(0);
        setVerdict(null);
      }
      start();
    }
  }, [exercise, pause, start, status, nextRound, toggleWarm]);

  const goto = useCallback(
    (i: number, opts: { auto?: boolean } = {}) => {
      const next = Math.max(0, Math.min(sections.length - 1, i));
      if (next === step) return;
      halt();
      setStep(next);
      setStatus("idle");
      doneRef.current = 0;
      setDone(0);
      setTip(0);
      setVerdict(null);
      setRound(0);
      setWarmEpoch((e) => e + 1);
      setLoop({ a: 0, b: (exerciseFor(sections[next], LESSON)?.bars ?? 2) * 4, on: false });
      setTunedStep(null);
      autoStart.current = !!opts.auto && !!exerciseFor(sections[next], LESSON);
      setArrivedAuto(!!opts.auto);
    },
    [step, halt, sections, LESSON],
  );

  // Auto-advance: the next step starts itself once it has rendered.
  useEffect(() => {
    if (!autoStart.current) return;
    autoStart.current = false;
    start();
  }, [step, start]);

  // The tune-up (a step without an exercise) is timed when hands-free: at 0:00 the
  // first exercise counts itself in. "Tuned, start now" goes early; Space pauses.
  useEffect(() => {
    if (!warmRunning || warmLeft === null || warmKey === null) return;
    const ends = performance.now() + warmLeft * 1000;
    let lastTip = -1;
    let lastLeft = warmLeft;
    const id = window.setInterval(() => {
      const left = Math.max(0, (ends - performance.now()) / 1000);
      ran.current.tune += Math.min(1, lastLeft - left); // a sleeping tab doesn't count
      lastLeft = left;
      setWarm({ key: warmKey, left: Math.ceil(left), running: true });
      // Tips turn over through the warm-up so nobody has to tap for the next one.
      const t = Math.min(tipsLen - 1, Math.floor((1 - left / warmTotal) * tipsLen));
      if (t !== lastTip) setTip((lastTip = t));
      if (left <= 0) {
        window.clearInterval(id);
        goto(step + 1, { auto: true });
      }
    }, 250);
    return () => window.clearInterval(id);
    // warmLeft is read once when the countdown (re)starts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [warmRunning, warmKey, goto, step, tipsLen, warmTotal]);

  /**
   * Listening marks. Mic: the pick attack nearest each click (heard time, so output
   * latency is added back) within 180 ms; within 60 ms is clean, else early or late;
   * a pitch more than 70 cents off the written note is "fret?"; no attack is a miss.
   * Demo: a seeded mix of results so the marks can be seen without a guitar.
   */
  const judge = useCallback((now: number) => {
    const mode = live.current.listen;
    if (mode === "off") return;
    const outLat = Math.max(0, audioNow() - now);
    const queue = expected.current;
    while (queue.length && now >= queue[0].time + (mode === "mic" ? JUDGE_WINDOW + 0.05 : 0.04)) {
      const e = queue.shift()!;
      let v: NoteVerdict;
      if (mode === "demo") {
        const r = rng.current();
        v = r < 0.78 ? "clean" : r < 0.86 ? "late" : r < 0.92 ? "early" : r < 0.96 ? "pitch" : "miss";
      } else {
        const heard = e.time + outLat;
        let best: number | null = null;
        for (const t of onsets.current) if (Math.abs(t - heard) <= JUDGE_WINDOW && (best === null || Math.abs(t - heard) < Math.abs(best - heard))) best = t;
        if (best === null) v = "miss";
        else {
          const fs = pitches.current.filter((p) => p.time > best! + 0.03 && p.time < best! + 0.2).map((p) => p.freq).sort((a, b) => a - b);
          const f = fs.length ? fs[Math.floor(fs.length / 2)] : null;
          const off = best - heard;
          v = f !== null && Math.abs(centsOff(f, e.freq)) > 70 ? "pitch" : off < -CLEAN_WITHIN ? "early" : off > CLEAN_WITHIN ? "late" : "clean";
        }
      }
      tabRef.current?.mark(e.beat, v);
      scoreRef.current = { clean: scoreRef.current.clean + (v === "clean" ? 1 : 0), total: scoreRef.current.total + 1 };
      setScore(scoreRef.current);
    }
  }, []);

  const stepComplete = useCallback(() => {
    halt();
    // Round-end energy: one light sweep, and the round's score if we were listening.
    setSweep((k) => k + 1);
    setLastScore(scoreRef.current.total > 0 ? scoreRef.current : null);
    if (roundNow < rounds - 1) {
      // Between rounds: a short breather, then the next round counts itself in.
      setBreatherLeft(fast ? 5 : BREATHER_S);
      setStatus("breather");
      return;
    }
    setStatus("complete");
    if (isCheck) return; // the check waits for the self-check answer
    if (!last) goto(step + 1, { auto: true });
  }, [halt, roundNow, rounds, fast, isCheck, last, goto, step]);

  // Breather countdown on the wall clock; at zero the next round starts by itself.
  useEffect(() => {
    if (status !== "breather") return;
    const ends = performance.now() + breatherLeft * 1000;
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((ends - performance.now()) / 1000));
      setBreatherLeft(left);
      if (left === 0) {
        window.clearInterval(id);
        nextRound(true);
      }
    }, 200);
    return () => window.clearInterval(id);
    // breatherLeft is read once when the breather starts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, nextRound]);

  // Visual sync: read the audio clock each frame and find the sounding event.
  useEffect(() => {
    if (status !== "running") return;
    let raf = 0;
    let lastBeat: number | null = -1;
    let lastCount: number | null = -1;
    let lastDone = -1;
    let lastRun = -1;
    const C = 2 * Math.PI * 46;
    const loopFn = () => {
      const now = audibleNow();
      let ev: Ev | null = null;
      for (let i = events.current.length - 1; i >= 0; i--) {
        if (events.current[i].time <= now) {
          ev = events.current[i];
          break;
        }
      }
      judge(now);
      if (ev?.kind === "end") {
        stepComplete();
        return;
      }
      if (ev?.kind === "count") {
        if (lastCount !== ev.n) setCount((lastCount = ev.n));
        tabRef.current?.setPos(null);
        const frac = Math.min(1, (now - ev.time) / ev.spb);
        countRing.current?.setAttribute("stroke-dashoffset", String(((ev.n + frac) / 4) * 2 * Math.PI * 54));
      } else if (ev?.kind === "beat") {
        if (lastCount !== null) setCount((lastCount = null));
        const frac = Math.min(1, (now - ev.time) / ev.spb);
        tabRef.current?.setPos(ev.pos + frac);
        if (lastBeat !== ev.pos) setActiveBeat((lastBeat = ev.pos));
        if (lastDone !== ev.done) {
          // A slow phone can draw less than one frame a beat, so count the beats in between too.
          // A bar is the most: after a longer gap the screen was asleep.
          const beats = lastDone < 0 ? 1 : Math.min(4, Math.max(1, ev.done - lastDone));
          lastDone = ev.done;
          ran.current.played += beats * ev.spb;
          if (live.current.mainPart && !live.current.loop.on) ran.current.partBeats += beats;
          if (live.current.songMode) {
            const r = runAt(run, Math.floor((ev.done - 1) / live.current.totalBeats)).index;
            if (r !== lastRun) {
              // Landing after a stop is the big moment: one light sweep.
              if (lastRun >= 0 && run[lastRun].stop) setSweep((k) => k + 1);
              setRunIdx((lastRun = r));
            }
          }
          doneRef.current = ev.done;
          setDone(ev.done);
          // Tips turn over by themselves every few bars while you play.
          if (ev.done % (TIP_BARS * 4) === 0) setTip((t) => (t + 1) % live.current.tipsLen);
        }
        const p = Math.min(1, (ev.done - 1 + frac) / Math.max(1, live.current.plannedBeats));
        ringRef.current?.setAttribute("stroke-dashoffset", String(C * (1 - p)));
      }
      raf = requestAnimationFrame(loopFn);
    };
    raf = requestAnimationFrame(loopFn);
    return () => cancelAnimationFrame(raf);
  }, [status, reduced, stepComplete, judge, run]);

  useEffect(() => () => clock.current?.stop(), []);

  /** Listen: try the mic; if it's blocked or missing, show the marks in demo mode. */
  const toggleListen = useCallback(async () => {
    uiTick();
    if (live.current.listen !== "off") {
      if (live.current.listen === "mic") stopListening();
      setListen("off");
      tabRef.current?.clearMarks();
      return;
    }
    // No silent fallback to fake marks: if the mic is blocked, say so and keep the self-check.
    const ok = await startListening();
    setListen(ok ? "mic" : "off");
    setMicNote(ok ? null : "Mic blocked or missing. The self-check still works; allow the mic in the browser to get note marks.");
  }, []);

  /** Inline tuner: all six in tune → the next part counts itself in (hands-free). */
  const onAllTuned = useCallback(() => setTunedStep(step), [step]);
  const allTuned = tunedStep === step;
  useEffect(() => {
    if (!allTuned || !handsFree || last || finished) return;
    const id = window.setTimeout(() => goto(step + 1, { auto: true }), 1600);
    return () => window.clearTimeout(id);
  }, [allTuned, handsFree, last, finished, goto, step]);

  const nudgeSpeed = useCallback((d: number) => setSpeed((s) => Math.max(50, Math.min(100, s + d))), []);

  // Laptop-on-a-stand shortcuts. Space or Enter play and pause from anywhere.
  useEffect(() => {
    if (ready) return; // the ready screen has its own buttons only
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable='true']")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (t.closest("dialog, [role='dialog']")) return;
      if (e.key === " " || (e.key === "Enter" && !t.closest("button, a"))) {
        e.preventDefault();
        if (!e.repeat) toggle();
      } else if (e.key === "ArrowRight" && !t.closest("[role='slider'],[role='tab'],[role='radio'],input")) {
        e.preventDefault();
        goto(step + 1);
      } else if (e.key === "ArrowLeft" && !t.closest("[role='slider'],[role='tab'],[role='radio'],input")) {
        e.preventDefault();
        goto(step - 1);
      } else if (e.key === "[") {
        nudgeSpeed(-5);
      } else if (e.key === "]") {
        nudgeSpeed(5);
      }
    };
    // Stop Space from also "clicking" a focused button on keyup.
    const onKeyUp = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("dialog, [role='dialog']")) return;
      if (e.key === " " && !t.closest("input, textarea, select")) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [ready, toggle, goto, step, nudgeSpeed]);

  useEffect(() => {
    if (!keysOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setKeysOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [keysOpen]);

  /** Tap anywhere on the stage to play or pause (not on its own controls). */
  const onStageClick = (e: MouseEvent<HTMLElement>) => {
    const t = e.target as HTMLElement;
    if (t.closest("button, a, input, select, label, [data-no-toggle]")) return;
    toggle();
  };

  const answer = (v: boolean) => {
    uiTick();
    setVerdict(v ? "pass" : "again");
    if (!v) setSpeed(50);
  };

  const settle = (saidPlayed: boolean) => {
    const main = sections.find((s) => s.type === "apply" && s.exercise)?.exercise;
    const c = sessionCredit({
      playedSeconds: ran.current.played,
      tuneSeconds: ran.current.tune,
      partPasses: main ? Math.floor(ran.current.partBeats / (main.bars * 4)) : 0,
      saidPlayed,
      plannedMinutes: LESSON.playingMinutes,
    });
    setCredit(c);
    setEnding(c.counted ? "done" : "none");
    if (c.counted) onFinish?.({ minutes: c.minutes, xp: c.xp });
  };

  const finish = () => {
    if (clock.current?.running) pause();
    else if (status === "breather") setStatus("paused");
    if (warmRunning) toggleWarm();
    // The preview always shows the end; a lesson already counted isn't counted twice.
    if (!inApp || credit.counted) setEnding("done");
    else if (verdict === "pass") settle(true);
    else if (ranLongEnough({ playedSeconds: ran.current.played })) setEnding("ask");
    else settle(false);
  };

  const rig = rigFor(section, LESSON);
  const stepFrac = exercise
    ? (roundNow + (status === "breather" ? 1 : Math.min(1, done / Math.max(1, plannedBeats)))) / rounds
    : warmLeft !== null
      ? 1 - warmLeft / warmTotal
      : 0;
  const progress = ready ? 0 : Math.min(1, (step + stepFrac) / sections.length);
  const rigSummary = `Gain ${rig.gainValue}${rig.position === "any" ? "" : `, ${rig.position}`}`;
  const ease = [0.22, 1, 0.36, 1] as const;
  const playing = status === "running";
  /** Time left in this run (one round when the step has rounds). */
  const remaining = Math.max(0, plannedBeats - done) * (60 / bpm);
  const roundSeconds = plannedBeats * (60 / bpm);
  const passNow = Math.min(passes, Math.floor(done / totalBeats) + 1);
  // Hands-free: the check asks once its passes are done. Off: it's always there to answer.
  const awaitingCheck = isCheck && (status === "complete" || (!handsFree && status !== "running") || verdict !== null);
  const nextSection = sections[step + 1];

  return (
    <>
      <div inert={finished || undefined} className="flex min-h-dvh flex-col [--tab-bg:#121015] lg:h-dvh lg:min-h-0 lg:overflow-hidden">
        {/* Top bar with the one thin progress bar */}
        <header className="relative z-30 shrink-0 border-b border-white/[0.06] bg-[rgba(9,8,11,0.94)]">
          <div
            role="progressbar"
            aria-label="Lesson progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            className="absolute inset-x-0 top-0 h-[3px] bg-white/[0.07]"
          >
            <motion.div className="h-full origin-left bg-(--g-accent)" initial={false} animate={{ scaleX: progress }} transition={{ duration: reduced ? 0 : 0.45, ease }} />
          </div>
          <div className="mx-auto flex h-14 max-w-[1240px] items-center gap-2 px-2 sm:px-4 lg:px-8">
            <Link href={closeHref} aria-label="Close lesson, back to Today" title="Close lesson" className="btn btn-icon shrink-0 text-(--c-text)">
              <XIcon aria-hidden className="size-6" />
            </Link>
            <p className="min-w-0 flex-1 truncate text-[15px] font-semibold">{LESSON.title}</p>
            <div className="relative hidden lg:block">
              <button
                type="button"
                onClick={() => setKeysOpen((v) => !v)}
                aria-expanded={keysOpen}
                aria-controls="keys-pop"
                aria-label="Keyboard shortcuts"
                className="btn btn-icon text-(--c-muted) hover:text-(--c-text)"
              >
                <KeyboardIcon aria-hidden className="size-5" />
              </button>
              {keysOpen && (
                <div id="keys-pop" className="absolute top-full right-0 z-40 mt-2 w-[270px] rounded-2xl border border-(--c-rule-strong) bg-(--c-tolex-2) p-4 shadow-2xl">
                  <dl className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2.5 text-[14px] text-(--c-muted)">
                    <dt className="flex gap-1">
                      <span className="kbd">Space</span>
                      <span className="kbd">Enter</span>
                    </dt>
                    <dd>Play or pause</dd>
                    <dt className="flex gap-1">
                      <span className="kbd">←</span>
                      <span className="kbd">→</span>
                    </dt>
                    <dd>Previous or next step</dd>
                    <dt className="flex gap-1">
                      <span className="kbd">[</span>
                      <span className="kbd">]</span>
                    </dt>
                    <dd>Speed down or up 5%</dd>
                  </dl>
                </div>
              )}
            </div>
            <button type="button" onClick={() => setRigOpen(true)} aria-haspopup="dialog" className="btn btn-quiet shrink-0 px-3 text-[14px]">
              <SlidersHorizontalIcon aria-hidden className="size-4" />
              <span className="sr-only sm:not-sr-only">Rig:&nbsp;</span>
              <span className="t-mono text-[13px]">{rigSummary}</span>
            </button>
          </div>
        </header>

        {ready && demoSection ? (
          <LessonReady
            exercise={exerciseFor(demoSection, LESSON)!}
            bpm={demoSection.tempoBpm ?? 60}
            lessonLabel={lessonLabel}
            minutes={LESSON.durationMinutes}
            outline={sections.map((s) => {
              const r = roundsFor(s, LESSON);
              return { label: SECTION_LABEL[s.type], minutes: s.minutes, note: s.type === "warmup" ? "tune up" : r > 1 ? `${r} rounds with breathers` : undefined };
            })}
            reduced={reduced}
            onStart={() => {
              setReady(false);
              // Focus the first step's heading once it renders.
              window.setTimeout(() => document.getElementById("step-title")?.focus(), 60);
            }}
          />
        ) : (
        <>
        <div className="mx-auto flex min-h-0 w-full max-w-[1240px] flex-1 flex-col gap-2.5 px-4 pt-3 pb-2.5 sm:gap-3 sm:px-6 lg:gap-4 lg:px-10 lg:pt-6">
          <div className="flex shrink-0 items-end justify-between gap-3">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={reduced ? { opacity: 0 } : { opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, x: -18 }}
                transition={{ duration: 0.22, ease }}
                className="min-w-0"
              >
                <p className="text-[14px] text-(--c-muted)">
                  Step {step + 1} of {sections.length} · {SECTION_LABEL[section.type]}
                </p>
                <h1 id="step-title" tabIndex={-1} className="t-display mt-0.5 text-[24px] outline-none sm:text-[40px] lg:text-[44px]">
                  {section.title}
                </h1>
              </motion.div>
            </AnimatePresence>
            <button
              type="button"
              role="switch"
              aria-checked={handsFree}
              aria-label="Hands-free: each part moves on by itself"
              onClick={() => {
                uiTick();
                setHandsFree((v) => !v);
                setWarmEpoch((e) => e + 1);
              }}
              className="flex min-h-11 shrink-0 items-center gap-2 rounded-full pr-1 pl-3 text-[14px] font-semibold"
            >
              <span className="hidden sm:inline">Hands-free</span>
              <span className="sm:hidden">Auto</span>
              <span aria-hidden className={cn("relative h-7 w-12 rounded-full border transition-colors", handsFree ? "border-(--g-accent) bg-(--g-accent)" : "border-(--c-rule-strong) bg-(--c-tolex-2)")}>
                <span className={cn("absolute top-[3px] left-[3px] size-5 rounded-full transition-transform", handsFree ? "translate-x-[21px] bg-[#140a00]" : "bg-(--c-muted)")} />
              </span>
            </button>
          </div>

          {/* The stage (v8): one surface, no card inside a card. Tap anywhere on it to play or pause, a
              pointer convenience for hands on a guitar; keyboard and screen readers use the Play button,
              Space or Enter (waived in the chart). Song mode puts the song's world behind it. */}
          {exercise ? (
            <section
              aria-labelledby="part-title"
              onClick={onStageClick}
              data-song={songMode || undefined}
              className={cn("relative isolate flex min-h-0 flex-1 cursor-pointer flex-col justify-center gap-2 overflow-hidden rounded-[28px] border border-white/[0.06] px-3 pt-3 pb-3 sm:px-6 sm:pt-5", awaitingCheck && "max-sm:flex-none")}
              style={{ ["--stage-bg" as string]: songMode ? "rgba(10,9,12,0.88)" : "#0c0b0e", ["--stage-2" as string]: songMode ? WORLDS[SONG_WORLD].palette.accent3 : "#7ce8ff" }}
            >
              <div aria-hidden className="absolute inset-0 -z-10 bg-[#0c0b0e]">
                {songMode && (
                  <>
                    <WorldCanvas world={SONG_WORLD} className={cn("absolute inset-0 size-full transition-opacity duration-300", run[runIdx].stop && status === "running" ? "opacity-10" : "opacity-70")} />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(9,8,11,0.35),rgba(9,8,11,0.82)_38%,rgba(9,8,11,0.82)_70%,rgba(9,8,11,0.5))]" />
                  </>
                )}
                <div className="stage-light" />
                {sweep > 0 && <div key={sweep} className="stage-sweep" />}
              </div>

              <div className="flex items-center justify-between gap-3">
                <p id="part-title" className="min-w-0 truncate text-[14px] text-(--c-muted)">
                  {songMode && <span className="mr-2 rounded-full bg-(--g-accent) px-2 py-0.5 text-[12px] font-bold text-[#140a00]">Song mode</span>}
                  <span className="font-semibold text-(--c-text)">{exercise.name}</span>
                  <span className="hidden sm:inline">
                    {" · "}
                    {handsFree ? (rounds > 1 ? `${rounds} rounds of ${clockText(roundSeconds)}` : `${passes} times${isCheck ? " through" : ""}`) : "loops until you press Next"}
                  </span>
                </p>
                <div className="flex shrink-0 items-center gap-3">
                  {listen !== "off" && score.total > 0 && (
                    <span className="t-mono text-[15px]" aria-label={`${score.clean} of ${score.total} notes clean this round`}>
                      <span className="font-bold text-(--c-good)">{score.clean}</span>
                      <span className="text-(--c-muted)">/{score.total}</span>
                    </span>
                  )}
                  {rounds > 1 && <RoundDots rounds={rounds} current={roundNow} breather={status === "breather"} />}
                </div>
              </div>

              {songMode && <SongRun run={run} index={runIdx} started={status !== "idle"} />}

              <div className={cn("relative my-auto w-full py-1", awaitingCheck && "max-sm:hidden")}>
                <StageTab exercise={exercise} activeBeat={activeBeat} reduced={reduced} loop={loop} handleRef={tabRef} fretStrip={!songMode} />

                {/* Count-in: Ready, 3, 2, 1 on the beat, with a ring running out over the bar */}
                <AnimatePresence>
                  {count !== null && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.12 }}
                      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-2xl bg-[rgba(9,8,11,0.8)]"
                      aria-hidden
                    >
                      <p className="text-[14px] text-(--c-muted)">
                        {arrivedAuto && done === 0 ? "Up next" : "Count-in"} · <span className="text-(--c-text)">{section.title}</span>
                      </p>
                      {lastScore && arrivedAuto && done === 0 && (
                        <p className="t-mono text-[13px] text-(--c-muted)">
                          last part: <span className="text-(--c-good)">{lastScore.clean}</span>/{lastScore.total} clean
                        </p>
                      )}
                      <span className="relative flex size-[132px] items-center justify-center">
                        <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
                          <circle cx="60" cy="60" r="54" fill="none" stroke="#2a272f" strokeWidth="6" />
                          <circle ref={countRing} cx="60" cy="60" r="54" fill="none" stroke="var(--g-accent)" strokeWidth="6" strokeLinecap="round" strokeDasharray={2 * Math.PI * 54} strokeDashoffset="0" />
                        </svg>
                        <motion.span
                          key={count}
                          initial={{ scale: reduced ? 1 : 1.25, opacity: 0.4 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.14 }}
                          className={cn("t-display text-(--g-accent)", count === 0 ? "text-[32px]" : "text-[72px]")}
                        >
                          {COUNT_LABEL[count]}
                        </motion.span>
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Breather between rounds: a short countdown and one line, then the next round counts in */}
                {status === "breather" && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-2xl bg-[rgba(9,8,11,0.94)] px-4 text-center" role="status">
                    <p className="text-[14px] text-(--c-muted)">
                      Round {roundNow + 1} of {rounds} done · breather
                    </p>
                    {lastScore && (
                      <p className="flex items-baseline gap-2" aria-label={`${lastScore.clean} of ${lastScore.total} notes clean`}>
                        <span className="t-display text-[44px] leading-none text-(--c-good) sm:text-[56px]">{lastScore.clean}</span>
                        <span className="t-mono text-[16px] text-(--c-muted)">/ {lastScore.total} clean</span>
                      </p>
                    )}
                    <span className={cn("relative flex items-center justify-center", lastScore ? "size-[56px]" : "size-[104px] sm:size-[120px]")} aria-hidden>
                      <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
                        <circle cx="60" cy="60" r="54" fill="none" stroke="#2a272f" strokeWidth="6" />
                        <circle
                          cx="60"
                          cy="60"
                          r="54"
                          fill="none"
                          stroke="var(--g-accent)"
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={2 * Math.PI * 54}
                          strokeDashoffset={2 * Math.PI * 54 * (1 - breatherLeft / (fast ? 5 : BREATHER_S))}
                          className={reduced ? undefined : "transition-[stroke-dashoffset] duration-200 ease-linear"}
                        />
                      </svg>
                      {!lastScore && <span className="t-mono text-[40px] font-semibold">{breatherLeft}</span>}
                    </span>
                    <p className="max-w-[34ch] text-[17px] leading-snug font-semibold sm:text-[20px]">{BREATHER_TIPS[roundNow % BREATHER_TIPS.length]}</p>
                    <p className="sr-only">Round {roundNow + 2} starts in {breatherLeft} seconds.</p>
                    <button type="button" onClick={() => nextRound(true)} className="btn btn-quiet mt-1 px-5 text-[15px]">
                      <PlayIcon aria-hidden className="size-4 fill-current" />
                      Start round {roundNow + 2} now
                    </button>
                  </div>
                )}

                {/* Idle / paused: the whole stage is the button */}
                {(status === "idle" || status === "paused") && count === null && (
                  <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-2xl bg-[rgba(9,8,11,0.5)]">
                    <span className="flex items-center gap-3 rounded-full border border-(--c-rule-strong) bg-(--c-tolex-2)/90 px-5 py-3 text-[17px] font-semibold shadow-xl">
                      <PlayIcon className="size-5 fill-current text-(--g-accent)" />
                      {status === "paused" ? (rounds > 1 && done === 0 && roundNow > 0 ? `Paused. Tap to start round ${roundNow + 1}` : "Paused. Tap anywhere to carry on") : "Tap anywhere to start"}
                    </span>
                  </div>
                )}
                <p className="sr-only" aria-live="assertive">
                  {count !== null ? COUNT_LABEL[count] : ""}
                </p>
              </div>

              {micNote && (
                <p role="status" data-no-toggle className="mx-auto max-w-[1040px] text-center text-[14px] text-(--c-muted)">
                  {micNote}
                </p>
              )}
              {/* Transport: one floating bar */}
              <div data-no-toggle className="mx-auto flex w-full max-w-[1040px] flex-wrap items-center gap-x-3 gap-y-2 rounded-[22px] border border-white/[0.07] bg-[rgba(19,17,22,0.86)] p-2 pr-3 sm:gap-x-4">
                <button
                  type="button"
                  onClick={toggle}
                  aria-pressed={playing || status === "breather"}
                  aria-keyshortcuts="Space Enter"
                  className="relative flex size-16 shrink-0 items-center justify-center rounded-full"
                  aria-label={playing || status === "breather" ? "Pause" : status === "complete" ? "Play it again" : "Play with click"}
                >
                  <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
                    <circle cx="50" cy="50" r="46" fill="none" stroke="#2a272f" strokeWidth="5" />
                    {handsFree && (
                      <circle
                        ref={ringRef}
                        cx="50"
                        cy="50"
                        r="46"
                        fill="none"
                        stroke="var(--g-accent)"
                        strokeWidth="5"
                        strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * 46}
                        strokeDashoffset={2 * Math.PI * 46 * (1 - Math.min(1, done / Math.max(1, plannedBeats)))}
                      />
                    )}
                  </svg>
                  <span className="flex size-12 items-center justify-center rounded-full bg-(--g-accent) text-[#140a00] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]">
                    {playing || status === "breather" ? <PauseIcon aria-hidden className="size-6 fill-current" /> : status === "complete" ? <RotateCcwIcon aria-hidden className="size-5" /> : <PlayIcon aria-hidden className="ml-0.5 size-6 fill-current" />}
                  </span>
                </button>
                <div className="flex items-center gap-2.5">
                  <Pendulum clock={clock} running={playing} bpm={bpm} className="h-[46px] w-auto shrink-0 sm:h-[52px]" />
                  <div className="flex w-[5.5rem] flex-col">
                    <span className="t-mono text-[24px] leading-none font-semibold">{bpm}</span>
                    <span className="text-[12px] text-(--c-muted)">BPM of {target}</span>
                    {handsFree && (
                      <span className="t-mono mt-0.5 text-[12px] text-(--c-muted)" aria-live="off">
                        {isCheck ? `pass ${passNow}/${passes}` : rounds > 1 ? status === "breather" ? `next: R${roundNow + 2}` : `R${roundNow + 1} · ${clockText(remaining)}` : `${clockText(remaining)} left`}
                      </span>
                    )}
                  </div>
                </div>
                <div className="order-last flex min-w-[130px] basis-full items-center gap-1 sm:order-none sm:basis-auto sm:flex-1">
                  <span className="hidden sm:contents">
                    <button type="button" onClick={() => nudgeSpeed(-5)} aria-label="Slower, 5 percent" aria-keyshortcuts="[" className="btn btn-icon shrink-0 text-(--c-muted) hover:text-(--c-text)">
                      <MinusIcon aria-hidden className="size-4" />
                    </button>
                  </span>
                  <label className="flex min-w-0 flex-1 items-center gap-2">
                    <span className="sr-only">Speed trainer</span>
                    <input
                      type="range"
                      min={50}
                      max={100}
                      step={5}
                      value={speed}
                      onChange={(e) => setSpeed(Number(e.target.value))}
                      aria-valuetext={`${speed} percent, ${bpm} BPM`}
                      className="dz-range"
                      style={{ ["--fill" as string]: `${((speed - 50) / 50) * 100}%` }}
                    />
                    <span className="t-mono w-[3.2ch] text-right text-[14px]">{speed}%</span>
                  </label>
                  <span className="hidden sm:contents">
                    <button type="button" onClick={() => nudgeSpeed(5)} aria-label="Faster, 5 percent" aria-keyshortcuts="]" className="btn btn-icon shrink-0 text-(--c-muted) hover:text-(--c-text)">
                      <PlusIcon aria-hidden className="size-4" />
                    </button>
                  </span>
                </div>
                <div className="ml-auto flex items-center gap-1.5 sm:ml-0">
                  {/* Hidden from learners until it can tell a note from the app's own click. */}
                  {!inApp && <button
                    type="button"
                    aria-pressed={listen !== "off"}
                    aria-label={listen === "off" ? "Listen: mark each note as you play" : listen === "mic" ? "Listening with your mic. Turn off" : "Listening demo. Turn off"}
                    title={listen === "demo" ? "Listening (demo)" : "Listen"}
                    onClick={toggleListen}
                    className={cn("btn btn-quiet px-3 text-[13px] max-sm:w-11 max-sm:px-0", listen !== "off" && "border-(--c-good)/50 text-(--c-good)")}
                  >
                    <MicIcon aria-hidden className="size-4 sm:size-3.5" />
                    <span className="hidden sm:inline">{listen === "demo" ? "Listen · demo" : "Listen"}</span>
                  </button>}
                  {section.type === "apply" ? (
                    <span className="flex items-center gap-2">
                      <button type="button" aria-pressed={songMode} aria-label="Band" title="Band" onClick={() => (uiTick(), setBandOff((v) => !v))} className="btn btn-quiet px-3 text-[13px] max-sm:w-11 max-sm:px-0">
                        <UsersIcon aria-hidden className="size-4 sm:size-3.5" />
                        <span className="hidden sm:inline">Band</span>
                      </button>
                      {songMode && (
                        <label className="hidden w-[92px] items-center lg:flex">
                          <span className="sr-only">Band volume</span>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            step={5}
                            value={bandLevel}
                            onChange={(e) => setBandLvl(Number(e.target.value))}
                            aria-valuetext={`Band volume ${bandLevel} percent`}
                            className="dz-range"
                            style={{ ["--fill" as string]: `${bandLevel}%` }}
                          />
                        </label>
                      )}
                    </span>
                  ) : (
                    <button
                      type="button"
                      aria-pressed={guide && listen !== "mic"}
                      disabled={listen === "mic"}
                      aria-label="Guide notes"
                      title={listen === "mic" ? "Guide notes rest while the mic listens" : "Guide notes"}
                      onClick={() => setGuide((v) => !v)}
                      className="btn btn-quiet px-3 text-[13px] disabled:opacity-40 max-sm:w-11 max-sm:px-0"
                    >
                      <Music2Icon aria-hidden className="size-4 sm:size-3.5" />
                      <span className="hidden sm:inline">Guide notes</span>
                    </button>
                  )}
                  <button type="button" aria-pressed={loop.on} aria-label="Loop" title="Loop" onClick={() => setLoop((l) => ({ ...l, on: !l.on }))} className="btn btn-quiet px-3 text-[13px] max-sm:w-11 max-sm:px-0">
                    <RepeatIcon aria-hidden className="size-4 sm:size-3.5" />
                    <span className="hidden sm:inline">Loop</span>
                  </button>
                </div>
              </div>
              {loop.on && (
                <div className="mt-1 flex flex-wrap items-center gap-x-4 text-[14px]" role="group" aria-label="Loop range">
                  {(["a", "b"] as const).map((k) => (
                    <div key={k} className="flex items-center">
                      <span className="t-mono w-5 font-bold text-(--g-accent)">{k.toUpperCase()}</span>
                      <button
                        type="button"
                        className="btn btn-icon text-(--c-muted) hover:text-(--c-text)"
                        aria-label={`Move ${k.toUpperCase()} one beat earlier`}
                        onClick={() => setLoop((l) => (k === "a" ? { ...l, a: Math.max(0, l.a - 1) } : { ...l, b: Math.max(l.a + 1, l.b - 1) }))}
                      >
                        <MinusIcon aria-hidden className="size-4" />
                      </button>
                      <span className="t-mono w-[7ch] text-center" aria-live="polite">
                        beat {k === "a" ? loop.a + 1 : loop.b}
                      </span>
                      <button
                        type="button"
                        className="btn btn-icon text-(--c-muted) hover:text-(--c-text)"
                        aria-label={`Move ${k.toUpperCase()} one beat later`}
                        onClick={() => setLoop((l) => (k === "a" ? { ...l, a: Math.min(l.b - 1, l.a + 1) } : { ...l, b: Math.min(totalBeats, l.b + 1) }))}
                      >
                        <PlusIcon aria-hidden className="size-4" />
                      </button>
                    </div>
                  ))}
                  <span className="hidden text-(--c-muted) sm:inline">Set where the loop starts and ends.</span>
                </div>
              )}
            </section>
          ) : (
            <section aria-label="Tune up" className="relative isolate flex min-h-0 flex-1 flex-col items-center justify-center gap-4 overflow-hidden rounded-[28px] border border-white/[0.06] p-4 sm:p-6">
              <div aria-hidden className="absolute inset-0 -z-10 bg-[#0c0b0e]">
                <div className="stage-light" />
              </div>
              <HeadstockTuner key={step} guitar={guitar} variant="inline" reduced={reduced} onAllTuned={onAllTuned} />
              <div className="flex w-full max-w-[640px] flex-wrap items-center justify-center gap-2 border-t border-white/[0.06] pt-3">
                {warmLeft !== null && (
                  <p className="t-mono mr-auto text-[14px] text-(--c-muted)" aria-hidden>
                    {allTuned && handsFree && !last ? "starting…" : warmRunning ? `${clockText(warmLeft)} left` : "paused"}
                  </p>
                )}
                <p className="sr-only" aria-live="polite">
                  {warmLeft !== null && warmLeft % 30 === 0 ? `${clockText(warmLeft)} left in the warm-up` : ""}
                </p>
                {warmLeft !== null && (
                  <button type="button" onClick={toggleWarm} aria-pressed={!warmRunning} className="btn btn-quiet px-4">
                    {warmRunning ? <PauseIcon aria-hidden className="size-4 fill-current" /> : <PlayIcon aria-hidden className="size-4 fill-current" />}
                    {warmRunning ? "Pause" : "Resume"}
                  </button>
                )}
                <button type="button" onClick={last ? finish : () => goto(step + 1, { auto: handsFree })} className="btn btn-primary px-6">
                  {!last && <PlayIcon aria-hidden className="size-4 fill-current" />}
                  {last ? "Finish lesson" : /tune/i.test(section.title) ? "Tuned, start now" : "Next part"}
                </button>
              </div>
            </section>
          )}

          {/* One instruction at a time; on the check, one big Yes / Not yet */}
          {awaitingCheck ? (
            <section aria-labelledby="selfcheck-title" className="shrink-0 rounded-2xl border border-(--c-rule) bg-(--c-tolex)/70 p-3 sm:p-4">
              {verdict === null ? (
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-6">
                  <div className="flex-1">
                    <p id="selfcheck-title" className="t-head text-[20px] leading-snug sm:text-[24px]">
                      Did it land on the click, all {passes} times?
                    </p>
                    <p className="mt-1 text-[14px] text-(--c-muted)">Count it if most notes rang clean and you didn&apos;t stop.</p>
                  </div>
                  <div className="grid shrink-0 grid-cols-2 gap-2 lg:w-[380px]">
                    <button type="button" onClick={() => answer(true)} className="btn btn-primary min-h-16 text-[19px]">
                      <CircleCheckIcon aria-hidden className="size-5" />
                      Yes
                    </button>
                    <button type="button" onClick={() => answer(false)} className="btn btn-quiet min-h-16 text-[19px]">
                      Not yet
                    </button>
                  </div>
                </div>
              ) : (
                <div role="status" className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <p className="flex flex-1 items-start gap-2 text-[16px]">
                    {verdict === "pass" ? (
                      <CircleCheckIcon aria-hidden className="mt-0.5 size-6 shrink-0 text-(--c-good)" />
                    ) : (
                      <TriangleAlertIcon aria-hidden className="mt-0.5 size-6 shrink-0 text-(--c-bad)" />
                    )}
                    <span>
                      <span id="selfcheck-title" className="font-semibold">
                        {verdict === "pass" ? "Passed, self-checked. " : "Not yet, and that's normal. "}
                      </span>
                      {verdict === "pass" ? LESSON.check.onPass : "Speed is down to 50%. Play it again; landing on the click matters most."}
                    </span>
                  </p>
                  {verdict === "pass" ? (
                    <button type="button" onClick={finish} className="btn btn-primary min-h-14 shrink-0 px-8 text-[17px]">
                      Finish lesson
                    </button>
                  ) : (
                    <button type="button" onClick={toggle} className="btn btn-primary min-h-14 shrink-0 px-8 text-[17px]">
                      <RotateCcwIcon aria-hidden className="size-5" />
                      Play it again
                    </button>
                  )}
                </div>
              )}
            </section>
          ) : (
            <section aria-label="How to play this step" className="flex min-h-[64px] shrink-0 items-center gap-2 py-1 pr-1 pl-1 sm:gap-3 sm:pl-2">
              <span className="t-mono shrink-0 text-[14px] text-(--g-accent)">
                {tip + 1}/{tipsLen}
              </span>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={`${step}-${tip}`}
                  aria-live="polite"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="min-w-0 flex-1 text-[15px] leading-snug sm:text-[18px]"
                >
                  {section.steps[tip]}
                </motion.p>
              </AnimatePresence>
              <div className="flex shrink-0">
                <button type="button" onClick={() => setTip((v) => Math.max(0, v - 1))} disabled={tip === 0} aria-label="Previous tip" className="btn btn-icon text-(--c-muted) hover:text-(--c-text) disabled:opacity-30">
                  <ChevronLeftIcon aria-hidden className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setTip((v) => Math.min(tipsLen - 1, v + 1))}
                  disabled={tip === tipsLen - 1}
                  aria-label="Next tip"
                  className="btn btn-icon text-(--c-text) disabled:opacity-30"
                >
                  <ChevronRightIcon aria-hidden className="size-5" />
                </button>
              </div>
            </section>
          )}
        </div>

        <footer className="sticky bottom-0 z-20 shrink-0 border-t border-white/[0.06] bg-[rgba(9,8,11,0.95)]">
          <div className="mx-auto flex max-w-[1240px] items-start justify-between gap-3 px-4 py-2 sm:px-6 lg:px-10">
            <button type="button" onClick={() => goto(step - 1)} disabled={step === 0} aria-keyshortcuts="ArrowLeft" className="btn btn-quiet mt-0.5 shrink-0 disabled:opacity-40">
              <ChevronLeftIcon aria-hidden className="size-4" />
              Back
            </button>
            <QuickNote lessonId={LESSON.id} className="min-w-0 flex-1 [&>div]:w-full [&>div]:max-w-[520px]" />
            {last ? (
              <button type="button" onClick={finish} className={cn("btn mt-0.5 shrink-0 px-5", verdict === "pass" ? "btn-primary" : "btn-quiet")}>
                Finish
              </button>
            ) : (
              <button type="button" onClick={() => goto(step + 1)} aria-keyshortcuts="ArrowRight" className={cn("btn mt-0.5 shrink-0 px-5", handsFree ? "btn-quiet" : "btn-primary")}>
                <span className="sr-only sm:not-sr-only">{handsFree ? "Skip to" : "Next:"}&nbsp;</span>
                {SECTION_LABEL[nextSection.type]}
                <ChevronRightIcon aria-hidden className="size-4" />
              </button>
            )}
          </div>
        </footer>
        </>
        )}

        <Sheet
          open={rigOpen}
          onClose={() => setRigOpen(false)}
          labelledBy="rig-sheet-title"
          title={
            <h2 id="rig-sheet-title" className="t-head text-[22px]">
              Your rig for this step
            </h2>
          }
        >
          <div className="grid grid-cols-3 gap-2 py-3">
            <Knob label="Gain" value={rig.gainValue} readOnly valueText={`About ${rig.gainValue}`} size={72} />
            <Knob label="Guitar vol" value={10} readOnly valueText="Full, 10" size={72} />
            <div className="flex flex-col items-center gap-1">
              <PickupMini position={rig.position} />
              <span className="text-[12px] font-semibold">Pickup</span>
              <span className="t-mono text-[12px] text-(--c-muted)">{{ neck: "Neck", bridge: "Bridge", any: "Any" }[rig.position]}</span>
            </div>
          </div>
          <ul className="flex flex-col gap-3 border-t border-(--c-rule) pt-4 text-[15px] leading-snug">
            {rig.gain && (
              <li>
                <span className="font-semibold">Gain: {rig.gain.setting.toLowerCase()}.</span> <span className="text-(--c-muted)">{rig.gain.why}</span>
              </li>
            )}
            {rig.pickup && (
              <li>
                <span className="font-semibold">{rig.pickup.setting}.</span> <span className="text-(--c-muted)">{rig.pickup.why}</span>
              </li>
            )}
            {rig.vol && (
              <li>
                <span className="font-semibold">Guitar volume: {rig.vol.setting.toLowerCase()}.</span> <span className="text-(--c-muted)">{rig.vol.why}</span>
              </li>
            )}
          </ul>
          <div className="mt-5 border-t border-(--c-rule) pt-4">
            <h3 className="text-[15px] font-semibold">Normal on day {LESSON.day}</h3>
            <p className="mt-1 text-[15px] leading-relaxed text-(--c-muted)">{LESSON.whatsNormal.today}</p>
          </div>
          <Link href={rigHref} className="btn btn-quiet mt-5">
            Match it on your rig
          </Link>
        </Sheet>
      </div>

      {/* Only a real unlock gets the reveal; every other lesson ends quietly. */}
      <PickReveal open={ending === "done" && earned} lessonId={LESSON.id} tier={pickOnOffer?.tier ?? 1} name={pickOnOffer?.name ?? "First frets"} doneHref={nextHref ?? closeHref} minutes={credit.minutes} firstLesson={firstLesson} onClose={closeEnd} />
      <LessonComplete
        open={ending === "done" && !earned}
        lessonId={LESSON.id}
        lessonLabel={lessonLabel}
        minutes={credit.minutes}
        xp={credit.xp}
        next={nextLabel ?? undefined}
        nextPick={nextPick ?? undefined}
        nextHref={nextHref}
        firstLesson={firstLesson}
        onClose={closeEnd}
      />
      <LessonUncounted stage={ending === "ask" || ending === "none" ? ending : null} onAnswer={settle} onClose={closeEnd} closeHref={closeHref} skipHref={skipHref} />
    </>
  );
}

/** Small 5-way blade switch showing the suggested position. */
function PickupMini({ position }: { position: "neck" | "bridge" | "any" }) {
  return (
    <svg viewBox="0 0 72 72" className="size-[72px]" role="img" aria-label={position === "any" ? "Any pickup position" : `Pickup selector on ${position}`}>
      <rect x="30" y="6" width="12" height="60" rx="6" fill="#0b0b0d" stroke="#3a3640" />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx="36" cy={14 + i * 11} r="1.6" fill="#55505c" />
      ))}
      {position !== "any" ? (
        <g transform={position === "neck" ? "rotate(180 36 36)" : undefined}>
          <line x1="36" y1="36" x2="36" y2="58" stroke="#c9ced6" strokeWidth="3" />
          <rect x="26" y="52" width="20" height="12" rx="6" fill="var(--g-accent)" />
        </g>
      ) : (
        <rect x="26" y="30" width="20" height="12" rx="6" fill="#c9ced6" opacity="0.6" />
      )}
      <text x="56" y="60" fontSize="9" fill="var(--c-muted)">
        B
      </text>
      <text x="56" y="18" fontSize="9" fill="var(--c-muted)">
        N
      </text>
    </svg>
  );
}

/** Rounds within one step: filled = done, ringed and larger = now, outline = to come. */
function RoundDots({ rounds, current, breather }: { rounds: number; current: number; breather: boolean }) {
  const doneCount = current + (breather ? 1 : 0);
  const now = breather ? current + 1 : current; // in a breather the ring moves to the round coming up
  return (
    <span className="flex shrink-0 items-center gap-1.5" role="img" aria-label={`Round ${current + 1} of ${rounds}${breather ? ", breather" : ""}`}>
      {Array.from({ length: rounds }, (_, i) => (
        <span
          key={i}
          className={cn(
            "rounded-full",
            i < doneCount ? "size-2.5 bg-(--g-accent)" : i === now ? "size-3.5 border-2 border-(--g-accent) bg-transparent" : "size-2.5 border border-(--c-muted)",
          )}
        />
      ))}
    </span>
  );
}

/**
 * Song mode's run strip: the sections of the play-through, the one playing lit,
 * and its cue line. A stop (the band drops out) is called out before it lands.
 */
function SongRun({ run, index, started }: { run: RunSection[]; index: number; started: boolean }) {
  const now = run[index];
  const next = run[index + 1];
  return (
    <div className="flex flex-col gap-1.5">
      <ol aria-label="Song run" className="flex gap-1">
        {run.map((s, i) => (
          <li key={s.section} style={{ flexGrow: s.repeats }} className="flex min-w-0 basis-0 flex-col gap-1" aria-current={started && i === index ? "step" : undefined}>
            <span
              className={cn(
                "h-1.5 rounded-full",
                started && i < index ? "bg-(--g-accent)" : started && i === index ? "bg-(--c-text)" : s.stop ? "border border-dashed border-white/30" : "bg-white/15",
              )}
            />
            <span className={cn("truncate text-[12px]", started && i === index ? "font-semibold text-(--c-text)" : "text-(--c-muted)")}>
              {s.stop ? `${s.section} · stop` : s.section}
            </span>
          </li>
        ))}
      </ol>
      <p aria-live="polite" className={cn("text-[15px] font-semibold sm:text-[17px]", now.stop && started && "text-(--g-accent)")}>
        {started ? now.cue : `${run.length} sections with the band`}
        {started && next?.stop && <span className="ml-2 text-[13px] font-normal text-(--c-muted)">Up next: the band stops</span>}
      </p>
    </div>
  );
}
