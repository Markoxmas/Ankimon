import type { ScriptScheduleState } from "@ankimon/shared";
import { formatReviewDueOn } from "./formatReviewDueOn.js";
import type { vocabularyItems } from "../db/schema.js";

export function toScriptScheduleState(
  row: Pick<
    typeof vocabularyItems.$inferSelect,
  "scriptIntervalDays" | "scriptReviewDueOn" | "scriptStudyFrom"
  >,
): ScriptScheduleState {
  return {
    scriptIntervalDays: row.scriptIntervalDays,
    scriptReviewDueOn: formatReviewDueOn(row.scriptReviewDueOn),
    scriptStudyFrom: formatReviewDueOn(row.scriptStudyFrom),
  };
}