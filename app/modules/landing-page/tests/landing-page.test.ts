import { describe, it, expect, beforeEach } from "vitest";
import { createTestDb, seedBaseData, type TestDb } from "~/test/setup";
import * as schema from "~/db/schema";
import { CourseStatus, UserRole } from "~/db/schema";
import { markdown } from "~/lib/text";
import { createLandingPage, FEATURED_COURSE_LIMIT } from "../index.server";

let db: TestDb;
let base: ReturnType<typeof seedBaseData>;

beforeEach(() => {
  db = createTestDb();
  base = seedBaseData(db);
});

function landing() {
  return createLandingPage(db).get();
}

// ─── Fixtures ───
// The landing page only reads, and no service writes these tables, so rows go
// in directly. Kept in one place so a schema change touches only this block.

let counter = 0;

function addInstructor(name: string) {
  counter += 1;
  return db
    .insert(schema.users)
    .values({
      name,
      email: `instructor-${counter}@example.com`,
      role: UserRole.Instructor,
    })
    .returning()
    .get();
}

function addCategory(name: string) {
  counter += 1;
  return db
    .insert(schema.categories)
    .values({ name, slug: `category-${counter}` })
    .returning()
    .get();
}

function addCourse(
  title: string,
  {
    status = CourseStatus.Published,
    createdAt = "2026-01-01T00:00:00.000Z",
    instructorId = base.instructor.id,
    categoryId = base.category.id,
  }: {
    status?: CourseStatus;
    createdAt?: string;
    instructorId?: number;
    categoryId?: number;
  } = {}
) {
  counter += 1;
  return db
    .insert(schema.courses)
    .values({
      title,
      slug: `course-${counter}`,
      description: `${title} description`,
      salesCopy: markdown(title),
      instructorId,
      categoryId,
      status,
      createdAt,
    })
    .returning()
    .get();
}

function addLessons(courseId: number, lessonsPerModule: number[]) {
  lessonsPerModule.forEach((lessonCount, moduleIndex) => {
    const module = db
      .insert(schema.modules)
      .values({
        courseId,
        title: `Module ${moduleIndex}`,
        position: moduleIndex,
      })
      .returning()
      .get();
    for (let position = 0; position < lessonCount; position++) {
      db.insert(schema.lessons)
        .values({ moduleId: module.id, title: `Lesson ${position}`, position })
        .run();
    }
  });
}

// ─── Featured courses ───

describe("featured courses", () => {
  it("shows the newest published courses first, at most three", () => {
    addCourse("Oldest", { createdAt: "2030-02-01T00:00:00.000Z" });
    addCourse("Newest", { createdAt: "2030-05-01T00:00:00.000Z" });
    addCourse("Middle", { createdAt: "2030-03-01T00:00:00.000Z" });
    addCourse("Second", { createdAt: "2030-04-01T00:00:00.000Z" });

    const titles = landing().featuredCourses.map((course) => course.title);

    expect(FEATURED_COURSE_LIMIT).toBe(3);
    expect(titles).toEqual(["Newest", "Second", "Middle"]);
  });

  it("leaves out courses that are not published", () => {
    addCourse("Draft", {
      status: CourseStatus.Draft,
      createdAt: "2030-01-01T00:00:00.000Z",
    });
    addCourse("Archived", {
      status: CourseStatus.Archived,
      createdAt: "2030-01-01T00:00:00.000Z",
    });

    const titles = landing().featuredCourses.map((course) => course.title);

    expect(titles).toEqual(["Test Course"]);
  });

  it("breaks a tie on creation time by showing the later course first", () => {
    const first = addCourse("First", { createdAt: "2030-06-01T00:00:00.000Z" });
    const second = addCourse("Second", {
      createdAt: "2030-06-01T00:00:00.000Z",
    });

    const ids = landing().featuredCourses.map((course) => course.id);

    expect(ids.slice(0, 2)).toEqual([second.id, first.id]);
  });

  it("names the instructor and category of each course", () => {
    const instructor = addInstructor("Ada Lovelace");
    const category = addCategory("Mathematics");
    const course = addCourse("Engines", {
      instructorId: instructor.id,
      categoryId: category.id,
      createdAt: "2030-01-01T00:00:00.000Z",
    });

    const [featured] = landing().featuredCourses;

    expect(featured).toEqual({
      id: course.id,
      title: "Engines",
      slug: course.slug,
      description: "Engines description",
      coverImageUrl: null,
      instructorName: "Ada Lovelace",
      categoryName: "Mathematics",
      lessonCount: 0,
    });
  });

  it("counts every lesson across each course's modules", () => {
    const course = addCourse("Big", { createdAt: "2030-01-01T00:00:00.000Z" });
    addLessons(course.id, [2, 3]);
    addLessons(base.course.id, [1]);

    const counts = landing().featuredCourses.map((c) => [
      c.title,
      c.lessonCount,
    ]);

    expect(counts).toEqual([
      ["Big", 5],
      ["Test Course", 1],
    ]);
  });

  it("is empty when nothing is published", () => {
    const empty = createLandingPage(createTestDb()).get();

    expect(empty.featuredCourses).toEqual([]);
  });
});

// ─── Catalogue stats ───

describe("catalogue stats", () => {
  it("counts published courses, their lessons, instructors and categories", () => {
    const instructor = addInstructor("Grace Hopper");
    const category = addCategory("Compilers");
    const second = addCourse("Second", {
      instructorId: instructor.id,
      categoryId: category.id,
    });
    const third = addCourse("Third");
    addLessons(base.course.id, [2]);
    addLessons(second.id, [1, 1]);
    addLessons(third.id, [4]);

    expect(landing().stats).toEqual({
      courses: 3,
      lessons: 8,
      instructors: 2,
      categories: 2,
    });
  });

  it("counts every published course, not only the featured ones", () => {
    for (let i = 0; i < 60; i++) addCourse(`Course ${i}`);

    expect(landing().stats.courses).toBe(61);
  });

  it("ignores drafts and archived courses, and everything in them", () => {
    const instructor = addInstructor("Draft Writer");
    const category = addCategory("Unreleased");
    const draft = addCourse("Draft", {
      status: CourseStatus.Draft,
      instructorId: instructor.id,
      categoryId: category.id,
    });
    const archived = addCourse("Archived", {
      status: CourseStatus.Archived,
      instructorId: instructor.id,
      categoryId: category.id,
    });
    addLessons(draft.id, [5]);
    addLessons(archived.id, [5]);
    addLessons(base.course.id, [1]);

    expect(landing().stats).toEqual({
      courses: 1,
      lessons: 1,
      instructors: 1,
      categories: 1,
    });
  });

  it("is all zeroes for an empty catalogue", () => {
    const empty = createLandingPage(createTestDb()).get();

    expect(empty.stats).toEqual({
      courses: 0,
      lessons: 0,
      instructors: 0,
      categories: 0,
    });
  });
});
