import fs from "fs";
import path from "path";
import matter from "gray-matter";

const VAULT_PATH = path.join(process.cwd(), "vault", "courses");

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number; // index of correct option
}

export interface LessonFrontmatter {
  title: string;
  description: string;
  xpReward: number;
  order: number;
  prerequisites: string[]; // "courseSlug/lessonSlug" format
  expectedOutput: string;
  quiz: QuizQuestion[];
}

export interface Lesson {
  slug: string;
  courseSlug: string;
  frontmatter: LessonFrontmatter;
  content: string; // raw markdown (no frontmatter)
}

export interface CourseJson {
  title: string;
  description: string;
  totalXP: number;
  icon: string;
  tags: string[];
}

export interface Course {
  slug: string;
  meta: CourseJson;
  lessons: Lesson[];
}

function parseCourseJson(filePath: string): CourseJson {
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as CourseJson;
}

function parseLesson(filePath: string, courseSlug: string): Lesson {
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);
  const slug = path.basename(filePath, ".md");

  const frontmatter: LessonFrontmatter = {
    title: data.title ?? slug,
    description: data.description ?? "",
    xpReward: Number(data.xpReward ?? 100),
    order: Number(data.order ?? 0),
    prerequisites: Array.isArray(data.prerequisites) ? data.prerequisites : [],
    expectedOutput: data.expectedOutput ?? "",
    quiz: Array.isArray(data.quiz) ? data.quiz : [],
  };

  return { slug, courseSlug, frontmatter, content };
}

export function getCourses(): Course[] {
  if (!fs.existsSync(VAULT_PATH)) return [];

  const courseDirs = fs
    .readdirSync(VAULT_PATH, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);

  const courses: Course[] = [];

  for (const courseSlug of courseDirs) {
    const courseDir = path.join(VAULT_PATH, courseSlug);
    const courseJsonPath = path.join(courseDir, "course.json");
    const lessonsDir = path.join(courseDir, "lessons");

    if (!fs.existsSync(courseJsonPath)) continue;

    const meta = parseCourseJson(courseJsonPath);

    const lessons: Lesson[] = [];
    if (fs.existsSync(lessonsDir)) {
      const files = fs
        .readdirSync(lessonsDir)
        .filter((f) => f.endsWith(".md"))
        .sort();

      for (const file of files) {
        const lesson = parseLesson(path.join(lessonsDir, file), courseSlug);
        lessons.push(lesson);
      }
    }

    lessons.sort((a, b) => a.frontmatter.order - b.frontmatter.order);
    courses.push({ slug: courseSlug, meta, lessons });
  }

  return courses;
}

export function getCourse(slug: string): Course | null {
  const courses = getCourses();
  return courses.find((c) => c.slug === slug) ?? null;
}

export function getLesson(courseSlug: string, lessonSlug: string): Lesson | null {
  const course = getCourse(courseSlug);
  if (!course) return null;
  return course.lessons.find((l) => l.slug === lessonSlug) ?? null;
}
