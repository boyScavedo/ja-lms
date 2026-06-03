# Skill: add-lesson

Add a new lesson markdown file to an existing vault course.

## Steps

1. Read the course's existing lessons to determine next `order` number
2. Create `/vault/courses/[course-slug]/lessons/[lesson-slug].md` with:
   - Full YAML frontmatter (title, description, xpReward, order, prerequisites, expectedOutput)
   - Structured markdown: intro, concept explanation, code examples, hands-on exercise
   - 3–5 quiz questions in frontmatter `quiz` array
   - References section at bottom with real article/video links
3. Update `course.json` if `totalXP` changes

## Frontmatter Template

```yaml
---
title: ""
description: ""
xpReward: 100
order: N
prerequisites: []
expectedOutput: ""
quiz:
  - question: ""
    options: ["A", "B", "C", "D"]
    answer: 0
  - question: ""
    options: ["A", "B", "C", "D"]
    answer: 1
---
```
