"use client";
// One course in the /courses list. On a mouse the card leans a few degrees towards the pointer and
// the photo drifts the other way, so it reads as a layer above the card; both are springs, so they
// follow and settle instead of snapping. Touch, list view and "less motion" visitors get a flat card.
import { memo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { Award, BookOpen, Clock } from "lucide-react";
import ContentImage from "@/components/common/ContentImage";
import { formatPrice, isNationallyRecognisedCategory, splitCourseTitle } from "@/lib/courseFormat";
import { setOpeningCourse } from "@/lib/openingCourse";
import { runViewTransition, supportsViewTransition, waitForDom } from "@/lib/viewTransition";
import type { CourseCard as CourseCardData } from "@/types/content";

const MASTERCLASS_ID = "masterclass-mental-health-sentio-framework-45-mins";
const TILT = 5; // degrees at the card's edge
const SPRING = { stiffness: 220, damping: 24, mass: 0.7 };

interface Props {
  item: CourseCardData;
  list: boolean;
  calm: boolean; // visitor asked for less motion
}

const CourseCard = ({ item, list, calm }: Props) => {
  const router = useRouter();
  const mediaRef = useRef<HTMLDivElement>(null);

  const rotateX = useSpring(useMotionValue(0), SPRING);
  const rotateY = useSpring(useMotionValue(0), SPRING);
  const photoX = useSpring(useMotionValue(0), SPRING);
  const photoY = useSpring(useMotionValue(0), SPRING);
  const photoScale = useSpring(useMotionValue(1), SPRING);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (calm || e.pointerType !== "mouse") return;
    photoScale.set(1.06);
    if (list) return;
    // measured on the flat wrapper, so the lean itself never feeds back into the numbers
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    rotateY.set(px * 2 * TILT);
    rotateX.set(py * -2 * TILT);
    photoX.set(px * -12);
    photoY.set(py * -6);
  };

  const settle = () => {
    rotateX.set(0);
    rotateY.set(0);
    photoX.set(0);
    photoY.set(0);
    photoScale.set(1);
  };

  const price = formatPrice(item.price);
  const href = `/course-details/${item.id}`;
  const { code, name } = splitCourseTitle(item.title);
  // category is the fallback, so a recognised course with no certification saved is never mislabelled
  const nrt =
    item.certification === "Nationally Recognised Training" ||
    isNationallyRecognisedCategory(item.category);

  // plain click: the photo flies into its place on the details page. New-tab clicks, browsers without
  // view transitions and "less motion" visitors get the normal link.
  const open = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setOpeningCourse(item);
    const media = mediaRef.current;
    if (calm || !media || !supportsViewTransition()) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    media.style.viewTransitionName = "course-photo";
    runViewTransition(
      "vt-course",
      async () => {
        router.push(href);
        await waitForDom(() => !!document.querySelector(".cd-media img"), 900);
      },
      () => {
        media.style.viewTransitionName = "";
      },
    );
  };

  return (
    <div className="cc-stage" onPointerMove={onPointerMove} onPointerLeave={settle}>
      <motion.article
        className="cc-card"
        style={{ rotateX, rotateY }}
        whileTap={calm ? undefined : { scale: 0.985 }}
      >
        <div className="cc-card__media" ref={mediaRef}>
          <motion.div className="cc-card__photo" style={{ x: photoX, y: photoY, scale: photoScale }}>
            <ContentImage
              src={item.thumb}
              alt=""
              width={913}
              height={514}
              loading="lazy"
              sizes={
                list
                  ? "(max-width: 575px) calc(100vw - 32px), 300px"
                  : "(max-width: 575px) calc(100vw - 32px), (max-width: 991px) 45vw, (max-width: 1199px) 30vw, 300px"
              }
              style={
                item.id === MASTERCLASS_ID
                  ? { height: "100%", objectFit: "contain", background: "#fff" }
                  : undefined
              }
            />
          </motion.div>
        </div>
        <div className="cc-card__body">
          <p className="cc-card__eyebrow">
            {code && <span className="cc-card__code">{code}</span>}
            <span className={`cc-card__type ${nrt ? "is-nrt" : "is-na"}`}>
              {nrt ? <Award aria-hidden="true" /> : <BookOpen aria-hidden="true" />}
              {nrt ? "Nationally Recognised" : "Non Accredited"}
            </span>
          </p>
          <h2 className="cc-card__title">
            {/* screen readers still hear the full title, code included */}
            <Link href={href} aria-label={item.title} onClick={open}>
              {name}
            </Link>
          </h2>
          <p className="cc-card__category">{item.category.trim()}</p>
          <div className="cc-card__foot">
            {item.duration && (
              <span className="cc-card__meta">
                <Clock aria-hidden="true" />
                {item.duration}
              </span>
            )}
            {price && <span className={`cc-card__price${price.length > 22 ? " is-long" : ""}`}>{price}</span>}
          </div>
        </div>
      </motion.article>
    </div>
  );
};

export default memo(CourseCard);
