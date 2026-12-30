"use client";
// Loading screen of the course details page, in the page's own layout. When the visitor came from the
// /courses list the real title and photo are already here (lib/openingCourse.ts), so the photo has a
// place to land straight away; otherwise, and for everything else, soft placeholder bars.
import { usePathname } from "next/navigation";
import ContentImage from "@/components/common/ContentImage";
import HeaderOne from "@/layouts/headers/HeaderOne";
import { getOpeningCourse } from "@/lib/openingCourse";
import { CourseCrumbs, CourseHead } from "./CourseHead";

const Bar = ({ w, h = 14, mb = 12 }: { w: string | number; h?: number; mb?: number }) => (
  <span className="sk sk-bar" style={{ width: w, height: h, marginBottom: mb }} />
);

const CourseDetailsLoading = () => {
  const id = usePathname()?.split("/")[2];
  const course = getOpeningCourse(id ? decodeURIComponent(id) : null);
  const full = course?.courseimage || course?.thumb;
  const ratio = full && typeof full === "object" && full.width && full.height ? `${full.width} / ${full.height}` : "16 / 9";

  return (
    <>
      <HeaderOne />
      <section className="cd-page" aria-busy="true" style={{ minHeight: "100vh" }}>
        <span className="visually-hidden" role="status">
          Loading course
        </span>
        <div className="container">
          {course ? <CourseCrumbs title={course.title} /> : <Bar w={180} mb={16} />}
          <div className="cd-layout">
            {course ? (
              <CourseHead title={course.title} category={course.category.trim()} />
            ) : (
              <div className="cd-head">
                <Bar w={240} h={20} mb={10} />
                <Bar w="70%" h={38} mb={0} />
              </div>
            )}

            <div className="cd-media" style={{ aspectRatio: ratio }}>
              {course ? (
                <ContentImage
                  src={course.thumb}
                  alt=""
                  className="cd-media__quick"
                  placeholder="empty"
                  loading="eager"
                  sizes="300px"
                />
              ) : (
                <span className="sk" style={{ display: "block", height: "100%" }} />
              )}
            </div>

            <div className="cd-main" aria-hidden="true">
              <span className="sk" style={{ display: "block", width: 330, maxWidth: "100%", height: 48, borderRadius: 999, marginBottom: 14 }} />
              <div className="cd-panel">
                <Bar w="35%" h={20} mb={18} />
                {["100%", "96%", "72%", "100%", "88%", "54%"].map((w, i) => (
                  <Bar key={i} w={w} />
                ))}
              </div>
            </div>

            <div className="cd-aside" aria-hidden="true">
              <div className="cd-card">
                <Bar w={80} />
                <Bar w={150} h={34} mb={18} />
                <span className="sk" style={{ display: "block", height: 50, borderRadius: 999, marginBottom: 20 }} />
                {["100%", "100%", "100%"].map((w, i) => (
                  <Bar key={i} w={w} h={16} mb={18} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default CourseDetailsLoading;
