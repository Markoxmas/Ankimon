import { z } from "zod";

/** Default cap on new (unreviewed) cards introduced per day. */
export const DEFAULT_MAX_NEW_PER_DAY = 20;

/** Default multiplier for the review interval after a correct answer (Anki-style ease). */
export const DEFAULT_INTERVAL_EASE_FACTOR = 2.5;

export const intervalEaseFactorSchema = z
  .number()
  .min(1.1, "Must be at least 1.1")
  .max(10, "Must be at most 10");