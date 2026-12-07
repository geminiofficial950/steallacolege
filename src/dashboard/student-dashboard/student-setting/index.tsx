import FooterOne from '@/layouts/footers/FooterOne'
import HeaderOne from '@/layouts/headers/HeaderOne'
import StudentSettingArea from './StudentSettingArea'

const StudentSetting = () => {
   return (
      <>
         <HeaderOne />
         <main id="main-content" tabIndex={-1} className="main-area fix">
            <StudentSettingArea />
         </main>
         <FooterOne />
      </>
   )
}

export default StudentSetting

