"use client";
import Image from "next/image";
import ContentImage from "@/components/common/ContentImage";
import Link from "next/link";
import { useState } from "react";
import Overview from "./Overview";
import Sidebar from "./Sidebar";
import Curriculum from "./Curriculum";
import Instructors from "./Instructors";
import ApplicationProcess from "./ApplicationProcess";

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

  const handleTabClick = (index: number) => {
    setActiveTab(index);
  };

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

  return (
    <>
      <HeaderOne />
      <section className="courses__details-area section-py-120">
        <div
          className="container course-details-container"
          style={{ maxWidth: "1400px", paddingLeft: "0px" }}
        >
          <div className="row">
            <div className="col-xl-8 col-lg-8">
              <div className="courses__details-thumb">
                <ContentImage
                  src={
                    single_course?.courseimage ||
                    single_course?.thumb ||
                    course_details_img1
                  }
                  alt={single_course?.title || "Course image"}
                  style={{ width: "100%", height: "auto", objectFit: "cover" }}
                  sizes="(max-width: 991px) 100vw, 66vw"
                  priority
                />
              </div>
              <div className="courses__details-content">
                <ul className="courses__item-meta list-wrap">
                  <li className="courses__item-tag">
                    <Link href="/courses">{single_course?.category}</Link>
                  </li>
                </ul>
                <h2
                  className="title"
                  style={
                    isContentOnlyCourse
                      ? { color: "#1e1c4a" }
                      : undefined
                  }
                >
                  {single_course?.title
                    ? single_course.title
                    : "Resolving Conflicts Between Designers And Engineers"}
                </h2>

                <ul className="nav nav-tabs" id="myTab" role="tablist">
                  {tabTitle.map((tab, index) => {
                    const isActive = activeTab === index;

                    return (
                      <li key={index} className="nav-item" role="presentation">
                        <button
                          className={`nav-link ${isActive ? "active" : ""}`}
                          onClick={() => handleTabClick(index)}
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
                      </li>
                    );
                  })}
                </ul>
                <div className="tab-content" id="myTabContent">
                  <div
                    className={`tab-pane fade ${activeTab === 0 ? "show active" : ""}`}
                    id="panel-0"
                    role="tabpanel"
                    aria-labelledby="tab-0"
                  >
                    <Overview course={course} />
                  </div>
                  <div
                    className={`tab-pane fade ${activeTab === 1 ? "show active" : ""}`}
                    id="panel-1"
                    role="tabpanel"
                    aria-labelledby="tab-1"
                  >
                    <Curriculum course={course} />
                  </div>
                  <div
                    className={`tab-pane fade ${activeTab === 2 ? "show active" : ""}`}
                    id="panel-2"
                    role="tabpanel"
                    aria-labelledby="tab-2"
                  >
                    <Instructors course={course} />
                  </div>
                </div>
              </div>
            </div>
            <Sidebar course={course} />
          </div>
        </div>

        <style jsx>{`
          @media (max-width: 767.98px) {
            .course-details-container {
              padding-left: 12px !important;
              padding-right: 12px !important;
              max-width: 100% !important;
            }

            .courses__details-area .row {
              margin-left: 0 !important;
              margin-right: 0 !important;
            }

            .courses__details-area .col-xl-8,
            .courses__details-area .col-lg-8 {
              padding-left: 8px !important;
              padding-right: 8px !important;
              max-width: 100%;
            }

            .courses__details-content .title {
              font-size: 22px;
              line-height: 1.35;
              overflow-wrap: anywhere;
            }

            .courses__details-thumb :global(img) {
              max-width: 100%;
              min-height: 0 !important;
              height: auto !important;
              object-fit: contain !important;
            }
          }
        `}</style>
      </section>
      {isNationallyRecognised && <ApplicationProcess />}
      <FooterOne />
    </>
  );
};

export default CourseDetailsArea;
