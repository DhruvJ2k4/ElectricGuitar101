"use client";

// Rough recorder for one question: can this device play a band and record a guitar
// clearly at the same time? A test bench, not a product screen. Takes live in this
// tab's memory only; the copied report holds numbers and no sound.

import { useEffect, useMemo, useRef, useState } from "react";
import { barSeconds, SECTIONS, sectionSeconds, TOTAL_BARS, type SectionId } from "../_dsp/band-loop";
import { mixTake } from "../_dsp/take";
import { analyse, type Analysed } from "./analyse";
import { listMics, recordTake, secondsPerBeat, TakePlayer, type RawTake } from "./recorder";

type TestId = "speaker" | "speaker-echo" | "wired" | "bluetooth";
type Version = "raw" | "cleaned" | "mix";

const TESTS: { id: TestId; title: string; setup: string; echoRemoval: boolean; headphones: boolean }[] = [
  { id: "speaker", title: "Speaker", setup: "Nothing plugged in. Volume as loud as you’d want for playing along.", echoRemoval: false, headphones: false },
  { id: "speaker-echo", title: "Speaker, with the device’s own echo removal", setup: "Same again. Keep the volume and the amp where they were.", echoRemoval: true, headphones: false },
  { id: "wired", title: "Wired headphones", setup: "Plug them in first, and leave this device by the amp. Skip this if you have none.", echoRemoval: false, headphones: true },
  { id: "bluetooth", title: "Bluetooth headphones", setup: "Connect them first, and leave this device by the amp. Skip this if you have none.", echoRemoval: false, headphones: true },
];

const VERSION_NAME: Record<Version, string> = { raw: "As recorded", cleaned: "Band taken out", mix: "With a clean band" };
const CLARITY = ["Clear", "Just about", "Buried"] as const;
const DROPPED = ["No", "Yes"] as const;

type Take = RawTake & Analysed & {
  shiftMs: number;
  /** false = the shift is a starting guess, because headphones leave nothing to measure. */
  shiftMeasured: boolean;
  guitarTrimDb: number;
  clarity?: (typeof CLARITY)[number];
  best?: Version;
  dropped?: (typeof DROPPED)[number];
};
type Takes = Partial<Record<TestId, Take>>;

const db = (v: number) => Math.pow(10, v / 20);
const round = (v: number) => Math.round(v * 10) / 10;

/** No measurable band and a recording barely louder than the room: the device took the band out itself. */
const bandGone = (t: Take) => t.analysis.delayMs == null && t.analysis.bandDb - t.analysis.roomDb < 6;

/** A mic on the learner's head hears them, not the amp. Call quality gives a headset mic away too. */
const headsetMic = (t: Take) => /bluetooth|headset|headphone|earpiece|airpods|buds|hands-?free/i.test(t.mic) || t.sampleRate <= 24000;

function versionsOf(t: Take, test: { headphones: boolean; echoRemoval: boolean }): Version[] {
  if (t.cleaned) return ["mix", "cleaned", "raw"];
  // With band sound left in the recording, adding a second band would only double it.
  return (test.headphones && t.analysis.delayMs == null) || (test.echoRemoval && bandGone(t)) ? ["mix", "raw"] : ["raw"];
}

function renderVersion(t: Take, v: Version): Float32Array {
  const guitar = v === "raw" ? t.rec : (t.cleaned ?? t.rec);
  // Bring a quiet mic up to a normal level, but never by more than 40 dB.
  const level = t.analysis.guitarDb ?? 20 * Math.log10(t.analysis.peak + 1e-6) - 12;
  // Leftover band can be louder than the guitar, so the whole buffer's peak sets the ceiling.
  let peak = 1e-6;
  for (const s of guitar) peak = Math.max(peak, Math.abs(s));
  const guitarGain = Math.min(db(Math.min(40, -16 - level) + t.guitarTrimDb), 0.9 / peak);
  return mixTake(guitar, t.band, {
    shiftMs: v === "mix" ? t.shiftMs : 0,
    guitarGain,
    bandGain: v === "mix" ? 0.5 : 0,
    sampleRate: t.sampleRate,
  });
}

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

