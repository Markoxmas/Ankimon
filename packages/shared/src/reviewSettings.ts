import { z } from "zod";

/** Default cap on new (unreviewed) cards introduced per day. */
export const DEFAULT_MAX_NEW_PER_DAY = 20;

/** Default multiplier for the review interval after a correct answer (Anki-style ease). */
export const DEFAULT_INTERVAL_EASE_FACTOR = 2.5;

export const maxNewPerDaySchema = z
  .number()
  .int("Must be a whole number")
  .min(0, "Cannot be negative")
  .max(999);

export const intervalEaseFactorSchema = z
  .number()
  .min(1.1, "Must be at least 1.1")
  .max(10, "Must be at most 10");

export type MaxNewPerDay = z.infer<typeof maxNewPerDaySchema>;
export type IntervalEaseFactor = z.infer<typeof intervalEaseFactorSchema>;

export function resolveLanguageReviewSettings(settings: {
  maxNewPerDay?: number;
  intervalEaseFactor?: number;
}) {
  return {
    maxNewPerDay: settings.maxNewPerDay ?? DEFAULT_MAX_NEW_PER_DAY,
    intervalEaseFactor:
      settings.intervalEaseFactor ?? DEFAULT_INTERVAL_EASE_FACTOR,
  };
}