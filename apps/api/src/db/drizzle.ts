import { drizzle } from "drizzle-orm/postgres-js";
import { getDb } from "../db.js";
import * as schema from "./schema.js";

export const db = drizzle(getDb(), { schema });