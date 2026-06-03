export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getTodayString, calcStreak } from "@/lib/utils";

// Always operates on the single user row (id=1). Creates it if missing.
async function getOrCreateUser() {
  const existing = await db.select().from(users).where(eq(users.id, 1)).limit(1);
  if (existing.length > 0) return existing[0];

  const created = await db
    .insert(users)
    .values({ id: 1, totalXP: 0, streak: 0, longestStreak: 0 })
    .returning();
  return created[0];
}

export async function GET() {
  try {
    const user = await getOrCreateUser();
    return NextResponse.json(user);
  } catch {
    return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const user = await getOrCreateUser();
    const today = getTodayString();

    let newStreak = user.streak;
    let newLongest = user.longestStreak;

    // Update streak logic
    if (body.activityToday) {
      const { isActiveToday, wasActiveYesterday } = calcStreak(user.lastActiveDate);
      if (!isActiveToday) {
        newStreak = wasActiveYesterday ? user.streak + 1 : 1;
        newLongest = Math.max(newStreak, user.longestStreak);
      }
    }

    const updated = await db
      .update(users)
      .set({
        totalXP: body.totalXP ?? user.totalXP,
        streak: newStreak,
        longestStreak: newLongest,
        lastActiveDate: body.activityToday ? today : user.lastActiveDate,
        updatedAt: new Date(),
      })
      .where(eq(users.id, 1))
      .returning();

    return NextResponse.json(updated[0]);
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
