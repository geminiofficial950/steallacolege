import FooterOne from '@/layouts/footers/FooterOne'
import HeaderOne from '@/layouts/headers/HeaderOne'
import InstructorAnnouncementArea from './InstructorAnnouncementArea'

const InstructorAnnouncement = () => {
   return (
      <>
         <HeaderOne />
         <main id="main-content" tabIndex={-1} className="main-area fix">
            <InstructorAnnouncementArea />
         </main>
         <FooterOne />
      </>
   )
}

export default InstructorAnnouncement
