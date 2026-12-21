"use client";

// W1 listening lab. A throwaway test bench, not a product screen: it exists to
// answer "can the browser hear an electric guitar well enough to teach it?"
// on Dhruv's real rig. Everything runs on the device; nothing is recorded.

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { centsBetween, midiToFreq, nearestNote, noteName, STANDARD } from "./_dsp/notes";
import { LabAudio, type Calibration, type ChunkEvent, type LatencyInfo } from "./_lib/lab-audio";
import { Needle, type TunerReading } from "./_dsp/tuner";
import { NoteTracker, type Alg, type TrackedNote } from "./_lib/note-tracker";
import type { PowerChordResult } from "./_dsp/chord";

type Tab = "selftest" | "beginner" | "setup" | "tuner" | "notes" | "chords" | "timing" | "latency" | "report";
const TABS: { id: Tab; label: string }[] = [
  { id: "selftest", label: "Self-test" },
  { id: "beginner", label: "Beginner check" },
  { id: "setup", label: "1 · Setup" },
  { id: "tuner", label: "2 · Tuner" },
  { id: "notes", label: "3 · Notes" },
  { id: "chords", label: "4 · Power chords" },
  { id: "timing", label: "5 · Timing" },
  { id: "latency", label: "6 · Latency" },
  { id: "report", label: "7 · Report" },
];

type NoteAttempt = { target: string; heard: string | null; cents: number | null; ok: boolean; timeToPitchMs: number | null; alg: Alg };
type ChordAttempt = { target: string; heard: string; ok: boolean; fifthDb: number; hasFifth: boolean; marginDb: number; sure: boolean };
type TimingRun = { bpm: number; audible: boolean; offsetsMs: number[]; compensatedBy: number };
type Loopback = { roundTripMs: number[]; inputEstimateMs: number | null };

export type LabLog = {
  notes: NoteAttempt[];
  chords: ChordAttempt[];
  timing: TimingRun[];
  loopback: Loopback[];
  tuner: { alg: Alg; string: string; cents: number; spreadCents: number }[];
  beginner: BeginnerReading[];
  selfTest: SelfTestResult[];
};

const fmt = (v: number | null | undefined, d = 0, unit = "") =>
  v == null || Number.isNaN(v) ? "–" : `${v.toFixed(d)}${unit}`;
const signed = (v: number, d = 0) => `${v > 0 ? "+" : v < 0 ? "−" : "±"}${Math.abs(v).toFixed(d)}`;

function Button({ children, onClick, disabled, kind = "primary", pressed }: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  kind?: "primary" | "ghost";
  pressed?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      className={
        "min-h-11 rounded-lg px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:opacity-40 " +
        (kind === "primary"
          ? "bg-amber-400 text-zinc-950 hover:bg-amber-300"
          : "border border-zinc-700 text-zinc-200 hover:border-zinc-500 aria-pressed:border-amber-400 aria-pressed:text-amber-300")
      }
    >
      {children}
    </button>
  );
}

function Stat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="border-l border-zinc-800 pl-3">
      <div className="text-xs uppercase tracking-wider text-zinc-500">{label}</div>
      <div className="font-mono text-lg text-zinc-100 tabular-nums">{value}</div>
      {hint && <div className="text-xs text-zinc-500">{hint}</div>}
    </div>
  );
}

function Verdict({ ok, children }: { ok: boolean | null; children: React.ReactNode }) {
  if (ok == null) return <span className="text-zinc-400">{children}</span>;
  return (
    <span className={ok ? "text-emerald-300" : "text-rose-300"}>
      <span aria-hidden>{ok ? "✓ " : "✗ "}</span>
      {children}
    </span>
  );
}

/** Latest value in a ref, for long-lived audio callbacks. */
function useLatest<T>(v: T) {
  const r = useRef(v);
  useLayoutEffect(() => {
    r.current = v;
  });
  return r;
}

/** Subscribe to the lab's chunk stream, throttled to ~30 updates a second. */
function useLive<T>(lab: LabAudio, running: boolean, reduce: (e: ChunkEvent, prev: T) => T, initial: T) {
  const [value, setValue] = useState(initial);
  const ref = useRef(initial);
  const reduceRef = useLatest(reduce);
  useEffect(() => {
    if (!running) return;
    let dirty = false;
    const off = lab.subscribe((e) => {
      ref.current = reduceRef.current(e, ref.current);
      dirty = true;
    });
    const id = setInterval(() => {
      if (dirty) {
        dirty = false;
        setValue(ref.current);
      }
    }, 33);
    return () => {
      off();
      clearInterval(id);
    };
  }, [lab, running, reduceRef]);
  return value;
}

