import FooterOne from '@/layouts/footers/FooterOne'
import HeaderOne from '@/layouts/headers/HeaderOne'
import StudentReviewArea from './StudentReviewArea'

const StudentReview = () => {
   return (
      <>
         <HeaderOne />
         <main id="main-content" tabIndex={-1} className="main-area fix">
            <StudentReviewArea />
         </main>
         <FooterOne />
      </>
   )
}

export default StudentReview
