// The course someone just clicked in the /courses list. The details page and its loading screen use
// it to show the title and photo at once, in their final place, while the rest is still on its way.
// Lives in memory only: empty on the server and after a reload.
import type { CourseCard } from "@/types/content";

let opening: CourseCard | null = null;

export const setOpeningCourse = (course: CourseCard) => {
  opening = course;
};

export const getOpeningCourse = (courseId?: string | null) =>
  opening && opening.courseId === courseId ? opening : null;