export function LabClient() {
  const lab = useMemo(() => new LabAudio(), []);
  const [tab, setTab] = useState<Tab>("selftest");
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceId, setDeviceId] = useState<string>("");
  const [calib, setCalib] = useState<Calibration | null>(null);
  const [alg, setAlg] = useState<Alg>("mpm");
  const [log, setLog] = useState<LabLog>({ notes: [], chords: [], timing: [], loopback: [], tuner: [], beginner: [], selfTest: [] });
  const inputLatency = log.loopback.at(-1)?.inputEstimateMs ?? null;

  useEffect(() => () => void lab.stop(), [lab]);

  const start = useCallback(async (id?: string) => {
    setError(null);
    try {
      await lab.start(id || undefined);
      setRunning(true);
      setCalib(null);
      const list = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "audioinput");
      setDevices(list);
      const active = lab.settings?.deviceId;
      if (active) setDeviceId(active);
    } catch (e) {
      setRunning(false);
      setError(e instanceof Error ? `${e.name}: ${e.message}` : String(e));
    }
  }, [lab]);

  return (
    <main className="min-h-dvh bg-zinc-950 text-zinc-200">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-8 sm:py-10">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-400">W1 audio spike · test bench</p>
            <h1 className="mt-1 text-2xl font-semibold text-zinc-50 sm:text-3xl">Listening lab</h1>
            <p className="mt-1 max-w-xl text-sm text-zinc-400">
              Plug in or put the phone near the amp, then work through the tabs. Everything is processed on
              this device. Nothing is recorded or uploaded.
            </p>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className={running ? "text-emerald-300" : "text-zinc-500"}>
              <span aria-hidden>{running ? "● " : "○ "}</span>
              {running ? `Listening · ${(lab.sampleRate / 1000).toFixed(1)} kHz` : "Not listening"}
            </span>
          </div>
        </header>

        <nav aria-label="Lab sections" className="-mx-4 mb-6 overflow-x-auto px-4">
          <div role="tablist" className="flex min-w-max gap-1 border-b border-zinc-800">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className="min-h-11 border-b-2 border-transparent px-3 text-sm text-zinc-400 hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-amber-300 aria-selected:border-amber-400 aria-selected:text-zinc-50"
              >
                {t.label}
              </button>
            ))}
          </div>
        </nav>

        {error && (
          <p role="alert" className="mb-4 rounded-lg border border-rose-900 bg-rose-950/40 p-3 text-sm text-rose-200">
            Couldn’t open the input: {error}. Check the browser’s mic permission for this site.
          </p>
        )}

        {!running && tab !== "report" && (
          <section className="mb-6 rounded-xl border border-zinc-800 p-5">
            <p className="mb-3 text-sm text-zinc-300">The browser will ask for the microphone. Pick your audio interface afterwards if you have one.</p>
            <Button onClick={() => start(deviceId)}>Start listening</Button>
          </section>
        )}

        <div role="tabpanel">
          {tab === "selftest" && <SelfTestPanel lab={lab} running={running} results={log.selfTest} onResults={(r) => setLog((l) => ({ ...l, selfTest: r }))} />}
          {tab === "beginner" && <BeginnerPanel lab={lab} running={running}
            readings={log.beginner} onReading={(r) => setLog((l) => ({ ...l, beginner: [...l.beginner.filter((x) => x.string !== r.string), r] }))}
            onReset={() => setLog((l) => ({ ...l, beginner: [] }))} />}
          {tab === "setup" && (
            <SetupPanel lab={lab} running={running} devices={devices} deviceId={deviceId}
              onDevice={(id) => { setDeviceId(id); start(id); }} calib={calib} onCalib={setCalib} />
          )}
          {tab === "tuner" && <TunerPanel lab={lab} running={running}
            onSave={(t) => setLog((l) => ({ ...l, tuner: [...l.tuner, t] }))} />}
          {tab === "notes" && <NotesPanel lab={lab} running={running} alg={alg} setAlg={setAlg}
            attempts={log.notes} onAttempt={(a) => setLog((l) => ({ ...l, notes: [...l.notes, a] }))} />}
          {tab === "chords" && <ChordsPanel lab={lab} running={running}
            attempts={log.chords} onAttempt={(a) => setLog((l) => ({ ...l, chords: [...l.chords, a] }))} />}
          {tab === "timing" && <TimingPanel lab={lab} running={running} inputLatency={inputLatency}
            runs={log.timing} onRun={(r) => setLog((l) => ({ ...l, timing: [...l.timing, r] }))} />}
          {tab === "latency" && <LatencyPanel lab={lab} running={running}
            loopbacks={log.loopback} onLoopback={(r) => setLog((l) => ({ ...l, loopback: [...l.loopback, r] }))} />}
          {tab === "report" && <ReportPanel lab={lab} log={log} calib={calib} devices={devices} deviceId={deviceId} />}
        </div>
      </div>
    </main>
  );
}

/* ───────────────────────── Beginner check ───────────────────────── */

type BeginnerReading = { string: number; target: string; heard: string; cents: number; wobbleCents: number; agrees: boolean };

/** Tuner mode on while a panel that needs it is open. */
function useTunerMode(lab: LabAudio, on: boolean) {
  useEffect(() => {
    if (!on) return;
    lab.setTunerMode(true);
    return () => lab.setTunerMode(false);
  }, [lab, on]);
}

/** Thickest string first, the way a beginner tunes. */
const BEGINNER_ORDER = [...STANDARD];

