import HeaderOne from "@/layouts/headers/HeaderOne"
import FooterOne from "@/layouts/footers/FooterOne"
import BreadcrumbOne from "@/components/common/breadcrumb/BreadcrumbOne"
import BlogArea from "./BlogArea"

const Blog = () => {
   return (
      <>
         <HeaderOne />
         <main id="main-content" tabIndex={-1} className="main-area fix">
            <BreadcrumbOne title="News and Blogs" sub_title="Blogs" />
            <BlogArea style_1={false} />
         </main>
         <FooterOne />
      </>
   )
}

export default Blog

