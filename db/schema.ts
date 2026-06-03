import {
  pgTable, serial, text, boolean, timestamp, integer,
  varchar, index, jsonb, real,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  totalXP: integer("total_xp").default(0).notNull(),
  streak: integer("streak").default(0).notNull(),
  longestStreak: integer("longest_streak").default(0).notNull(),
  lastActiveDate: varchar("last_active_date", { length: 10 }), // YYYY-MM-DD
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const lessonProgress = pgTable("lesson_progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  courseSlug: varchar("course_slug", { length: 255 }).notNull(),
  lessonSlug: varchar("lesson_slug", { length: 255 }).notNull(),
  status: varchar("status", { length: 20 }).default("available").notNull(),
  // 'available' | 'in_progress' | 'completed'
  attempts: integer("attempts").default(0).notNull(),
  xpEarned: integer("xp_earned").default(0).notNull(),
  xpBase: integer("xp_base").default(0).notNull(),
  quizScore: real("quiz_score"), // 0–1
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (t) => [
  index("lp_user_course_lesson_idx").on(t.userId, t.courseSlug, t.lessonSlug),
  index("lp_user_idx").on(t.userId),
]);

export const quizAttempts = pgTable("quiz_attempts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  courseSlug: varchar("course_slug", { length: 255 }).notNull(),
  lessonSlug: varchar("lesson_slug", { length: 255 }).notNull(),
  answers: jsonb("answers").notNull(), // number[] — selected option indices
  score: real("score").notNull(), // 0–1
  passed: boolean("passed").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("qa_user_lesson_idx").on(t.userId, t.courseSlug, t.lessonSlug)]);

export const activityLog = pgTable("activity_log", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  type: varchar("type", { length: 50 }).notNull(),
  // 'lesson_complete' | 'quiz_pass' | 'quiz_fail' | 'streak_milestone' | 'xp_milestone'
  courseSlug: varchar("course_slug", { length: 255 }),
  lessonSlug: varchar("lesson_slug", { length: 255 }),
  metadata: jsonb("metadata"), // { xpEarned, quizScore, attempts, etc }
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("al_user_idx").on(t.userId)]);
