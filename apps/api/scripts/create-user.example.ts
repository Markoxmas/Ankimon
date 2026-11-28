/**
 * Optional local entry (copy to create-user.ts — gitignored).
 *
 *   cp apps/api/scripts/create-user.example.ts apps/api/scripts/create-user.ts
 *
 * Prefer the tracked CLI:
 *   pnpm --filter @ankimon/api create-user <username> <password>
 */
import "../src/admin/createUserCli.js";