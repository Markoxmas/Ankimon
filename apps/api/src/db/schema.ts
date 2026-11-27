import { boolean, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const languages = pgTable("languages", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(),
  usesNativeScript: boolean("uses_native_script").notNull().default(false),
  vocabularyDisplayMode: text("vocabulary_display_mode")
    .notNull()
    .default("script"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const vocabularyItems = pgTable("vocabulary_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  languageId: uuid("language_id")
    .notNull()
    .references(() => languages.id, { onDelete: "cascade" }),
  writing: text("writing"),
  foreignText: text("foreign_text").notNull(),
  nativeText: text("native_text").notNull(),
  sentence: text("sentence"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export type Language = typeof languages.$inferSelect;
export type VocabularyItem = typeof vocabularyItems.$inferSelect;