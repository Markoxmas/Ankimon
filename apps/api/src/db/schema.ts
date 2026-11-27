import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const languages = pgTable("languages", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export type Language = typeof languages.$inferSelect;