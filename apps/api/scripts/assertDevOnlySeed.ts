/** Blocks `seed-*-demo.ts` from running against production databases. */
export function assertDevOnlySeed(): void {
  if (process.env.NODE_ENV === "production") {
    console.error("Demo seed scripts are disabled when NODE_ENV=production.");
    process.exit(1);
  }
}