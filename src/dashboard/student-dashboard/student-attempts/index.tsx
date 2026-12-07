import FooterOne from '@/layouts/footers/FooterOne'
import HeaderOne from '@/layouts/headers/HeaderOne'
import StudentAttemptsArea from './StudentAttemptsArea'

const StudentAttempts = () => {
   return (
      <>
         <HeaderOne />
         <main id="main-content" tabIndex={-1} className="main-area fix">
            <StudentAttemptsArea />
         </main>
         <FooterOne />
      </>
   )
}

export default StudentAttempts

