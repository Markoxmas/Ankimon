import { addCalendarDays } from "./scheduling";

/** Foreign reading interval after a correct pass that unlocks script learning. */
export const SCRIPT_UNLOCK_FOREIGN_INTERVAL = 20;

export type ScriptScheduleState = {
  scriptIntervalDays: number | null;
  scriptReviewDueOn: string | null;
  scriptStudyFrom: string | null;
};

export type ScriptTrackEligibility = {
  usesNativeScript: boolean;
  hasWriting: boolean;
  alreadyInScriptTrack: boolean;
};

export function shouldUnlockScriptTrack(
  foreignIntervalDays: number,
  eligibility: ScriptTrackEligibility,
): boolean {
  if (foreignIntervalDays !== SCRIPT_UNLOCK_FOREIGN_INTERVAL) {
    return false;
  }
  if (!eligibility.usesNativeScript || !eligibility.hasWriting) {
    return false;
  }
  return !eligibility.alreadyInScriptTrack;
}

export function scriptTrackUnlockSchedule(
  reviewedOn: string,
): Omit<ScriptScheduleState, "scriptIntervalDays"> & {
  scriptIntervalDays: 0;
} {
  return {
    scriptIntervalDays: 0,
    scriptStudyFrom: addCalendarDays(reviewedOn, 1),
    scriptReviewDueOn: addCalendarDays(reviewedOn, 2),
  };
}

/** Study pile: browse script/foreign/native; viewing does not change scheduling. */
export function isInScriptStudyPile(
  state: ScriptScheduleState,
  date: string,
): boolean {
  if (state.scriptIntervalDays === null || state.scriptStudyFrom === null) {
    return false;
  }
  if (state.scriptStudyFrom > date) {
    return false;
  }

  if (
    state.scriptIntervalDays === 0 &&
    state.scriptReviewDueOn !== null &&
    state.scriptReviewDueOn > date
  ) {
    return true;
  }

  if (
    state.scriptIntervalDays === 1 &&
    state.scriptReviewDueOn !== null &&
    state.scriptReviewDueOn === addCalendarDays(date, 1)
  ) {
    return true;
  }

  return false;
}

export function isScriptReviewDue(
  state: ScriptScheduleState,
  date: string,
): boolean {
  return (
    state.scriptIntervalDays !== null &&
    state.scriptReviewDueOn !== null &&
    state.scriptReviewDueOn <= date
  );
}