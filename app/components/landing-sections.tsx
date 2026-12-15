import { Link } from "react-router";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Layers,
  ListChecks,
  User,
  Users,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "~/components/ui/card";
import { CourseImage } from "~/components/course-image";
import type {
  CatalogueStats,
  FeaturedCourse,
} from "~/modules/landing-page/index.server";

function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`;
}

export function LandingHero({
  stats,
  spotlight,
  signedIn,
}: {
  stats: CatalogueStats;
  spotlight: FeaturedCourse | undefined;
  signedIn: boolean;
}) {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--color-primary)_0%,transparent_55%)] opacity-[0.07]"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-6 py-20 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-7">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            {plural(stats.courses, "course", "courses")} ·{" "}
            {plural(stats.lessons, "lesson", "lessons")}, all self-paced
          </p>
          <h1 className="mt-6 text-5xl font-bold tracking-tight text-balance sm:text-6xl lg:text-7xl">
            Learn to code,
            <br />
            <span className="text-muted-foreground">at your own pace.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Structured courses built by experienced instructors. Track your
            progress, take quizzes, and build real-world skills.
          </p>
          <HeroActions signedIn={signedIn} />
        </div>
        {spotlight && (
          <div className="hidden lg:col-span-5 lg:block">
            <SpotlightCard course={spotlight} />
          </div>
        )}
      </div>
    </section>
  );
}

const sellingPoints = [
  "Learn on your schedule",
  "Quizzes to check your understanding",
  "Progress saved as you go",
];

function HeroActions({ signedIn }: { signedIn: boolean }) {
  return (
    <>
      <div className="mt-10 flex flex-wrap items-center gap-3">
        <Button asChild size="lg">
          <Link to="/courses">
            Browse Courses
            <ArrowRight className="ml-2 size-4" />
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          {signedIn ? (
            <Link to="/dashboard">Go to your dashboard</Link>
          ) : (
            <Link to="/signup">Create a free account</Link>
          )}
        </Button>
      </div>
      <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
        {sellingPoints.map((point) => (
          <li key={point} className="flex items-center gap-2">
            <CheckCircle2 className="size-4 text-emerald-500" />
            {point}
          </li>
        ))}
      </ul>
    </>
  );
}

function SpotlightCard({ course }: { course: FeaturedCourse }) {
  return (
    <Link to={`/courses/${course.slug}`} className="group relative block">
      <div
        aria-hidden
        className="absolute inset-0 translate-x-4 translate-y-4 rotate-2 rounded-xl border border-border bg-muted"
      />
      <Card className="relative overflow-hidden pt-0 shadow-xl transition-transform group-hover:-translate-y-1">
        <CourseImage
          src={course.coverImageUrl}
          alt={course.title}
          className="aspect-video w-full object-cover"
        />
        <CardHeader>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            New · {course.categoryName}
          </p>
          <h2 className="text-lg font-semibold leading-snug group-hover:text-primary">
            {course.title}
          </h2>
        </CardHeader>
        <CardFooter className="flex items-center justify-between text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <User className="size-4" />
            {course.instructorName}
          </span>
          <span className="flex items-center gap-1.5">
            <BookOpen className="size-4" />
            {plural(course.lessonCount, "lesson", "lessons")}
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}

export function LandingStats({ stats }: { stats: CatalogueStats }) {
  const tiles = [
    { icon: BookOpen, value: stats.courses, label: "Published courses" },
    {
      icon: ListChecks,
      value: stats.lessons,
      label: "Lessons to work through",
    },
    { icon: Users, value: stats.instructors, label: "Instructors teaching" },
    { icon: Layers, value: stats.categories, label: "Topics covered" },
  ];

  return (
    <section className="border-y border-border bg-muted/50">
      <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-y-8 px-6 py-12 lg:grid-cols-4">
        {tiles.map(({ icon: Icon, value, label }) => (
          <div
            key={label}
            className="flex items-start gap-4 border-border pr-4 lg:border-l lg:pl-6 lg:first:border-l-0 lg:first:pl-0"
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Icon className="size-5 text-primary" />
            </div>
            <div>
              <dd className="text-3xl font-bold tracking-tight">{value}</dd>
              <dt className="text-sm text-muted-foreground">{label}</dt>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function LandingFeaturedCourses({
  courses,
}: {
  courses: FeaturedCourse[];
}) {
  if (courses.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
            Fresh on Cadence
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">
            Newest courses
          </h2>
        </div>
        <Button asChild variant="outline">
          <Link to="/courses">
            View all courses
            <ArrowRight className="ml-2 size-4" />
          </Link>
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <FeaturedCourseCard key={course.id} course={course} />
        ))}
      </div>
    </section>
  );
}

function FeaturedCourseCard({ course }: { course: FeaturedCourse }) {
  return (
    <Link to={`/courses/${course.slug}`} className="group">
      <Card className="h-full overflow-hidden pt-0 transition-shadow group-hover:shadow-md">
        <CourseImage
          src={course.coverImageUrl}
          alt={course.title}
          className="aspect-video w-full object-cover"
        />
        <CardHeader>
          <p className="text-xs font-medium text-muted-foreground">
            {course.categoryName}
          </p>
          <h3 className="font-semibold leading-snug group-hover:text-primary">
            {course.title}
          </h3>
        </CardHeader>
        <CardContent>
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {course.description}
          </p>
        </CardContent>
        <CardFooter className="mt-auto flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <User className="size-3" />
            {course.instructorName}
          </span>
          <span className="flex items-center gap-1">
            <BookOpen className="size-3" />
            {plural(course.lessonCount, "lesson", "lessons")}
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}

const steps = [
  {
    icon: GraduationCap,
    title: "Pick a course",
    body: "Browse by topic and read what each course covers before you enrol.",
  },
  {
    icon: ListChecks,
    title: "Work lesson by lesson",
    body: "Short lessons grouped into modules, with quizzes to check you've got it.",
  },
  {
    icon: CheckCircle2,
    title: "Pick up where you left off",
    body: "Your progress is saved as you go, so you can learn in whatever time you have.",
  },
];

export function LandingHowItWorks() {
  return (
    <section className="border-t border-border bg-muted/30">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
            How it works
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">
            Built for learning in the gaps of a busy week.
          </h2>
        </div>
        <ol className="grid gap-8 sm:grid-cols-3 lg:col-span-8">
          {steps.map(({ icon: Icon, title, body }, index) => (
            <li key={title}>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-muted-foreground">
                  0{index + 1}
                </span>
                <Icon className="size-5 text-primary" />
              </div>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function LandingFooter({ signedIn }: { signedIn: boolean }) {
  const links = signedIn
    ? [
        { to: "/courses", label: "Courses" },
        { to: "/dashboard", label: "Dashboard" },
      ]
    : [
        { to: "/courses", label: "Courses" },
        { to: "/login", label: "Log In" },
        { to: "/signup", label: "Sign Up" },
      ];

  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link to="/" className="text-lg font-bold tracking-tight">
            Cadence
          </Link>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            Structured, self-paced courses for developers.
          </p>
        </div>
        <nav className="flex gap-6 text-sm text-muted-foreground">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
