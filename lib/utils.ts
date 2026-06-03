export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function calcXP(baseXP: number, attempts: number): number {
  const multipliers = [1, 0.8, 0.6, 0.4, 0.2];
  const m = multipliers[Math.min(attempts, multipliers.length - 1)];
  return Math.round(baseXP * m);
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getTodayString(): string {
  return new Date().toISOString().split("T")[0];
}

export function calcStreak(lastActiveDate: string | null | undefined): {
  isActiveToday: boolean;
  wasActiveYesterday: boolean;
} {
  if (!lastActiveDate) return { isActiveToday: false, wasActiveYesterday: false };
  const today = getTodayString();
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
  return {
    isActiveToday: lastActiveDate === today,
    wasActiveYesterday: lastActiveDate === yesterday,
  };
}