function Button({ children, onClick, disabled, solid, autoFocus }: {
  children: React.ReactNode; onClick: () => void; disabled?: boolean; solid?: boolean; autoFocus?: boolean;
}) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} autoFocus={autoFocus}
      className={`min-h-11 rounded-md px-4 text-base font-medium disabled:opacity-40 ${focus} ` +
        (solid ? "bg-white text-black hover:bg-zinc-200" : "border border-zinc-600 text-white hover:border-zinc-300")}>
      {children}
    </button>
  );
}

function Choice<T extends string>({ legend, options, label, value, onPick }: {
  legend: string; options: readonly T[]; label?: (o: T) => string; value?: T; onPick: (o: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-base text-zinc-300">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button key={o} type="button" aria-pressed={value === o} onClick={() => onPick(o)}
            className={`min-h-11 rounded-md border border-zinc-600 px-4 text-base text-white hover:border-zinc-300 aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-black ${focus}`}>
            {value === o && <span aria-hidden>✓ </span>}
            {label ? label(o) : o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/* ───────────────────────── While recording ───────────────────────── */

function cue(section: SectionId, barsLeft: number): { big: string; small: string } {
  if (section === "quiet") return { big: "Hands off", small: "Checking the room" };
  if (section === "band") {
    return barsLeft <= 1
      ? { big: "Get ready", small: "Thickest string, no fingers on it" }
      : { big: "Hands off", small: `Just the band. You’re in after ${barsLeft} bars` };
  }
  if (section === "play") {
    return barsLeft <= 1
      ? { big: "Hit on 1", small: "The band stops next. Then hit once more" }
      : { big: "Hit on 1", small: "Thickest string, once a bar, let it ring" };
  }
  return { big: "Hit once", small: "No band now. Let it ring until this closes" };
}

function Stage({ beat, onStop }: { beat: number; onStop: () => void }) {
  const waiting = beat < 0;
  const bar = Math.max(0, Math.floor(beat / 4));
  const section = SECTIONS.find((s) => bar < s.endBar) ?? SECTIONS[SECTIONS.length - 1];
  const c = cue(section.id, section.endBar - bar);
  const inBar = waiting ? -1 : beat % 4;
  const playing = section.id === "play" || section.id === "solo";
  return (
    <div role="dialog" aria-modal="true" aria-label="Recording" onKeyDown={(e) => e.key === "Escape" && onStop()} className="fixed inset-0 z-10 flex flex-col justify-between bg-black p-5 text-white">
      <div aria-live="assertive">
        <p className="text-[clamp(3.5rem,17vmin,11rem)] font-bold leading-none tracking-tight">{waiting ? "Ready" : c.big}</p>
        <p className="mt-3 text-[clamp(1.4rem,5vmin,3rem)] leading-tight text-zinc-300">{waiting ? "Hands off the strings" : c.small}</p>
      </div>
      <div className="grid grid-cols-4 gap-3" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`flex h-[26vmin] items-center justify-center rounded-md border-2 text-[14vmin] font-bold ${
            inBar === i ? (i === 0 && playing ? "border-[#ff5a36] bg-[#ff5a36] text-black" : "border-white bg-white text-black") : "border-zinc-700 text-zinc-600"}`}>
            {i + 1}
          </div>
        ))}
      </div>
      <div><Button autoFocus onClick={onStop}>Stop</Button></div>
    </div>
  );
}

/* ───────────────────────── One finished take ───────────────────────── */

