import BrandOne from "@/components/common/brands/BrandOne";
import Banner from "./Banner";
import About from "./About";
import CourseArea from "./CourseArea";
import Newsletter from "./Newsletter";
import Instructor from "./Instructor";
import Counter from "./Counter";
import FaqArea from "./FaqArea";
import Features from "./Features";
import Gallery from "./Gallery";
import FeaturesTwo from "./FeaturesTwo";
import InstructorTwo from "./InstructorTwo";
import Blog from "./Blog";
import FooterOne from "@/layouts/footers/FooterOne";
import HeaderOne from "@/layouts/headers/HeaderOne";
import Categories from "./Categories";
import Reviews from "./Reviews";
import { isChristmasOn } from "@/config/seasonal";
import ChristmasLayer from "@/components/seasonal/ChristmasLayer";

const HomeOne = () => {
  // Christmas switch from .env (CHRISTMAS=true) — see src/config/seasonal.ts
  const christmas = isChristmasOn();

  return (
    <>
      {/* Santa's sleigh runs across the navbar, behind the menu text (Lottie) */}
      <HeaderOne christmas={christmas} />
      <main className="main-area fix home-one-compact">
        <Banner />
        <BrandOne compact />
        {/* <Categories /> */}
        <Gallery />
        {/* homepage: "Skip to main content" jumps straight to the courses, past the banners */}
        <div id="main-content" tabIndex={-1}>
          <CourseArea />
        </div>
        <Newsletter />
        <About />
        {/* <Instructor /> */}
        <Counter />
        {/* Add id here */}
        <div id="faqArea">
          <FaqArea />
        </div>
        <Features />
        <InstructorTwo />
        <FeaturesTwo />
        <Blog />
        {/* <Reviews /> */}
      </main>
      <FooterOne />
      {/* snow + drifting mist (three.js) and the Christmas tree in the newsletter band (Lottie) */}
      {christmas && <ChristmasLayer part="effects" />}
    </>
  );
};

export default HomeOne;
