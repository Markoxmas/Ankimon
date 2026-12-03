import {
  boolean,
  date,
  integer,
  pgTable,
  real,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import {
  DEFAULT_INTERVAL_EASE_FACTOR,
  DEFAULT_MAX_NEW_PER_DAY,
} from "@ankimon/shared";

export const authUsers = pgTable("auth_users", {
  id: uuid("id").defaultRandom().primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const languages = pgTable(
  "languages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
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
  },
  (table) => [
    unique("languages_user_id_name_unique").on(table.userId, table.name),
  ],
);

export const vocabularyItems = pgTable("vocabulary_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  languageId: uuid("language_id")
    .notNull()
    .references(() => languages.id, { onDelete: "cascade" }),
  writing: text("writing"),
  foreignText: text("foreign_text").notNull(),
  nativeText: text("native_text").notNull(),
  sentence: text("sentence"),
  createdOn: date("created_on", { mode: "string" }).notNull(),
  intervalDays: integer("interval_days").notNull().default(1),
  reviewLevel: integer("review_level").notNull().default(1),
  lastReviewedOn: date("last_reviewed_on", { mode: "string" }),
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

export const authLoginLockouts = pgTable("auth_login_lockouts", {
  clientKey: text("client_key").primaryKey(),
  failedAttempts: integer("failed_attempts").notNull().default(0),
  nextAttemptAt: timestamp("next_attempt_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const dailyForeignReviewSessions = pgTable(
  "daily_foreign_review_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    languageId: uuid("language_id")
      .notNull()
      .references(() => languages.id, { onDelete: "cascade" }),
    reviewDate: date("review_date", { mode: "string" }).notNull(),
    status: text("status").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (table) => [
    unique("daily_foreign_review_sessions_user_lang_date").on(
      table.userId,
      table.languageId,
      table.reviewDate,
    ),
  ],
);

export const dailyForeignReviewQueueItems = pgTable(
  "daily_foreign_review_queue_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => dailyForeignReviewSessions.id, { onDelete: "cascade" }),
    vocabularyId: uuid("vocabulary_id")
      .notNull()
      .references(() => vocabularyItems.id, { onDelete: "cascade" }),
    queueKind: text("queue_kind").notNull(),
  },
  (table) => [
    unique("daily_foreign_review_queue_items_session_vocab").on(
      table.sessionId,
      table.vocabularyId,
    ),
  ],
);

export const authSessions = pgTable("auth_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => authUsers.id, { onDelete: "cascade" }),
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