import FooterOne from '@/layouts/footers/FooterOne'
import HeaderOne from '@/layouts/headers/HeaderOne'
import InstructorEnrolledCourseArea from '../instructor-enrolled-courses/InstructorEnrolledCourseArea'

const InstructorCourses = () => {
   return (
      <>
         <HeaderOne />
         <main id="main-content" tabIndex={-1} className="main-area fix">
            <InstructorEnrolledCourseArea style={true} />
         </main>
         <FooterOne />
      </>
   )
}

export default InstructorCourses
