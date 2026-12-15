import { and, countDistinct, desc, eq, inArray, sql } from "drizzle-orm";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import * as schema from "~/db/schema";
import { CourseStatus } from "~/db/schema";

export type Db = BetterSQLite3Database<typeof schema>;

export const FEATURED_COURSE_LIMIT = 3;

export type FeaturedCourse = {
  id: number;
  title: string;
  slug: string;
  description: string;
  coverImageUrl: string | null;
  instructorName: string;
  categoryName: string;
  lessonCount: number;
};

export type CatalogueStats = {
  courses: number;
  lessons: number;
  instructors: number;
  categories: number;
};

export type LandingPage = {
  featuredCourses: FeaturedCourse[];
  stats: CatalogueStats;
};

const published = eq(schema.courses.status, CourseStatus.Published);

export function getLandingPage(db: Db): LandingPage {
  return {
    featuredCourses: getFeaturedCourses(db),
    stats: getCatalogueStats(db),
  };
}

function getFeaturedCourses(db: Db): FeaturedCourse[] {
  const rows = db
    .select({
      id: schema.courses.id,
      title: schema.courses.title,
      slug: schema.courses.slug,
      description: schema.courses.description,
      coverImageUrl: schema.courses.coverImageUrl,
      instructorName: schema.users.name,
      categoryName: schema.categories.name,
    })
    .from(schema.courses)
    .innerJoin(schema.users, eq(schema.courses.instructorId, schema.users.id))
    .innerJoin(
      schema.categories,
      eq(schema.courses.categoryId, schema.categories.id)
    )
    .where(published)
    // The id breaks ties between courses created in the same millisecond.
    .orderBy(desc(schema.courses.createdAt), desc(schema.courses.id))
    .limit(FEATURED_COURSE_LIMIT)
    .all();

  const lessonCounts = countLessonsByCourse(
    db,
    rows.map((row) => row.id)
  );

  return rows.map((row) => ({
    ...row,
    lessonCount: lessonCounts.get(row.id) ?? 0,
  }));
}

function countLessonsByCourse(db: Db, courseIds: number[]) {
  const rows = db
    .select({
      courseId: schema.modules.courseId,
      count: sql<number>`count(*)`,
    })
    .from(schema.lessons)
    .innerJoin(schema.modules, eq(schema.lessons.moduleId, schema.modules.id))
    .where(inArray(schema.modules.courseId, courseIds))
    .groupBy(schema.modules.courseId)
    .all();

  return new Map(rows.map((row) => [row.courseId, row.count]));
}

function getCatalogueStats(db: Db): CatalogueStats {
  const courseStats = db
    .select({
      courses: countDistinct(schema.courses.id),
      instructors: countDistinct(schema.courses.instructorId),
      categories: countDistinct(schema.courses.categoryId),
    })
    .from(schema.courses)
    .where(published)
    .get();

  const lessonStats = db
    .select({ lessons: sql<number>`count(*)` })
    .from(schema.lessons)
    .innerJoin(schema.modules, eq(schema.lessons.moduleId, schema.modules.id))
    .innerJoin(
      schema.courses,
      and(eq(schema.modules.courseId, schema.courses.id), published)
    )
    .get();

  return {
    courses: courseStats?.courses ?? 0,
    instructors: courseStats?.instructors ?? 0,
    categories: courseStats?.categories ?? 0,
    lessons: lessonStats?.lessons ?? 0,
  };
}
