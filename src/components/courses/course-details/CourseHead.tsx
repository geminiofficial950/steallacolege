// Breadcrumb and title block of the course details page, shared with its loading screen so that
// nothing moves when the page replaces it.
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { isNationallyRecognisedCategory, splitCourseTitle } from "@/lib/courseFormat";

export const CourseCrumbs = ({ title }: { title: string }) => (
  <nav className="cd-crumbs" aria-label="Breadcrumb">
    <Link href="/">Home</Link>
    <ChevronRight aria-hidden="true" />
    <Link href="/courses">Courses</Link>
    <ChevronRight aria-hidden="true" />
    <span aria-current="page">{splitCourseTitle(title).name}</span>
  </nav>
);

export const CourseHead = ({ title, category }: { title: string; category: string }) => {
  const { code, name } = splitCourseTitle(title);
  const nrt = isNationallyRecognisedCategory(category);
  return (
    <header className="cd-head">
      <p className="cd-eyebrow">
        {code && <span className="cd-eyebrow__code">{code}</span>}
        <span className={`cd-eyebrow__type ${nrt ? "is-nrt" : "is-na"}`}>
          {nrt ? "Nationally Recognised Training" : "Non Accredited Training"}
        </span>
        {category && (
          <Link href="/courses" className="cd-eyebrow__cat">
            {category}
          </Link>
        )}
      </p>
      <h1 className="cd-title" aria-label={title || undefined}>
        {name}
      </h1>
    </header>
  );
};
