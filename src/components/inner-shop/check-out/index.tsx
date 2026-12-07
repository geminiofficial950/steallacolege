import HeaderOne from "@/layouts/headers/HeaderOne"
import CheckOutArea from "./CheckOutArea"
import BreadcrumbOne from "@/components/common/breadcrumb/BreadcrumbOne"
import FooterOne from "@/layouts/footers/FooterOne"

const CheckOut = () => {
   return (
      <>
         <HeaderOne />
         <main id="main-content" tabIndex={-1} className="main-area fix">
            <BreadcrumbOne title="check-out" sub_title="check-out" />
            <CheckOutArea />
         </main>
         <FooterOne />
      </>
   )
}

export default CheckOut
