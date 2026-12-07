import FooterOne from '@/layouts/footers/FooterOne'
import HeaderOne from '@/layouts/headers/HeaderOne'
import React from 'react'
import CurrentStudentOne from './CurrentStudentOne'

const CurrentStudent = () => {
  return (
     <>
         <HeaderOne />
         <main id="main-content" tabIndex={-1} className="main-area fix">
          
            <CurrentStudentOne />
         </main>
         <FooterOne />
      </>
  )
}

export default CurrentStudent