function Numbers({ t, test }: { t: Take; test: (typeof TESTS)[number] }) {
  const a = t.analysis;
  const lines: string[] = [];
  if (headsetMic(t)) lines.push(`This was recorded by “${t.mic}”, which looks like a headset mic, not the one by the amp. Pick this device’s own mic at the top of the page and record again.`);
  lines.push(a.delayMs != null
    ? `Measured delay: ${Math.round(a.delayMs)} ms, from the app playing the band to the mic recording it.`
    : test.headphones
      ? "Delay: can’t be measured with headphones, because the mic doesn’t hear the band. Set it by ear below."
      : test.echoRemoval && bandGone(t)
        ? "The band is barely in this recording, so the device’s echo removal probably took it out. That also means the delay has to be set by ear."
        : "Delay: not measured. The mic couldn’t pick out the band well enough.");
  if (a.guitarDb == null) lines.push("The mic didn’t hear a guitar when the band stopped. Turn the amp up or move closer, then record again.");
  else if (a.delayMs != null && a.guitarOverBandDb != null) {
    const d = Math.round(a.guitarOverBandDb);
    lines.push(d >= 0 ? `Your last hit, after the band stopped, was ${d} dB louder than the band.` : `Your last hit, after the band stopped, was ${-d} dB quieter than the band.`);
  }
  if (a.removal) lines.push(`We could take ${Math.round(a.removal.bandCutDb)} dB of the band back out.`);
  if (a.guitarDb != null && a.guitarKeptDb != null && a.guitarKeptDb < -6)
    lines.push(`Your guitar came out ${Math.round(-a.guitarKeptDb)} dB quieter while the band played. Either the device turned it down, or you hit softer.`);
  if (a.clippedPct > 0.01) lines.push("Too loud: the recording is distorting. Move the device further from the amp.");
  if (t.lostSamples > 0) lines.push("The browser dropped some sound, so you may hear clicks.");
  return <ul className="space-y-1 text-base text-zinc-300">{lines.map((l) => <li key={l}>{l}</li>)}</ul>;
}

function Slider({ label, value, shown, min, max, step, onChange }: {
  label: string; value: number; shown: string; min: number; max: number; step: number; onChange: (v: number) => void;
}) {
  return (
    <label className="block text-base text-zinc-300">
      <span className="flex justify-between gap-4"><span>{label}</span><span className="tabular-nums text-white">{shown}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={shown} onChange={(e) => onChange(Number(e.target.value))}
        className={`h-11 w-full accent-white ${focus}`} />
    </label>
  );
}

function TakeResult({ t, test, playing, onPlay, onStop, onChange }: {
  t: Take; test: (typeof TESTS)[number]; playing: Version | null;
  onPlay: (v: Version) => void; onStop: () => void; onChange: (p: Partial<Take>) => void;
}) {
  const versions = versionsOf(t, test);
  return (
    <div className="mt-4 grid gap-5">
      <div className="flex flex-wrap gap-2">
        {versions.map((v) => (
          <Button key={v} solid={playing === v} onClick={() => (playing === v ? onStop() : onPlay(v))}>
            <span aria-hidden>{playing === v ? "■ " : "▶ "}</span>{playing === v ? "Stop" : VERSION_NAME[v]}
          </Button>
        ))}
      </div>
      <Numbers t={t} test={test} />
      <div className="grid gap-2 sm:grid-cols-2 sm:gap-6">
        <Slider label="Your guitar’s volume" value={t.guitarTrimDb} shown={`${t.guitarTrimDb > 0 ? "+" : ""}${t.guitarTrimDb} dB`} min={-12} max={12} step={1}
          onChange={(guitarTrimDb) => onChange({ guitarTrimDb })} />
        {versions.includes("mix") && (
          <Slider label={t.shiftMeasured ? "Delay taken out (measured)" : "Delay taken out: slide until your hits land on the beat"}
            value={t.shiftMs} shown={`${t.shiftMs} ms`} min={0} max={800} step={5} onChange={(shiftMs) => onChange({ shiftMs })} />
        )}
      </div>
      {versions.length > 1 && (
        <Choice legend="Which version sounds best?" options={versions} label={(v) => VERSION_NAME[v]} value={t.best} onPick={(best) => onChange({ best })} />
      )}
      <Choice legend={versions.length > 1 ? "In that one, how clear is your guitar?" : "How clear is your guitar?"} options={CLARITY} value={t.clarity} onPick={(clarity) => onChange({ clarity })} />
      <Choice legend="Was the band too quiet or thin to play along to?" options={DROPPED} value={t.dropped} onPick={(dropped) => onChange({ dropped })} />
    </div>
  );
}

/* ───────────────────────── Page ───────────────────────── */

function buildReport(takes: Takes) {
  return JSON.stringify({
    lab: "record over the band v1",
    browser: navigator.userAgent,
    takes: TESTS.flatMap(({ id }) => {
      const t = takes[id];
      if (!t) return [];
      return [{
        test: id, mic: t.mic, sampleRate: t.sampleRate, track: t.track,
        reportedOutputMs: t.reportedOutputMs, lostSamples: t.lostSamples, ...t.analysis,
        shiftMs: t.shiftMs, shiftMeasured: t.shiftMeasured, guitarTrimDb: t.guitarTrimDb,
        ears: { best: t.best ?? null, clarity: t.clarity ?? null, bandTooQuiet: t.dropped ?? null },
      }];
    }),
  }, (k, v) => (typeof v !== "number" ? v : k === "peak" || k === "clippedPct" ? Number(v.toPrecision(3)) : round(v)), 1);
}

