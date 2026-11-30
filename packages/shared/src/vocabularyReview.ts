import { DEFAULT_INTERVAL_EASE_FACTOR, intervalEaseFactorSchema } from "./reviewSettings";

export type VocabularyReviewState = {
  reviewLevel: number;
  intervalDays: number;
  lastReviewedOn: string | null;
};

/** Apply a foreign-vocabulary review rating. */
export function applyVocabularyReviewState(
  state: VocabularyReviewState,
  correct: boolean,
  reviewedOn: string,
  easeFactor: number = DEFAULT_INTERVAL_EASE_FACTOR,
): VocabularyReviewState {
  const ease = intervalEaseFactorSchema.parse(easeFactor);

  if (!correct) {
    return {
      reviewLevel: 1,
      intervalDays: 1,
      lastReviewedOn: reviewedOn,
    };
  }

  const firstSuccess =
    state.lastReviewedOn === null || state.reviewLevel <= 1;
  if (firstSuccess) {
    return {
      reviewLevel: 2,
      intervalDays: Math.max(1, Math.ceil(1 * ease)),
      lastReviewedOn: reviewedOn,
    };
  }

  const nextInterval = Math.max(1, Math.ceil(state.intervalDays * ease));
  return {
    reviewLevel: state.reviewLevel + 1,
    intervalDays: nextInterval,
    lastReviewedOn: reviewedOn,
  };
}