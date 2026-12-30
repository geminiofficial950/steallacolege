import FooterOne from "@/layouts/footers/FooterOne"
import HeaderOne from "@/layouts/headers/HeaderOne"
import CourseArea from "./CourseArea"

// the page header (title + breadcrumb) is part of CourseArea, so it can sit tight above the filters
const Course = () => {
   return (
      <>
         <HeaderOne />
         <main id="main-content" tabIndex={-1} className="main-area fix cc-page">
            <CourseArea />
         </main>
         <FooterOne />
      </>
   )
}

export default Course