/** Keep the screen on: phones dim after 30 seconds and a take lasts 31. */
async function keepAwake() {
  try {
    return await navigator.wakeLock?.request("screen");
  } catch {
    return undefined;
  }
}

function explain(e: unknown) {
  if (e instanceof Error && e.name === "NotAllowedError") return "The browser blocked the microphone. Allow it for this site, then try again.";
  if (e instanceof Error && e.name === "NotFoundError") return "No microphone found on this device.";
  if (e instanceof Error && e.name === "OverconstrainedError") return "The microphone you picked is gone. I’ve switched back to the browser’s choice, so try again.";
  return `That take didn’t work: ${e instanceof Error ? e.message : String(e)}. Try again.`;
}

export function TakeClient() {
  const [takes, setTakes] = useState<Takes>({});
  const [mics, setMics] = useState<MediaDeviceInfo[]>([]);
  const [deviceId, setDeviceId] = useState("");
  const [beat, setBeat] = useState<number | null>(null); // null = not recording
  const [busy, setBusy] = useState<{ id: TestId; what: "Starting" | "Measuring" } | null>(null);
  const [error, setError] = useState<{ id: TestId; text: string } | null>(null);
  const [playing, setPlaying] = useState<{ id: TestId; v: Version } | null>(null);
  const [report, setReport] = useState<{ text: string; copied: boolean } | null>(null);
  const abort = useRef<AbortController | null>(null);
  const player = useMemo(() => new TakePlayer(), []);

  useEffect(() => {
    const md = navigator.mediaDevices;
    if (!md) return;
    const refresh = () => void listMics().then(setMics, () => {});
    md.addEventListener("devicechange", refresh);
    return () => md.removeEventListener("devicechange", refresh);
  }, []);

  useEffect(() => () => {
    abort.current?.abort();
    void player.close();
  }, [player]);

  const stopPlaying = () => {
    player.stop();
    setPlaying(null);
  };

  const record = async (test: (typeof TESTS)[number]) => {
    stopPlaying();
    // The player's audio context would hold an iPhone in playback mode while we open the mic.
    await player.close();
    setError(null);
    setReport(null);
    setBusy({ id: test.id, what: "Starting" });
    const ac = new AbortController();
    abort.current = ac;
    const opener = document.activeElement;
    const lock = await keepAwake();
    try {
      const raw = await recordTake({
        deviceId: deviceId || undefined,
        echoRemoval: test.echoRemoval,
        signal: ac.signal,
        onTime: (s) => setBeat(Math.min(TOTAL_BARS * 4 - 1, Math.floor(s / secondsPerBeat))),
      });
      setBeat(null);
      setBusy({ id: test.id, what: "Measuring" });
      listMics().then(setMics, () => {});
      const result = await analyse(raw.rec, raw.band, raw.sampleRate);
      const measured = result.analysis.delayMs;
      setTakes((all) => {
        // Headphones: start from this device's speaker delay, corrected by what the browser reports.
        const ref = all.speaker ?? all["speaker-echo"];
        const guess = ref?.analysis.delayMs != null
          ? ref.analysis.delayMs + raw.reportedOutputMs - ref.reportedOutputMs
          : raw.reportedOutputMs + 40;
        const shiftMs = Math.min(800, Math.max(0, Math.round(measured ?? guess)));
        return { ...all, [test.id]: { ...raw, ...result, shiftMs, shiftMeasured: measured != null, guitarTrimDb: 0 } };
      });
    } catch (e) {
      if (e instanceof Error && e.name === "OverconstrainedError") setDeviceId("");
      if (!ac.signal.aborted) setError({ id: test.id, text: explain(e) });
    } finally {
      setBeat(null);
      setBusy(null);
      // The button is disabled until the next paint, and can't take focus before that.
      requestAnimationFrame(() => opener instanceof HTMLElement && opener.focus());
      await lock?.release().catch(() => {});
    }
  };

  const play = (id: TestId, v: Version, t: Take) => {
    setPlaying({ id, v });
    // Start one bar before the guitar comes in.
    const from = sectionSeconds("play").start - barSeconds;
    player.play(renderVersion(t, v), t.sampleRate, () => setPlaying(null), from).catch((e) => {
      setPlaying(null);
      setError({ id, text: explain(e) });
    });
  };

  const change = (id: TestId, p: Partial<Take>) => {
    // A moved slider only applies from the next play, so stop what no longer matches it.
    if (("shiftMs" in p || "guitarTrimDb" in p) && playing) stopPlaying();
    setReport(null);
    setTakes((all) => {
      const t = all[id];
      return t ? { ...all, [id]: { ...t, ...p } } : all;
    });
  };

  const copy = async () => {
    const text = buildReport(takes);
    let copied = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      copied = false;
    }
    setReport({ text, copied });
  };

  const any = Object.keys(takes).length > 0;
  return (
    <main className="min-h-dvh bg-black text-white">
      <div className="mx-auto max-w-2xl px-4 py-8" inert={beat != null}>
        <h1 className="text-3xl font-bold tracking-tight">Record your guitar over the band</h1>
        <p className="mt-3 text-lg text-zinc-300">Amp on, at the volume you’d practise at. Put this device about a metre from the amp and leave it there.</p>
        <p className="mt-2 text-lg text-zinc-300">Each take is 31 seconds: hands off while the band starts, then hit the thickest string on every 1.</p>
        <p className="mt-2 text-base text-zinc-400">Recordings stay in this tab and disappear when you close it.</p>

        {mics.length > 1 && (
          <label className="mt-6 block text-base text-zinc-300">
            Microphone
            <select value={deviceId} onChange={(e) => setDeviceId(e.target.value)} disabled={!!busy}
              className={`mt-1 block min-h-11 w-full rounded-md border border-zinc-600 bg-black px-3 text-base text-white ${focus}`}>
              <option value="">Let the browser choose</option>
              {mics.map((m, i) => <option key={m.deviceId} value={m.deviceId}>{m.label || `Microphone ${i + 1}`}</option>)}
            </select>
          </label>
        )}

        <ol className="mt-8">
          {TESTS.map((test, i) => {
            const t = takes[test.id];
            const mine = busy?.id === test.id;
            return (
              <li key={test.id} className="border-t border-zinc-800 py-6">
                <h2 className="text-xl font-semibold">{i + 1}. {test.title}</h2>
                <p className="mt-1 text-base text-zinc-300">{test.setup}</p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Button solid={!t} disabled={!!busy} onClick={() => record(test)}>{mine ? `${busy.what}…` : t ? "Record again" : "Record"}</Button>
                  {t && <span className="text-sm text-zinc-400">Heard through: {t.mic}</span>}
                </div>
                {error?.id === test.id && <p role="alert" className="mt-3 text-base text-white"><strong>Stopped.</strong> {error.text}</p>}
                {t && !mine && (
                  <TakeResult t={t} test={test} playing={playing?.id === test.id ? playing.v : null}
                    onPlay={(v) => play(test.id, v, t)} onStop={stopPlaying} onChange={(p) => change(test.id, p)} />
                )}
              </li>
            );
          })}
        </ol>

        <section className="border-t border-zinc-800 py-6">
          <h2 className="text-xl font-semibold">Send me the numbers</h2>
          <p className="mt-1 text-base text-zinc-300">Copy this and paste it in our thread. It has measurements, your answers, and your browser and mic names. No sound.</p>
          <div className="mt-4"><Button solid disabled={!any || !!busy} onClick={copy}>Copy the report</Button></div>
          <p role="status" className="mt-3 text-base">{report && (report.copied ? "✓ Copied" : "The browser wouldn’t copy it. Select the text below instead.")}</p>
          {report && !report.copied && (
            <textarea readOnly value={report.text} onFocus={(e) => e.target.select()} aria-label="Report"
              className={`mt-2 h-48 w-full rounded-md border border-zinc-600 bg-black p-3 font-mono text-sm text-zinc-300 ${focus}`} />
          )}
        </section>
      </div>
      {beat != null && <Stage beat={beat} onStop={() => abort.current?.abort()} />}
    </main>
  );
}
