import HeaderOne from "@/layouts/headers/HeaderOne"
import FooterOne from "@/layouts/footers/FooterOne"
// import BreadcrumbOne from "@/components/common/breadcrumb/BreadcrumbOne"
import Grouptraining from "./Grouptraining"

const FundingArea = () => {
   return (
      <>
         <HeaderOne />
         <main id="main-content" tabIndex={-1} className="main-area fix">
            {/* <BreadcrumbOne title="Contact With Us" sub_title="Contact" /> */}
            {/* <ContactArea /> */}
            <Grouptraining/>
         </main>
         <FooterOne />
      </>
   )
}

export default FundingArea

