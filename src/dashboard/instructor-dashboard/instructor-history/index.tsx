import FooterOne from '@/layouts/footers/FooterOne'
import HeaderOne from '@/layouts/headers/HeaderOne'
import InstructorHistoryArea from './InstructorHistoryArea'

const InstructorHistory = () => {
   return (
      <>
         <HeaderOne />
         <main id="main-content" tabIndex={-1} className="main-area fix">
            <InstructorHistoryArea />
         </main>
         <FooterOne />
      </>
   )
}

export default InstructorHistory
