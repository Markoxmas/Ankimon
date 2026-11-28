import "dotenv/config";
import { beforeEach } from "vitest";
import { resetDb } from "./resetDb.js";

beforeEach(async () => {
  await resetDb();
});