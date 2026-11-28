import {
  boolean,
  date,
  integer,
  pgTable,
  real,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import {
  DEFAULT_INTERVAL_EASE_FACTOR,
  DEFAULT_MAX_NEW_PER_DAY,
} from "@ankimon/shared";

export const languages = pgTable("languages", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(),
  usesNativeScript: boolean("uses_native_script").notNull().default(false),
  vocabularyDisplayMode: text("vocabulary_display_mode")
    .notNull()
    .default("script"),
  maxNewPerDay: integer("max_new_per_day")
    .notNull()
    .default(DEFAULT_MAX_NEW_PER_DAY),
  intervalEaseFactor: real("interval_ease_factor")
    .notNull()
    .default(DEFAULT_INTERVAL_EASE_FACTOR),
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
  intervalDays: integer("interval_days").notNull().default(0),
  reviewDueOn: date("review_due_on", { mode: "string" }),
  scriptIntervalDays: integer("script_interval_days"),
  scriptReviewDueOn: date("script_review_due_on", { mode: "string" }),
  scriptStudyFrom: date("script_study_from", { mode: "string" }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const grammarNotes = pgTable("grammar_notes", {
  id: uuid("id").defaultRandom().primaryKey(),
  languageId: uuid("language_id")
    .notNull()
    .references(() => languages.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  body: text("body").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const authOtpChallenges = pgTable("auth_otp_challenges", {
  id: uuid("id").defaultRandom().primaryKey(),
  emailNormalized: text("email_normalized").notNull(),
  codeHash: text("code_hash").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const authOtpRateLimits = pgTable("auth_otp_rate_limits", {
  clientKey: text("client_key").primaryKey(),
  requestCount: integer("request_count").notNull().default(0),
  nextResendAt: timestamp("next_resend_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const authSessions = pgTable("auth_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  tokenHash: text("token_hash").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  lastActivityAt: timestamp("last_activity_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  absoluteExpiresAt: timestamp("absolute_expires_at", { withTimezone: true })
    .notNull(),
});

export type Language = typeof languages.$inferSelect;
export type VocabularyItem = typeof vocabularyItems.$inferSelect;
export type GrammarNote = typeof grammarNotes.$inferSelect;