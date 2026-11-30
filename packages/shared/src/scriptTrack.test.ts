import { describe, expect, it } from "vitest";
import { DEFAULT_INTERVAL_EASE_FACTOR } from "./reviewSettings";
import { addCalendarDays, applyReviewResult } from "./scheduling";
import {
  SCRIPT_UNLOCK_FOREIGN_INTERVAL,
  isInScriptStudyPile,
  isScriptReviewDue,
  scriptTrackUnlockSchedule,
  shouldUnlockScriptTrack,
} from "./scriptTrack";

describe("scriptTrack", () => {
  it("unlocks only when foreign interval is exactly 20", () => {
    expect(
      shouldUnlockScriptTrack(20, {
        usesNativeScript: true,
        hasWriting: true,
        alreadyInScriptTrack: false,
      }),
    ).toBe(true);
    expect(
      shouldUnlockScriptTrack(8, {
        usesNativeScript: true,
        hasWriting: true,
        alreadyInScriptTrack: false,
      }),
    ).toBe(false);
    expect(
      shouldUnlockScriptTrack(20, {
        usesNativeScript: false,
        hasWriting: true,
        alreadyInScriptTrack: false,
      }),
    ).toBe(false);
  });

  it("schedules study the day after unlock and first test the day after that", () => {
    const unlock = scriptTrackUnlockSchedule("2026-03-12");
    expect(unlock).toEqual({
      scriptIntervalDays: 0,
      scriptStudyFrom: "2026-03-13",
      scriptReviewDueOn: "2026-03-14",
    });
  });

  it("puts pre-first-test and 1-day cards in the study pile", () => {
    const pending = scriptTrackUnlockSchedule("2026-03-12");
    expect(isInScriptStudyPile(pending, "2026-03-13")).toBe(true);
    expect(isInScriptStudyPile(pending, "2026-03-14")).toBe(false);

    const afterFail = applyReviewResult(
      {
        reviewLevel: 2,
        intervalDays: 3,
        lastReviewedOn: "2026-03-15",
        reviewDueOn: "2026-03-18",
      },
      false,
      DEFAULT_INTERVAL_EASE_FACTOR,
      "2026-03-19",
    );
    expect(
      isInScriptStudyPile(
        {
          scriptIntervalDays: afterFail.intervalDays,
          scriptReviewDueOn: afterFail.reviewDueOn,
          scriptStudyFrom: "2026-03-01",
        },
        "2026-03-19",
      ),
    ).toBe(true);
  });

  it("simulates foreign success to script track through study and review", () => {
    let foreignInterval = 0;
    let foreignDue: string | null = null;
    let script: {
      scriptIntervalDays: number | null;
      scriptReviewDueOn: string | null;
      scriptStudyFrom: string | null;
    } = {
      scriptIntervalDays: null,
      scriptReviewDueOn: null,
      scriptStudyFrom: null,
    };

    const days = ["2026-01-01", "2026-01-04", "2026-01-12"];
    for (const day of days) {
      const next = applyReviewResult(
        {
          reviewLevel: foreignDue === null ? 1 : foreignInterval <= 1 ? 2 : 3,
          intervalDays: foreignInterval > 0 ? foreignInterval : 1,
          lastReviewedOn: foreignDue
            ? addCalendarDays(foreignDue, -Math.max(foreignInterval, 1))
            : null,
          reviewDueOn: foreignDue,
        },
        true,
        DEFAULT_INTERVAL_EASE_FACTOR,
        day,
      );
      foreignInterval = next.intervalDays;
      foreignDue = next.reviewDueOn;

      if (
        shouldUnlockScriptTrack(foreignInterval, {
          usesNativeScript: true,
          hasWriting: true,
          alreadyInScriptTrack: script.scriptIntervalDays !== null,
        })
      ) {
        script = scriptTrackUnlockSchedule(day);
      }
    }

    expect(foreignInterval).toBe(SCRIPT_UNLOCK_FOREIGN_INTERVAL);
    expect(script.scriptStudyFrom).toBe("2026-01-13");
    expect(script.scriptReviewDueOn).toBe("2026-01-14");
    expect(isInScriptStudyPile(script, "2026-01-13")).toBe(true);
    expect(isScriptReviewDue(script, "2026-01-14")).toBe(true);

    const firstScriptPass = applyReviewResult(
      {
        reviewLevel: 1,
        intervalDays: script.scriptIntervalDays ?? 1,
        lastReviewedOn: null,
        reviewDueOn: script.scriptReviewDueOn,
      },
      true,
      DEFAULT_INTERVAL_EASE_FACTOR,
      "2026-01-14",
    );
    expect(firstScriptPass.intervalDays).toBe(3);
    expect(firstScriptPass.reviewDueOn).toBe(addCalendarDays("2026-01-14", 3));
  });
});