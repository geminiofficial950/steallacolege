"use client";
// Course details page. Compact breadcrumb, course code + training type + title, the course image,
// a sticky card on the right with price / Enquiry / course facts, and the tabs in a white card.
// On phones and the iPhone Duo everything is one column: course information first, then the fee card.
// Styles: scss/layout/_course-detail.scss (classes start with cd-).
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import ContentImage from "@/components/common/ContentImage";
import Overview from "./Overview";
import Sidebar from "./Sidebar";
import Curriculum from "./Curriculum";
import Instructors from "./Instructors";
import ApplicationProcess from "./ApplicationProcess";
import { CourseCrumbs, CourseHead } from "./CourseHead";
import { getOpeningCourse } from "@/lib/openingCourse";

import course_details_img1 from "@/assets/img/courses/courses_details.jpg";
import HeaderOne from "@/layouts/headers/HeaderOne";
import FooterOne from "./../../../layouts/footers/FooterOne";

const defaultTabTitle: string[] = ["Overview", "Units", "Entry Requirement"];
const topicCategories = new Set([
  "Technology and AI",
  "Professional Development",
  "Business",
  "Mental Health",
  "Cyber and AI Safety",
]);

const CourseDetailsArea = ({ single_course }: any) => {
  const [activeTab, setActiveTab] = useState(0);

  // Sliding white pill behind the active tab: measured from the active button, then moved with a CSS
  // transform, so switching tabs glides instead of jumping. Until it is measured (first paint) the
  // active button keeps its own white background.
  const tabsRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);

  const measurePill = () => {
    const btn = tabsRef.current?.querySelector<HTMLButtonElement>(`#tab-${activeTab}`);
    if (btn) setPill({ x: btn.offsetLeft, w: btn.offsetWidth });
  };

  // runs before paint, so the pill is already under the new tab when the change shows
  useLayoutEffect(measurePill, [activeTab]);

  // re-measure when the tab row changes size (fonts loading, rotating the iPhone Duo, opening it)
  useEffect(() => {
    const row = tabsRef.current;
    if (!row) return;
    const ro = new ResizeObserver(() => measurePill());
    ro.observe(row);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  // on narrow screens the row scrolls sideways: keep the chosen tab in view (scrolls only the row,
  // never the page)
  useEffect(() => {
    const row = tabsRef.current;
    const btn = row?.querySelector<HTMLButtonElement>(`#tab-${activeTab}`);
    if (!row || !btn || row.scrollWidth <= row.clientWidth) return;
    const left = btn.offsetLeft - 8;
    const right = btn.offsetLeft + btn.offsetWidth + 8 - row.clientWidth;
    if (left < row.scrollLeft) row.scrollTo({ left, behavior: "smooth" });
    else if (right > row.scrollLeft) row.scrollTo({ left: right, behavior: "smooth" });
  }, [activeTab]);

  // WCAG 2.1.1: inactive tabs are out of the Tab order (tabIndex -1), so arrow keys / Home / End move
  // between tabs, as in the standard ARIA tabs pattern
  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number, count: number) => {
    const keys: Record<string, number> = {
      ArrowRight: (index + 1) % count,
      ArrowLeft: (index - 1 + count) % count,
      Home: 0,
      End: count - 1,
    };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const next = keys[e.key];
    setActiveTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  const courseId = single_course?.courseId;
  const course = single_course?.course; // full course document from MongoDB
  const isNationallyRecognised =
    single_course?.certification === "Nationally Recognised Training";
  const isContentOnlyCourse =
    courseId === "masterclass-mental-health-sentio-framework-45-mins";
  const tabTitle = isContentOnlyCourse
    ? ["Overview"]
    : topicCategories.has(single_course?.category)
      ? ["Overview", "Topics", "Entry Requirement"]
      : defaultTabTitle;

  const title: string = single_course?.title || "";
  const category: string = (single_course?.category || "").trim();
  // came from the /courses list: the photo that was clicked stays under the large one until that has
  // loaded, so it never blinks (empty on the server and after a reload)
  const opening = getOpeningCourse(courseId);

  const panels = [
    <Overview key="overview" course={course} />,
    <Curriculum key="curriculum" course={course} />,
    <Instructors key="entry" course={course} />,
  ];

  return (
    <>
      <HeaderOne />
      <section className="cd-page">
        <div className="container">
          <CourseCrumbs title={title} />

          <div className="cd-layout">
            <CourseHead title={title} category={category} />

            <div className="cd-media">
              {opening && (
                <ContentImage
                  src={opening.thumb}
                  alt=""
                  className="cd-media__quick"
                  placeholder="empty"
                  loading="eager"
                  sizes="300px"
                />
              )}
              <ContentImage
                src={single_course?.courseimage || single_course?.thumb || course_details_img1}
                alt={title || "Course image"}
                sizes="(max-width: 991px) 100vw, 860px"
                placeholder={opening ? "empty" : undefined}
                priority
              />
            </div>

            <div className="cd-main">
              {tabTitle.length > 1 && (
                <div
                  ref={tabsRef}
                  className={`cd-tabs${pill ? " has-pill" : ""}`}
                  role="tablist"
                  aria-label="Course information"
                >
                  {pill && (
                    <span
                      className="cd-tabs__pill"
                      aria-hidden="true"
                      style={{ width: pill.w, transform: `translateX(${pill.x}px)` }}
                    />
                  )}
                  {tabTitle.map((tab, index) => {
                    const isActive = activeTab === index;
                    return (
                      <button
                        key={tab}
                        className={`cd-tab${isActive ? " is-active" : ""}`}
                        onClick={() => setActiveTab(index)}
                        onKeyDown={(e) => handleTabKeyDown(e, index, tabTitle.length)}
                        role="tab"
                        aria-selected={isActive}
                        aria-controls={`panel-${index}`}
                        id={`tab-${index}`}
                        tabIndex={isActive ? 0 : -1}
                        type="button"
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>
              )}

              {tabTitle.map((tab, index) => (
                <div
                  key={tab}
                  className="cd-panel"
                  id={`panel-${index}`}
                  role="tabpanel"
                  aria-labelledby={tabTitle.length > 1 ? `tab-${index}` : undefined}
                  aria-label={tabTitle.length > 1 ? undefined : tab}
                  hidden={activeTab !== index}
                >
                  {panels[index]}
                </div>
              ))}
            </div>

            {/* after the information in the page order (phones read it second); on desktop the grid
                places it in the right-hand column */}
            <Sidebar course={course} />
          </div>
        </div>
      </section>
      {isNationallyRecognised && <ApplicationProcess />}
      <FooterOne />
    </>
  );
};

export default CourseDetailsArea;
