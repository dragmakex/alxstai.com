export type GitHubDay = {
  date: string;
  weekday: number;
  count: number;
  level: number;
};

export type GitHubActivity = {
  username: string;
  from: string;
  to: string;
  updatedAt: string;
  totalContributions: number;
  weeks: GitHubDay[][];
};

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

export function isGitHubActivity(value: unknown): value is GitHubActivity {
  if (!isRecord(value) || value.username !== 'dragmakex') return false;
  if (typeof value.from !== 'string' || typeof value.to !== 'string') return false;
  const first = Date.parse(`${value.from}T00:00:00Z`);
  const last = Date.parse(`${value.to}T00:00:00Z`);
  if (!Number.isFinite(first) || !Number.isFinite(last)) return false;
  if (new Date(first).toISOString().slice(0, 10) !== value.from || new Date(last).toISOString().slice(0, 10) !== value.to) return false;
  if (typeof value.updatedAt !== 'string' || !Number.isFinite(Date.parse(value.updatedAt))) return false;
  if (!isCount(value.totalContributions)) return false;
  if (!Array.isArray(value.weeks) || value.weeks.length < 53 || value.weeks.length > 54) return false;

  const expectedDays = (last - first) / 86_400_000 + 1;
  if (expectedDays < 365 || expectedDays > 367) return false;
  const firstWeekday = new Date(first).getUTCDay();
  let index = 0;
  let total = 0;
  for (let weekIndex = 0; weekIndex < value.weeks.length; weekIndex++) {
    const week: unknown = value.weeks[weekIndex];
    if (!Array.isArray(week) || week.length < 1 || week.length > 7) return false;
    for (const day of week) {
      if (!isRecord(day)) return false;
      const expected = new Date(first + index * 86_400_000);
      if (day.date !== expected.toISOString().slice(0, 10) || day.weekday !== expected.getUTCDay()) return false;
      if (Math.floor((index + firstWeekday) / 7) !== weekIndex) return false;
      if (!isCount(day.count) || !isCount(day.level) || day.level > 4) return false;
      if ((day.count === 0) !== (day.level === 0)) return false;
      total += day.count;
      index++;
    }
  }
  return index === expectedDays && total === value.totalContributions;
}
