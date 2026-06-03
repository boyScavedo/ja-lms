# Domain Concepts

## Course

A directory under `/vault/courses/[slug]/` containing:
- `course.json`: `{ title, description, totalXP, icon, tags }`
- `lessons/[slug].md`: markdown with YAML frontmatter

## Lesson Frontmatter

```yaml
---
title: "Lesson Title"
description: "One-line description"
xpReward: 100
order: 1
prerequisites: ["other-course/lesson-slug"]  # optional
expectedOutput: "What the learner should see/produce"
---
```

## XP Diminishing Returns

| Attempts before pass | XP multiplier |
|---|---|
| 0 (first try) | 100% |
| 1 | 80% |
| 2 | 60% |
| 3 | 40% |
| 4+ | 20% (floor) |

## Quiz

- 3–5 multiple-choice questions per lesson
- Stored in frontmatter as `quiz` array OR generated inline in markdown
- Must score ≥ 60% to unlock "It Worked / It Failed" check
- Quiz score saved to `quiz_attempts` table

## Streak

- Daily streak: consecutive days with at least 1 lesson completed
- Tracked via `users.lastActiveDate` — if gap > 1 day, streak resets
- Displayed on dashboard

## Lesson States

- `locked`: prerequisites not met
- `available`: unlocked, not started
- `in_progress`: started but not completed
- `completed`: passed the check
