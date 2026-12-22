/**
 * What a lesson session earns. Only time that really ran counts, and only if the
 * learner says they played: skipping to Finish, or letting a lesson run without a
 * guitar, earns nothing. The mic isn't used here, because it can still mistake
 * the app's own click for a note.
 */
export interface SessionLog {
  /** Seconds the click ran in playing parts, count-ins and breathers left out. */
  playedSeconds: number;
  /** Seconds spent on tune-ups and parts without a click. */
  tuneSeconds: number;
  /** Times through the lesson's main part (its "apply" step). */
  partPasses: number;
  /** The learner's own word: passed the self-check, or said they played along. */
  saidPlayed: boolean;
  plannedMinutes: number;
}

export interface SessionCredit {
  counted: boolean;
  minutes: number;
  xp: number;
  /** The lesson's pick, if it has one, was earned. */
  pick: boolean;
}

/** Less than this with the click running isn't a session. */
const MIN_PLAYED_SECONDS = 60;
export const NO_CREDIT: SessionCredit = { counted: false, minutes: 0, xp: 0, pick: false };

/** Enough of the lesson ran for it to be worth asking whether they played. */
export function ranLongEnough(s: Pick<SessionLog, "playedSeconds">) {
  return s.playedSeconds >= MIN_PLAYED_SECONDS;
}

export function sessionCredit(s: SessionLog): SessionCredit {
  if (!s.saidPlayed || !ranLongEnough(s)) return NO_CREDIT;
  const minutes = Math.min(Math.floor(s.plannedMinutes), Math.floor((s.playedSeconds + s.tuneSeconds) / 60));
  return { counted: true, minutes, xp: minutes * 10, pick: s.partPasses >= 1 };
}
