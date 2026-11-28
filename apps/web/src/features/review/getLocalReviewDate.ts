/** Local calendar date as YYYY-MM-DD for review queues. */
export function getLocalReviewDate(asOf = new Date()): string {
  return asOf.toLocaleDateString('en-CA')
}