function BeginnerPanel({ lab, running, readings, onReading, onReset }: {
  lab: LabAudio; running: boolean; readings: BeginnerReading[];
  onReading: (r: BeginnerReading) => void; onReset: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [hold, setHold] = useState(0); // 0..1 progress of the current pluck
  const target = BEGINNER_ORDER[Math.min(idx, BEGINNER_ORDER.length - 1)];
  const done = idx >= BEGINNER_ORDER.length;
  const tRef = useLatest(target);
  const cbRef = useLatest(onReading);
  const doneRef = useLatest(done);
  useTunerMode(lab, running);

  useEffect(() => {
    if (!running) return;
    let smooth: number[] = [];
    let raw: number[] = [];
    let armed = false; // only a fresh pluck counts, never the last string still ringing
    let last = 0;
    return lab.subscribe((e) => {
      if (doneRef.current) return;
      if (e.onsets.length) { armed = true; smooth = []; raw = []; }
      const r = e.tuner;
      if (!armed || !r) return;
      if (r.state === "reading" && r.freq) {
        smooth.push(r.freq);
        if (r.raw) raw.push(r.raw);
      } else if (r.state === "idle") { smooth = []; raw = []; }
      const now = performance.now();
      if (now - last > 50) { setHold(Math.min(1, smooth.length / 50)); last = now; }
      if (smooth.length >= 50) { // 1 s of settled tuner readings (after the 250 ms pluck spike)
        const t = tRef.current;
        const s = [...smooth].sort((a, b) => a - b);
        const med = s[Math.floor(s.length / 2)];
        const rs = [...raw].sort((a, b) => a - b);
        const wob = rs.length > 5 ? centsBetween(rs[Math.floor(rs.length * 0.9)], rs[Math.floor(rs.length * 0.1)]) : 0;
        const cents = centsBetween(med, t.freq);
        const heard = nearestNote(med).name;
        cbRef.current({ string: t.string, target: t.name, heard, cents, wobbleCents: wob, agrees: heard === t.name && Math.abs(cents) <= 5 });
        smooth = []; raw = [];
        armed = false;
        setHold(0);
        setIdx((i) => i + 1);
      }
    });
  }, [lab, running, tRef, cbRef, doneRef]);

  const agreeing = readings.filter((r) => r.agrees).length;
  return (
    <section className="grid gap-6">
      <div className="rounded-xl border border-zinc-800 p-5 text-sm text-zinc-300">
        <p className="font-medium text-zinc-100">No playing skills needed. About 3 minutes.</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-zinc-400">
          <li>Run the Self-test tab once first: it checks this lab’s ear without the guitar.</li>
          <li>Tune with the tuner you trust. A clip-on is best, because you can keep it on while you do this. In GuitarTuna, turn on <strong className="text-zinc-200">Pro accuracy</strong> in Settings first: without it, a string up to ~10 cents off can still look fine.</li>
          <li>Tap “Start listening”, then pluck each open string firmly, once, and let it ring until the bar fills (about 1.5 seconds).</li>
        </ol>
        <p className="mt-2 text-zinc-500">The first quarter-second after each pluck is skipped: every string rings a little sharp right after a hard pluck, then settles.</p>
      </div>

      {!done ? (
        <div className="grid gap-4 rounded-xl border border-zinc-800 p-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
          <div>
            <div className="text-xs uppercase tracking-wider text-zinc-500">Pluck string {target.string} · open</div>
            <div className="text-6xl font-semibold text-zinc-50">{target.name.replace(/\d/, "")}<span className="align-top text-2xl text-zinc-500">{target.name.match(/\d/)?.[0]}</span></div>
            <div className="mt-1 text-zinc-400">{target.string === 6 ? "the thickest string, nearest your face" : target.string === 1 ? "the thinnest string, nearest the floor" : `${7 - target.string} strings down from the thickest`}</div>
          </div>
          <div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-800" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(hold * 100)} aria-label="Listening to this string">
              <div className="h-full bg-amber-400 transition-[width] duration-100" style={{ width: `${hold * 100}%` }} />
            </div>
            <p className="mt-2 text-sm text-zinc-500">{!running ? "Start listening first." : hold > 0 ? "Keep it ringing…" : "Listening. Pluck it once, firmly."}</p>
            <div className="mt-3 flex gap-2">
              <Button kind="ghost" onClick={() => setIdx((i) => i + 1)}>Skip this string</Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-zinc-800 p-6">
          <div className="text-3xl font-semibold"><Verdict ok={agreeing === readings.length && readings.length === 6}>{agreeing} of {readings.length} strings within 5 cents</Verdict></div>
          <p className="mt-2 text-sm text-zinc-400">Copy the report from the Report tab and paste it in the project thread. Say which tuner you used, and whether Pro accuracy was on.</p>
          <div className="mt-3"><Button kind="ghost" onClick={() => { onReset(); setIdx(0); }}>Do it again</Button></div>
        </div>
      )}

      {!!readings.length && (
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-zinc-500"><tr><th className="py-2">String</th><th>Heard</th><th>Off by</th><th>Steadiness</th><th>Within 5 ¢?</th></tr></thead>
          <tbody className="font-mono">
            {[...readings].sort((a, b) => b.string - a.string).map((r) => (
              <tr key={r.string} className="border-t border-zinc-900">
                <td className="py-1.5">{r.string} · {r.target}</td><td>{r.heard}</td><td>{signed(r.cents, 1)} ¢</td>
                <td>{r.wobbleCents.toFixed(1)} ¢</td><td><Verdict ok={r.agrees}>{r.agrees ? "yes" : Math.abs(r.cents) <= 12 ? "close" : "no"}</Verdict></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

/* ───────────────────────── Self-test ───────────────────────── */

type SelfTestResult = { tone: string; hz: number; heardHz: number | null; errorCents: number | null; ok: boolean };

const SELF_TONES = [
  { tone: "A4", hz: 440 },
  { tone: "E4", hz: midiToFreq(64) },
  { tone: "B3", hz: midiToFreq(59) },
  { tone: "G3", hz: midiToFreq(55) },
  { tone: "D3", hz: midiToFreq(50) },
  { tone: "A2", hz: midiToFreq(45) },
];

/** A guitar-ish tone (fundamental + overtones) so small phone speakers still carry the low ones. */
function playTone(ctx: AudioContext, hz: number, at: number, dur: number) {
  const real = new Float32Array(9), imag = new Float32Array(9);
  for (let h = 1; h < 9; h++) imag[h] = 1 / h;
  const osc = ctx.createOscillator();
  osc.setPeriodicWave(ctx.createPeriodicWave(real, imag));
  osc.frequency.value = hz;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(0.5, at + 0.01);
  g.gain.setValueAtTime(0.5, at + dur - 0.05);
  g.gain.linearRampToValueAtTime(0, at + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

function SelfTestPanel({ lab, running, results, onResults }: {
  lab: LabAudio; running: boolean; results: SelfTestResult[]; onResults: (r: SelfTestResult[]) => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  useTunerMode(lab, running);
  const run = async () => {
    const ctx = lab.ctx;
    if (!ctx) return;
    const out: SelfTestResult[] = [];
    for (const t of SELF_TONES) {
      setBusy(t.tone);
      const heard: number[] = [];
      const at = ctx.currentTime + 0.2;
      const off = lab.subscribe((e) => {
        if (e.tuner?.state === "reading" && e.tuner.freq && ctx.currentTime > at + 0.8 && ctx.currentTime < at + 2.3) heard.push(e.tuner.freq);
      });
      playTone(ctx, t.hz, at, 2.4);
      await new Promise((r) => setTimeout(r, 3000));
      off();
      const s = heard.sort((a, b) => a - b);
      const med = s.length >= 10 ? s[Math.floor(s.length / 2)] : null;
      const err = med ? centsBetween(med, t.hz) : null;
      out.push({ tone: t.tone, hz: t.hz, heardHz: med, errorCents: err, ok: err != null && Math.abs(err) <= 1.5 });
    }
    setBusy(null);
    onResults(out);
  };
  return (
    <section className="grid gap-6">
      <div className="rounded-xl border border-zinc-800 p-5 text-sm text-zinc-400">
        <p className="font-medium text-zinc-100">Checks the lab’s ear without the guitar. About 20 seconds.</p>
        <p className="mt-2">The phone plays six notes from its own speaker at exact pitches and listens to itself. Speaker and mic share one clock, so a working tuner must read every note within ±1.5 cents. Unplug headphones, turn the volume to about half, and keep the room quiet.</p>
        <p className="mt-2">If this passes and the guitar check doesn’t, the difference is in the guitar or the other tuner, not in how we listen.</p>
        <div className="mt-4"><Button disabled={!running || !!busy} onClick={run}>{busy ? `Playing ${busy}…` : "Run self-test"}</Button></div>
      </div>
      {!!results.length && (
        <>
          <div className="text-2xl font-semibold"><Verdict ok={results.every((r) => r.ok)}>{results.filter((r) => r.ok).length} of {results.length} tones read within ±1.5 cents</Verdict></div>
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wider text-zinc-500"><tr><th className="py-2">Tone</th><th>Played</th><th>Heard</th><th>Error</th></tr></thead>
            <tbody className="font-mono">
              {results.map((r) => (
                <tr key={r.tone} className="border-t border-zinc-900">
                  <td className="py-1.5">{r.tone}</td><td>{r.hz.toFixed(2)} Hz</td><td>{fmt(r.heardHz, 2, " Hz")}</td>
                  <td><Verdict ok={r.ok}>{r.errorCents != null ? `${signed(r.errorCents, 1)} ¢` : "not heard"}</Verdict></td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}

/* ───────────────────────── Setup ───────────────────────── */

function Meter({ db, peak }: { db: number; peak: number }) {
  const pct = Math.max(0, Math.min(100, ((db + 80) / 80) * 100));
  const clip = peak >= 0.99;
  return (
    <div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-800" role="meter" aria-valuemin={-80} aria-valuemax={0} aria-valuenow={Math.round(db)} aria-label="Input level">
        <div className={"h-full transition-[width] duration-75 " + (clip ? "bg-rose-400" : db > -12 ? "bg-amber-400" : "bg-emerald-400")} style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-1 flex justify-between font-mono text-xs text-zinc-500">
        <span>{fmt(db, 0)} dBFS</span>
        <span className={clip ? "text-rose-300" : ""}>{clip ? "✗ Clipping: turn the input gain down" : `peak ${fmt(20 * Math.log10(peak + 1e-9), 0)} dBFS`}</span>
      </div>
    </div>
  );
}

function SetupPanel({ lab, running, devices, deviceId, onDevice, calib, onCalib }: {
  lab: LabAudio; running: boolean; devices: MediaDeviceInfo[]; deviceId: string;
  onDevice: (id: string) => void; calib: Calibration | null; onCalib: (c: Calibration) => void;
}) {
  const level = useLive(lab, running, (e, p) => ({ db: e.rmsDb, peak: Math.max(e.peak, p.peak * 0.97) }), { db: -100, peak: 0 });
  const [busy, setBusy] = useState(false);
  const s = lab.settings;
  const processingOff = s ? !s.echoCancellation && !s.noiseSuppression && !s.autoGainControl : null;
  return (
    <section className="grid gap-6">
      <div className="grid gap-4 rounded-xl border border-zinc-800 p-5">
        <label className="grid gap-1 text-sm">
          <span className="text-zinc-400">Input</span>
          <select
            className="min-h-11 rounded-lg border border-zinc-700 bg-zinc-900 px-3 text-zinc-100"
            value={deviceId}
            disabled={!running || !devices.length}
            onChange={(e) => onDevice(e.target.value)}
          >
            {devices.map((d) => <option key={d.deviceId} value={d.deviceId}>{d.label || "Input"}</option>)}
          </select>
        </label>
        <Meter db={level.db} peak={level.peak} />
        <p className="text-sm text-zinc-400">Strum hard: the bar should reach the amber zone but never turn red. With an interface, set its gain so the loudest strum stays under clipping.</p>
      </div>

      <div className="grid gap-3 rounded-xl border border-zinc-800 p-5">
        <h2 className="font-medium text-zinc-100">Phone-call processing</h2>
        <p className="text-sm text-zinc-400">Browsers clean up voices by default (echo cancel, noise suppression, auto gain). All three damage guitar, so the lab asks for them off. Some phones ignore the request.</p>
        <div className="flex flex-wrap gap-6 text-sm">
          {(["echoCancellation", "noiseSuppression", "autoGainControl"] as const).map((k) => (
            <Verdict key={k} ok={s ? !s[k] : null}>{k} {s ? (s[k] ? "ON" : "off") : "?"}</Verdict>
          ))}
        </div>
        {processingOff === false && <p className="text-sm text-amber-300">This browser kept some processing on. Results here will be worse than with an interface; note it in the report.</p>}
      </div>

      <div className="grid gap-3 rounded-xl border border-zinc-800 p-5">
        <h2 className="font-medium text-zinc-100">Noise check</h2>
        <p className="text-sm text-zinc-400">Leave the guitar plugged in with the volume up, mute the strings with your hand, and stay quiet for 2 seconds. This measures hiss and mains hum and sets the listening gate.</p>
        <div><Button disabled={!running || busy} onClick={async () => { setBusy(true); onCalib(await lab.calibrate(2)); setBusy(false); }}>{busy ? "Listening to the silence…" : "Measure silence"}</Button></div>
        {calib && (
          <div className="flex flex-wrap gap-6">
            <Stat label="Noise floor" value={`${fmt(calib.noiseDb, 0)} dBFS`} hint={calib.noiseDb < -60 ? "quiet" : calib.noiseDb < -45 ? "some hiss" : "noisy"} />
            <Stat label={`Hum (${calib.humHz} Hz)`} value={`${fmt(calib.humDb, 0)} dBFS`} hint={calib.humDb > -50 ? "audible: check cables, try another socket" : "fine"} />
            <Stat label="Gate" value={`${fmt(calib.gateDb, 0)} dBFS`} hint="notes quieter than this are ignored" />
          </div>
        )}
      </div>
    </section>
  );
}

/* ───────────────────────── Tuner ───────────────────────── */

function TunerPanel({ lab, running, onSave }: {
  lab: LabAudio; running: boolean;
  onSave: (t: LabLog["tuner"][number]) => void;
}) {
  useTunerMode(lab, running);
  const [r, setR] = useState<TunerReading | null>(null);
  const needleRef = useRef<SVGGElement>(null);
  const target = r?.cents != null ? Math.max(-50, Math.min(50, r.cents)) : 0;
  const targetRef = useLatest(target);
  useEffect(() => {
    if (!running) return;
    let latest: TunerReading | null = null;
    const off = lab.subscribe((e) => { if (e.tuner) latest = e.tuner; });
    const id = setInterval(() => latest && setR(latest), 50);
    return () => { off(); clearInterval(id); };
  }, [lab, running]);
  // Damped needle, animated outside React: follows the reading, never flicks.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const n = new Needle(reduce ? 30 : 9);
    let raf = 0, last = performance.now();
    const loop = (now: number) => {
      const x = n.step(targetRef.current, (now - last) / 1000);
      last = now;
      if (needleRef.current) needleRef.current.style.transform = `rotate(${x * 1.6}deg)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [targetRef]);

  const string = r?.freq ? STANDARD.reduce((a, b) => (Math.abs(centsBetween(r.freq!, b.freq)) < Math.abs(centsBetween(r.freq!, a.freq)) ? b : a)) : null;
  const shown = r && r.cents != null ? Math.round(r.cents) : null;
  const status = !running ? "Start listening first" : !r || r.state === "idle" ? "Pluck one open string" : r.state === "settling" ? "Settling…" : null;

  return (
    <section className="grid gap-6">
      <div className="grid place-items-center rounded-xl border border-zinc-800 px-4 py-8">
        <div className={"text-[clamp(4rem,18vw,9rem)] font-semibold leading-none tabular-nums " + (r?.state === "hold" ? "text-zinc-400" : "text-zinc-50")} aria-live="polite">
          {r?.note ? r.note.replace(/\d/, "") : "–"}
          <span className="align-top text-[0.35em] text-zinc-500">{r?.note ? r.note.match(/\d+/)?.[0] : ""}</span>
        </div>
        <svg viewBox="-110 -100 220 110" className="mt-4 w-full max-w-md" aria-hidden>
          <path d="M -8.4 -90.6 A 91 91 0 0 1 8.4 -90.6" stroke="#6ee7b7" strokeWidth={6} fill="none" opacity={0.5} />
          {Array.from({ length: 21 }, (_, i) => -50 + i * 5).map((c) => {
            const a = (c * 1.6 * Math.PI) / 180;
            const r1 = c % 25 === 0 ? 78 : 84;
            return <line key={c} x1={Math.sin(a) * r1} y1={-Math.cos(a) * r1} x2={Math.sin(a) * 92} y2={-Math.cos(a) * 92} stroke={c === 0 ? "#fbbf24" : "#52525b"} strokeWidth={c % 25 === 0 ? 2 : 1} />;
          })}
          <g ref={needleRef}>
            <line x1={0} y1={0} x2={0} y2={-88} stroke={r?.inTune ? "#6ee7b7" : "#fafafa"} strokeWidth={3} strokeLinecap="round" opacity={r && r.state !== "idle" ? 1 : 0.25} />
          </g>
          <circle r={5} fill="#fafafa" />
        </svg>
        <div className="mt-2 font-mono text-2xl tabular-nums">
          {status ? <span className="text-zinc-500">{status}</span> : shown != null && (
            <Verdict ok={r!.inTune ? true : Math.abs(shown) <= 3 ? null : false}>{r!.inTune ? "In tune" : Math.abs(shown) <= 3 ? `${signed(shown, 0)} cents · almost, hold it` : `${signed(shown, 0)} cents · ${shown < 0 ? "flat, tighten" : "sharp, loosen"}`}</Verdict>
          )}
        </div>
        {r?.state === "hold" && <p className="mt-1 text-sm text-zinc-500">Holding the last reading. Pluck again to update.</p>}
      </div>
      <div className="flex flex-wrap gap-6">
        <Stat label="Pitch" value={fmt(r?.freq, 2, " Hz")} />
        <Stat label="Nearest string" value={string ? `${string.string} · ${string.name}` : "–"} />
        <Stat label="In-tune zone" value="±3 ¢" hint="green after 0.3 s inside; turns off past ±5 ¢" />
        <Stat label="Listening window" value="85 ms" hint="first 250 ms after a pluck skipped" />
      </div>
      <div className="rounded-xl border border-zinc-800 p-5 text-sm text-zinc-400">
        <p><strong className="text-zinc-200">Accuracy check:</strong> tune a string with a clip-on (or GuitarTuna with Pro accuracy on), pluck it here, and save. Within ±3 ¢ of your reference passes.</p>
        <div className="mt-3"><Button kind="ghost" disabled={!r?.freq || !string || r.state !== "reading"} onClick={() => r?.freq && string && onSave({ alg: "mpm", string: string.name, cents: centsBetween(r.freq, string.freq), spreadCents: NaN })}>Save this reading</Button></div>
      </div>
    </section>
  );
}

/* ───────────────────────── Notes ───────────────────────── */

function AlgSwitch({ alg, setAlg }: { alg: Alg; setAlg: (a: Alg) => void }) {
  return (
    <div className="flex gap-2" role="group" aria-label="Pitch detector">
      <Button kind="ghost" pressed={alg === "mpm"} onClick={() => setAlg("mpm")}>McLeod (MPM)</Button>
      <Button kind="ghost" pressed={alg === "yin"} onClick={() => setAlg("yin")}>YIN</Button>
    </div>
  );
}

const NOTE_TARGETS = STANDARD.flatMap((s) => [0, 3, 5, 7, 12].map((fret) => ({ label: `String ${s.string} fret ${fret}`, midi: s.midi + fret })));

function NotesPanel({ lab, running, alg, setAlg, attempts, onAttempt }: {
  lab: LabAudio; running: boolean; alg: Alg; setAlg: (a: Alg) => void;
  attempts: NoteAttempt[]; onAttempt: (a: NoteAttempt) => void;
}) {
  const [targetIdx, setTargetIdx] = useState(0);
  const [last, setLast] = useState<NoteAttempt | null>(null);
  const target = NOTE_TARGETS[targetIdx];
  const targetRef = useLatest(target);
  const onAttemptRef = useLatest(onAttempt);

  useEffect(() => {
    if (!running) return;
    const tracker = new NoteTracker(lab.sampleRate, alg, (n: TrackedNote) => {
      const t = targetRef.current;
      const cents = n.freq ? centsBetween(n.freq, midiToFreq(t.midi)) : null;
      const heard = n.freq ? nearestNote(n.freq).name : null;
      const a: NoteAttempt = { target: noteName(t.midi), heard, cents, ok: cents != null && Math.abs(cents) < 50, timeToPitchMs: n.timeToPitchMs, alg: n.alg };
      setLast(a);
      onAttemptRef.current(a);
    });
    lab.setYin(alg === "yin");
    const off = lab.subscribe((e) => tracker.feed(e.onsets, e.pitches));
    return () => { off(); lab.setYin(false); };
  }, [lab, running, alg, targetRef, onAttemptRef]);

  const recent = attempts.slice(-8).reverse();
  const hits = attempts.filter((a) => a.ok).length;
  const ttp = attempts.map((a) => a.timeToPitchMs).filter((x): x is number => x != null).sort((a, b) => a - b);

  return (
    <section className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <AlgSwitch alg={alg} setAlg={setAlg} />
        <div className="flex gap-2">
          <Button kind="ghost" onClick={() => setTargetIdx((i) => (i + NOTE_TARGETS.length - 1) % NOTE_TARGETS.length)}>Previous</Button>
          <Button kind="ghost" onClick={() => setTargetIdx(Math.floor(Math.random() * NOTE_TARGETS.length))}>Random</Button>
          <Button onClick={() => setTargetIdx((i) => (i + 1) % NOTE_TARGETS.length)}>Next note</Button>
        </div>
      </div>
      <div className="grid gap-6 rounded-xl border border-zinc-800 p-6 sm:grid-cols-2">
        <div>
          <div className="text-xs uppercase tracking-wider text-zinc-500">Play</div>
          <div className="text-5xl font-semibold text-zinc-50 sm:text-6xl">{noteName(target.midi)}</div>
          <div className="mt-1 text-zinc-400">{target.label}</div>
          <p className="mt-4 text-sm text-zinc-500">Also try playing the wrong note on purpose: it should say so.</p>
        </div>
        <div aria-live="polite">
          <div className="text-xs uppercase tracking-wider text-zinc-500">Heard</div>
          {last ? (
            <>
              <div className="text-5xl font-semibold sm:text-6xl"><Verdict ok={last.ok}>{last.heard ?? "no pitch"}</Verdict></div>
              <div className="mt-1 font-mono text-zinc-400">
                {last.cents != null ? `${signed(last.cents, 0)} ¢ · ` : ""}named in {fmt(last.timeToPitchMs, 0, " ms")}
              </div>
            </>
          ) : <div className="text-5xl text-zinc-700">–</div>}
        </div>
      </div>
      <div className="flex flex-wrap gap-6">
        <Stat label="Attempts" value={attempts.length} />
        <Stat label="Right note" value={attempts.length ? `${hits}/${attempts.length}` : "–"} hint="only counts if you played the target" />
        <Stat label="Time to name (median)" value={ttp.length ? `${ttp[Math.floor(ttp.length / 2)].toFixed(0)} ms` : "–"} hint="audio time from the pick attack" />
      </div>
      {!!recent.length && (
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-zinc-500"><tr><th className="py-2">Target</th><th>Heard</th><th>Cents</th><th>Time</th><th>Detector</th></tr></thead>
          <tbody className="font-mono">
            {recent.map((a, i) => (
              <tr key={attempts.length - i} className="border-t border-zinc-900">
                <td className="py-1.5">{a.target}</td><td><Verdict ok={a.ok}>{a.heard ?? "–"}</Verdict></td>
                <td>{a.cents != null ? signed(a.cents, 0) : "–"}</td><td>{fmt(a.timeToPitchMs, 0, " ms")}</td><td>{a.alg}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

/* ───────────────────────── Power chords ───────────────────────── */

const CHORD_TARGETS = [
  { name: "E5", midi: 40, where: "open 6th string" },
  { name: "F5", midi: 41, where: "6th string, fret 1" },
  { name: "G5", midi: 43, where: "6th string, fret 3" },
  { name: "A5", midi: 45, where: "6th string fret 5, or open 5th" },
  { name: "B5", midi: 47, where: "5th string, fret 2" },
  { name: "C5", midi: 48, where: "5th string, fret 3" },
  { name: "D5", midi: 50, where: "5th string, fret 5" },
];

function ChordsPanel({ lab, running, attempts, onAttempt }: {
  lab: LabAudio; running: boolean; attempts: ChordAttempt[]; onAttempt: (a: ChordAttempt) => void;
}) {
  const [idx, setIdx] = useState(2);
  const [last, setLast] = useState<ChordAttempt | null>(null);
  const target = CHORD_TARGETS[idx];
  const tRef = useLatest(target);
  const cbRef = useLatest(onAttempt);

  useEffect(() => {
    if (!running) return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const off = lab.subscribe((e) => {
      if (!e.onsets.length || timer) return;
      // Let the strum settle (~200 ms), then judge a 170 ms window.
      timer = setTimeout(() => {
        timer = null;
        const r: PowerChordResult | null = lab.checkPowerChord();
        const t = tRef.current;
        const a: ChordAttempt = r
          ? { target: t.name, heard: r.sure ? r.root.replace(/\d/, "") + "5" : "not sure", ok: r.sure && r.rootMidi % 12 === t.midi % 12 && r.hasFifth, fifthDb: r.fifthDb, hasFifth: r.hasFifth, marginDb: r.marginDb, sure: r.sure }
          : { target: t.name, heard: "no power chord", ok: false, fifthDb: NaN, hasFifth: false, marginDb: 0, sure: false };
        setLast(a);
        cbRef.current(a);
      }, 370);
    });
    return () => { off(); if (timer) clearTimeout(timer); };
  }, [lab, running, tRef, cbRef]);

  return (
    <section className="grid gap-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Target chord">
        {CHORD_TARGETS.map((c, i) => <Button key={c.name} kind="ghost" pressed={i === idx} onClick={() => setIdx(i)}>{c.name}</Button>)}
      </div>
      <div className="grid gap-6 rounded-xl border border-zinc-800 p-6 sm:grid-cols-2">
        <div>
          <div className="text-xs uppercase tracking-wider text-zinc-500">Strum (root + fifth, two strings)</div>
          <div className="text-5xl font-semibold text-zinc-50 sm:text-6xl">{target.name}</div>
          <div className="mt-1 text-zinc-400">{target.where}</div>
          <p className="mt-4 text-sm text-zinc-500">Then try it with the fifth muted: the lab should say the fifth is missing.</p>
        </div>
        <div aria-live="polite">
          <div className="text-xs uppercase tracking-wider text-zinc-500">Heard</div>
          {last ? (
            <>
              <div className="text-5xl font-semibold sm:text-6xl"><Verdict ok={last.ok}>{last.heard}</Verdict></div>
              <div className="mt-1 text-zinc-400">{!last.sure ? "two roots scored about the same: strum again" : last.hasFifth ? `fifth heard (${signed(last.fifthDb, 0)} dB vs root)` : "fifth missing or muted"}{last.sure ? ` · sure by ${last.marginDb.toFixed(1)} dB` : ""}</div>
            </>
          ) : <div className="text-5xl text-zinc-700">–</div>}
        </div>
      </div>
      <Stat label="Right chord" value={attempts.length ? `${attempts.filter((a) => a.ok).length}/${attempts.length}` : "–"} />
    </section>
  );
}

/* ───────────────────────── Timing ───────────────────────── */

function TimingPanel({ lab, running, inputLatency, runs, onRun }: {
  lab: LabAudio; running: boolean; inputLatency: number | null; runs: TimingRun[]; onRun: (r: TimingRun) => void;
}) {
  const [bpm, setBpm] = useState(80);
  const [audible, setAudible] = useState(true);
  const [active, setActive] = useState(false);
  const [offsets, setOffsets] = useState<number[]>([]);
  const [beat, setBeat] = useState(-1);
  const stopRef = useRef<() => void>(() => {});

  const begin = () => {
    const ctx = lab.ctx;
    if (!ctx) return;
    const gap = 60 / bpm;
    const t0 = ctx.currentTime + 0.5;
    const beats = Array.from({ length: 32 }, (_, i) => t0 + i * gap);
    lab.scheduleClicks(beats, 4, audible);
    const comp = (inputLatency ?? 0) / 1000;
    const got: number[] = [];
    setOffsets([]);
    setActive(true);
    const off = lab.subscribe((e) => {
      for (const o of e.onsets) {
        const t = o.frame / ctx.sampleRate - comp;
        const nearest = beats.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a));
        const d = (t - nearest) * 1000;
        if (Math.abs(d) < (gap * 1000) / 2) got.push(d);
      }
      setOffsets([...got]);
    });
    let raf = 0;
    const tick = () => {
      const i = Math.floor((ctx.currentTime - t0) / gap);
      setBeat(i >= 0 && i < beats.length ? i : -1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const end = setTimeout(() => stopRef.current(), (0.5 + beats.length * gap + 0.3) * 1000);
    stopRef.current = () => {
      off();
      cancelAnimationFrame(raf);
      clearTimeout(end);
      setActive(false);
      setBeat(-1);
      onRun({ bpm, audible, offsetsMs: got, compensatedBy: inputLatency ?? 0 });
      stopRef.current = () => {};
    };
  };
  useEffect(() => () => stopRef.current(), []);

  const mean = offsets.length ? offsets.reduce((a, b) => a + b, 0) / offsets.length : null;
  const sd = offsets.length > 1 && mean != null ? Math.sqrt(offsets.reduce((a, b) => a + (b - mean) ** 2, 0) / (offsets.length - 1)) : null;
  const within = offsets.filter((d) => Math.abs(d) <= 30).length;

  return (
    <section className="grid gap-6">
      <div className="grid gap-4 rounded-xl border border-zinc-800 p-5">
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-3 text-sm">
            <span className="text-zinc-400">Tempo</span>
            <input type="range" min={50} max={160} step={5} value={bpm} disabled={active} onChange={(e) => setBpm(+e.target.value)} className="w-40 accent-amber-400" />
            <span className="w-16 font-mono">{bpm} bpm</span>
          </label>
          <Button kind="ghost" pressed={audible} disabled={active} onClick={() => setAudible((a) => !a)}>{audible ? "Click: on" : "Click: off (watch the light)"}</Button>
          {active ? <Button onClick={() => stopRef.current()}>Stop</Button> : <Button disabled={!running} onClick={begin}>Play along (32 beats)</Button>}
        </div>
        <p className="text-sm text-zinc-500">
          Pick one muted or open note on each click. Use headphones or the interface for the click: if the phone speaker plays it, the mic hears the click too.
          {inputLatency == null ? " Run the loopback test in Latency first so your hardware delay is subtracted." : ` Subtracting ${inputLatency.toFixed(0)} ms of measured input delay.`}
        </p>
        <div className="flex gap-2" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={"h-4 flex-1 rounded-full " + (beat >= 0 && beat % 4 === i ? (i === 0 ? "bg-amber-400" : "bg-zinc-200") : "bg-zinc-800")} />
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-zinc-800 p-5">
        <svg viewBox="-110 0 220 40" className="w-full" role="img" aria-label={`${offsets.length} hits, mean ${mean?.toFixed(0) ?? "–"} ms`}>
          <rect x={-30} y={4} width={60} height={32} fill="#10b98122" />
          {[-100, -50, 0, 50, 100].map((x) => <g key={x}><line x1={x} x2={x} y1={4} y2={36} stroke={x === 0 ? "#fbbf24" : "#3f3f46"} /><text x={x} y={3} fontSize={3.5} fill="#71717a" textAnchor="middle">{x === 0 ? "on the beat" : `${x > 0 ? "+" : ""}${x} ms`}</text></g>)}
          {offsets.map((d, i) => <circle key={i} cx={Math.max(-105, Math.min(105, d))} cy={10 + ((i * 7) % 24)} r={1.8} fill={Math.abs(d) <= 30 ? "#6ee7b7" : "#fda4af"} />)}
        </svg>
        <div className="mt-2 flex justify-between text-xs text-zinc-500"><span>early</span><span>green band = within ±30 ms</span><span>late</span></div>
      </div>
      <div className="flex flex-wrap gap-6">
        <Stat label="Hits" value={offsets.length} />
        <Stat label="Average" value={mean != null ? `${signed(mean, 0)} ms` : "–"} hint={mean == null ? undefined : mean < -10 ? "rushing" : mean > 10 ? "dragging" : "centred"} />
        <Stat label="Spread (sd)" value={sd != null ? `${sd.toFixed(0)} ms` : "–"} />
        <Stat label="Within ±30 ms" value={offsets.length ? `${within}/${offsets.length}` : "–"} />
        <Stat label="Runs saved" value={runs.length} />
      </div>
    </section>
  );
}

/* ───────────────────────── Latency ───────────────────────── */

function LatencyPanel({ lab, running, loopbacks, onLoopback }: {
  lab: LabAudio; running: boolean; loopbacks: Loopback[]; onLoopback: (r: Loopback) => void;
}) {
  const [info, setInfo] = useState<LatencyInfo | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setInfo(lab.latency()), 500);
    return () => clearInterval(id);
  }, [lab, running]);
  const lb = loopbacks.at(-1);
  const input = lb?.inputEstimateMs ?? info?.trackLatencyMs ?? null;
  const pipe = info ? info.pipeline.meanMs + info.paint.meanMs : null;
  const onsetTotal = input != null && pipe != null ? input + pipe : null;
  const pitchTotal = onsetTotal != null && info ? onsetTotal + info.pitchWindowMs : null;

  return (
    <section className="grid gap-6">
      <div className="grid gap-4 rounded-xl border border-zinc-800 p-5">
        <h2 className="font-medium text-zinc-100">Input-to-feedback, estimated</h2>
        <div className="flex flex-wrap gap-6">
          <Stat label="Pick attack → screen" value={<Verdict ok={onsetTotal != null ? onsetTotal < 50 : null}>{fmt(onsetTotal, 0, " ms")}</Verdict>} hint="target under 50 ms" />
          <Stat label="Note named → screen" value={fmt(pitchTotal, 0, " ms")} hint="adds the pitch window (low E needs 2 cycles)" />
        </div>
        <p className="text-sm text-zinc-500">= hardware input delay {input == null ? "(run the loopback test)" : ""} + delivery to the page + paint. For timing scores the hardware part is subtracted, so only consistency matters there.</p>
      </div>

      <div className="grid gap-3 rounded-xl border border-zinc-800 p-5">
        <h2 className="font-medium text-zinc-100">Loopback test</h2>
        <p className="text-sm text-zinc-400">Unplug headphones, turn the phone or laptop volume up, hold the mic near the speaker and stay quiet. With an interface, hold a mic to the speaker or route the output back into an input. Six clicks play.</p>
        <div><Button disabled={!running || busy} onClick={async () => { setBusy(true); try { onLoopback(await lab.loopback()); } finally { setBusy(false); } }}>{busy ? "Clicking…" : "Run loopback"}</Button></div>
        {lb && (
          <div className="flex flex-wrap gap-6">
            <Stat label="Heard" value={`${lb.roundTripMs.length}/6 clicks`} hint={lb.roundTripMs.length < 4 ? "too few: turn the volume up" : undefined} />
            <Stat label="Round trip" value={lb.roundTripMs.length ? `${Math.min(...lb.roundTripMs).toFixed(0)}–${Math.max(...lb.roundTripMs).toFixed(0)} ms` : "–"} />
            <Stat label="Input delay (est.)" value={fmt(lb.inputEstimateMs, 0, " ms")} hint="round trip minus reported output delay" />
          </div>
        )}
      </div>

      {info && (
        <div className="grid gap-3 rounded-xl border border-zinc-800 p-5">
          <h2 className="font-medium text-zinc-100">Pipeline parts</h2>
          <div className="flex flex-wrap gap-6">
            <Stat label="Sample rate" value={`${info.sampleRate} Hz`} />
            <Stat label="Output (reported)" value={fmt((info.baseLatencyMs ?? 0) + (info.outputLatencyMs ?? 0), 1, " ms")} />
            <Stat label="Input (browser says)" value={fmt(info.trackLatencyMs, 1, " ms")} hint="often missing or wrong" />
            <Stat label="Chunk" value={fmt(info.chunkMs, 1, " ms")} />
            <Stat label="Delivery + detect" value={fmt(info.pipeline.meanMs, 1, " ms")} hint={`p95 ${fmt(info.pipeline.p95Ms, 1)}`} />
            <Stat label="CPU per chunk" value={fmt(info.cpu.meanMs, 2, " ms")} hint={`p95 ${fmt(info.cpu.p95Ms, 2)}; budget ${fmt(info.chunkMs, 1)}`} />
            <Stat label="To next paint" value={fmt(info.paint.meanMs, 1, " ms")} />
            <Stat label="Pitch window" value={fmt(info.pitchWindowMs, 1, " ms")} />
          </div>
        </div>
      )}
    </section>
  );
}

/* ───────────────────────── Report ───────────────────────── */

function ReportPanel({ lab, log, calib, devices, deviceId }: {
  lab: LabAudio; log: LabLog; calib: Calibration | null; devices: MediaDeviceInfo[]; deviceId: string;
}) {
  const [copied, setCopied] = useState(false);
  const report = useMemo(() => {
    const s = lab.settings;
    return JSON.stringify({
      lab: "W1 listening lab v2 (tuner mode)",
      at: new Date().toISOString(),
      browser: typeof navigator !== "undefined" ? navigator.userAgent : "",
      input: devices.find((d) => d.deviceId === deviceId)?.label ?? null,
      track: s ? { sampleRate: s.sampleRate, channelCount: s.channelCount, echoCancellation: s.echoCancellation, noiseSuppression: s.noiseSuppression, autoGainControl: s.autoGainControl } : null,
      calibration: calib,
      latency: lab.ctx ? lab.latency() : null,
      ...log,
    }, (_k, v) => (typeof v === "number" ? Math.round(v * 10) / 10 : v), 2);
  }, [lab, log, calib, devices, deviceId]);

  return (
    <section className="grid gap-4">
      <p className="text-sm text-zinc-400">When you’ve been through the tabs, copy this and paste it into the project thread. It holds numbers only: no audio. Add one line on your setup (phone mic near amp, or interface, and amp settings).</p>
      <div><Button onClick={async () => { await navigator.clipboard.writeText(report); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>{copied ? "✓ Copied" : "Copy report"}</Button></div>
      <textarea readOnly value={report} className="h-96 w-full rounded-xl border border-zinc-800 bg-zinc-900 p-4 font-mono text-xs text-zinc-300" aria-label="Report JSON" />
    </section>
  );
}
