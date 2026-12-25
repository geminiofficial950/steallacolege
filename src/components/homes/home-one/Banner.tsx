"use client";
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide, useSwiper, useSwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { Autoplay, EffectCreative, Pagination } from "swiper/modules";
import BtnArrow from "@/svg/BtnArrow";
import { openAccessibilityPanel, useStopMotion } from "@/components/accessibility/a11yPrefs";
import { Accessibility as AccessibilityIcon } from "lucide-react";

import banner_shape_3 from "@/assets/img/banner/banner_shape01.svg";
import banner_vr_person from "@/assets/img/banner/banner_vr_person.png";

const AI_LEARNING_IMAGES = [
  {
    src: "/assets/ai/nurse.png",
    alt: "Nurse learning AI-assisted healthcare skills",
  },
  {
    src: "/assets/ai/student.png",
    alt: "Student building practical AI skills",
  },
  {
    src: "/assets/ai/teacher.png",
    alt: "Teacher integrating AI in the classroom",
  },
  {
    src: "/assets/ai/truck%20driver.png",
    alt: "Truck driver using AI technology on the road",
  },
  {
    src: "/assets/ai/trade.png",
    alt: "Trades professional using AI tools",
  },
] as const;

const AI_IMAGE_WIDTH = 1875;
const AI_IMAGE_HEIGHT = 1250;

const AI_PERKS = [
  { label: "Industry-focused training" },
  { label: "Learn by doing real projects" },
  { label: "Stay ahead in your career" },
  { label: "AI skills for the real world" },
] as const;

const AiCenterGallery = () => (
  <div className="ai-center-slide__gallery">
    {AI_LEARNING_IMAGES.map((img, index) => (
      <Image
        key={img.src}
        src={img.src}
        alt={img.alt}
        width={AI_IMAGE_WIDTH}
        height={AI_IMAGE_HEIGHT}
        sizes="(max-width: 767px) 22vw, 200px"
        className="ai-center-slide__image"
        loading={index < 2 ? "eager" : "lazy"}
        priority={index === 0}
      />
    ))}
  </div>
);

const NEW_BANNER_SLIDES = [
  {
    key: "mental-health",
    titleBefore: "Sentio Framework :",
    titleHighlight: "Mental Health",
    text: "Learn how to recognise support and respond with confidence practical mental health training for workplaces communities and care settings.",
    image: "/assets/bannerImages/mental%20health%20without%20text.png",
    imageWidth: 1125,
    imageHeight: 1000,
    alt: "Mental health support and wellbeing training",
    authors: [
      {
        name: "Sofia Reyes",
        image: "/assets/img/others/testi_author02.png",
      },
      {
        name: "Noah Blake",
        image: "/assets/img/courses/course_author08.png",
      },
    ],
  },
  {
    key: "disability",
    titleBefore: "Get Job Ready for a Career That",
    titleHighlight: "Matters",
    text: "Study nationally recognised courses in Aged Care, Disability, Leisure & Health and gain practical skills for rewarding careers in Australia’s growing care and community sectors.",
    image: "/assets/bannerImages/disability%20withut%20text.png",
    imageWidth: 1125,
    imageHeight: 1000,
    alt: "Disability support and inclusive care training",
    authors: [
      {
        name: "Amina Patel",
        image: "/assets/img/others/testi_author01.png",
      },
      {
        name: "David Cole",
        image: "/assets/img/courses/course_author06.png",
      },
    ],
  },
  {
    key: "ai-learning",
    titleBefore: "From tradies to teachers, nurses and small business owners",
    titleHighlight: "Innovate.",
    text: "learn how to use AI in your everyday work and life. Start with practical AI tools and build your skills all the way to advanced automation and AI agents.",
    image: AI_LEARNING_IMAGES[0].src,
    images: AI_LEARNING_IMAGES,
    imageWidth: AI_IMAGE_WIDTH,
    imageHeight: AI_IMAGE_HEIGHT,
    alt: AI_LEARNING_IMAGES[0].alt,
    authors: [
      {
        name: "Priya Sharma",
        image: "/assets/img/courses/course_author03.png",
      },
      {
        name: "James Chen",
        image: "/assets/img/courses/course_author05.png",
      },
    ],
  },
] as const;

const VIDEO_EMBED_SRC =
  "https://player.cloudinary.com/embed/?cloud_name=xttgh7x6&public_id=WhatsApp_Video_2026-08-03_at_12.39.06_PM_vjqn5r&player[muted]=true&player[autoplay]=true&player[loop]=true&player[controls]=false&player[controlslist]=nodownload&player[controlsList]=nodownload";

const BOTTOM_VIDEO_EMBED_SRC =
  "https://player.cloudinary.com/embed/?cloud_name=xttgh7x6&public_id=WhatsApp_Video_2026-08-03_at_12.39.06_PM_2_lfo5x8&player[muted]=true&player[autoplay]=true&player[loop]=true&player[controls]=false&player[controlslist]=nodownload&player[controlsList]=nodownload";

type BannerSlideTransform = {
  translate: [string, number, number];
  scale: number;
  opacity: number;
};

// Desktop: the previous and next banners sit as small preview cards right beside the active one.
// A card is the whole banner scaled to PEEK_SCALE (PEEK_SCALE_WIDE on ≥1800px monitors); PEEK_GAP is the space between it and the active
// banner (both as % of the banner width). Advancing moves everything left: the outgoing banner shrinks
// into the left card, the right card grows into the centre.
// Slides further away stay stacked (opaque) behind the cards, so only one card shows per side.
// Mobile: no cards — next enters from the right, outgoing exits left, neighbours hidden.
// Below this width the slider runs in "mobile" mode (one banner at a time). From 768px up —
// tablets and the iPhone Duo's large inner display included — it uses the laptop-style layout
// with the previous/next banners peeking in on the left and right.
const BANNER_MOBILE_QUERY = "(max-width: 767.98px)";
// Laptop/desktop: CSS lays every slide out at the Educate slide's height. On tablet widths
// (768–991px) slides stack differently and some are taller, so lock to the tallest instead.
const BANNER_TABLET_QUERY = "(min-width: 768px) and (max-width: 991.98px)";
const PEEK_SCALE = 0.5;
// Big desktop monitors: the side cards a little larger (slightly zoomed in)
const BANNER_WIDE_QUERY = "(min-width: 1800px)";
const PEEK_SCALE_WIDE = 0.62;
const PEEK_GAP = 2;
// card centre offset, so its inner edge stays PEEK_GAP away from the active banner at any scale
const peekOffset = (scale: number) => 50 + PEEK_GAP + (scale * 100) / 2;

const getBannerCreativeEffect = (isMobile: boolean, isWide = false) => {
  const scale = isWide ? PEEK_SCALE_WIDE : PEEK_SCALE;
  const peek = (x: number): BannerSlideTransform => ({ translate: [`${x}%`, 0, 0], scale, opacity: 1 });
  const hidden = (x: number): BannerSlideTransform => ({ translate: [`${x}%`, 0, 0], scale: 1, opacity: 0 });
  return isMobile
    ? { limitProgress: 1, prev: hidden(-115), next: hidden(115) }
    : // limitProgress 2: a banner two steps away scales to 0 and moves further out, so when a banner
      // slides into the left card the one that was there shrinks away instead of staying stacked
      // underneath it (and the next card grows in on the right instead of popping in)
      { limitProgress: 2, prev: peek(-peekOffset(scale)), next: peek(peekOffset(scale)) };
};

const BANNER_DEFAULT_DELAY_MS = 3000;
const BANNER_DEFAULT_COUNTDOWN_START = BANNER_DEFAULT_DELAY_MS / 1000;
const STUDENT_BENEFITS_SLIDE_INDEX = 0; // College Sorted slide (first)
const STUDENT_BENEFITS_COUNTDOWN_START = 7;
const BANNER_TRANSITION_SPEED_MS = 900;

const getBannerCountdownStart = (swiper?: SwiperType | null) =>
  swiper?.realIndex === STUDENT_BENEFITS_SLIDE_INDEX
    ? STUDENT_BENEFITS_COUNTDOWN_START
    : BANNER_DEFAULT_COUNTDOWN_START;

const blockVideoActions = (e: React.SyntheticEvent) => {
  e.preventDefault();
  e.stopPropagation();
};

const BannerVideoFrame: React.FC<{ title: string; src?: string }> = ({
  title,
  src = VIDEO_EMBED_SRC,
}) => {
  const { isActive } = useSwiperSlide();

  return (
    <div
      className="banner-video-card__frame"
      onContextMenu={blockVideoActions}
      onDragStart={blockVideoActions}
    >
      {isActive ? (
        <iframe
          src={src}
          title={title}
          width={640}
          height={360}
          allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
          style={{ pointerEvents: "none" }}
          tabIndex={-1}
        />
      ) : null}
      <div
        className="banner-video-card__shield"
        onContextMenu={blockVideoActions}
        onDragStart={blockVideoActions}
        aria-hidden="true"
      />
    </div>
  );
};

// Slide (last): the website's accessibility features and how to use them. Built on the same
// creative-slide base as the Disability / Mental Health banners (title, text, button, grid), so it
// sits with them. One moment: the photo, with the real "Skip to main content" button the site shows
// after Tab. Keycaps are the signature, used only in the steps. Photo: Pexels (free licence).
// Styles: globals.css → "Accessibility slide".
const A11Y_STEPS = [
  { key: "Tab", text: "Shows a Skip to main content link, then moves through every link and button" },
  { key: "icon", text: "The accessibility button in the menu opens larger text, contrast and more" },
  { key: "Esc", text: "Closes any menu or pop-up" },
] as const;

const AccessibilitySlide = () => (
  <div className="banner-slide creative-slide creative-slide--a11y">
    <div className="creative-slide__copy">
      <p className="a11y-slide__label">
        <AccessibilityIcon aria-hidden="true" /> Accessibility
      </p>
      <h3 className="creative-slide__title">
        A website <span>everyone</span> can&nbsp;use
      </h3>
      <p>Built to the WCAG 2.0 AA standard, so you can use it with a keyboard, a screen reader or larger text</p>

      <ol className="a11y-slide__steps" aria-label="How to use the accessibility features">
        {A11Y_STEPS.map(({ key, text }) => (
          <li key={key}>
            {key === "icon" ? (
              <span className="a11y-slide__key" aria-label="Accessibility button">
                <AccessibilityIcon aria-hidden="true" />
              </span>
            ) : (
              <kbd className="a11y-slide__key">{key}</kbd>
            )}
            <span>{text}</span>
          </li>
        ))}
      </ol>

      <div className="creative-slide__actions a11y-slide__actions">
        <button type="button" className="creative-slide__cta" onClick={openAccessibilityPanel}>
          Open accessibility options <BtnArrow />
        </button>
        <Link href="/accessibility" className="a11y-slide__link">
          Read our statement
        </Link>
      </div>
    </div>

    <div className="a11y-slide__visual" aria-hidden="true">
      <div className="a11y-slide__photo">
        <Image
          src="/assets/bannerImages/accessibility-wheelchair-laptop.jpg"
          alt=""
          width={640}
          height={800}
          sizes="(max-width: 991px) 80vw, 34vw"
          loading="eager" /* small (69KB): ready before the slide arrives, so no empty frame */
        />
      </div>
      {/* what the site really shows after Tab: the skip link with its focus ring */}
      <div className="a11y-slide__skip">
        <kbd className="a11y-slide__key a11y-slide__key--pressed">Tab</kbd>
        <span className="a11y-slide__skip-link">Skip to main content</span>
      </div>
    </div>
  </div>
);

type HeroStyleSlideProps = {
  slideKey: string;
  titleBefore: string;
  titleHighlight: string;
  text: string;
  image: string;
  images?: readonly { src: string; alt: string }[];
  imageWidth: number;
  imageHeight: number;
  alt: string;
  authors: readonly { name: string; image: string }[];
  onEnquire: () => void;
};

const HeroStyleSlide: React.FC<HeroStyleSlideProps> = ({
  slideKey,
  titleBefore,
  titleHighlight,
  text,
  image,
  images,
  imageWidth,
  imageHeight,
  alt,
  authors,
  onEnquire,
}) => {
  const categoryHref =
    slideKey === "mental-health"
      ? "/courses?category_id=PSODFCSD"
      : slideKey === "disability"
        ? "/courses?category_id=CSAGEING,CSLEISURE,CSFOOD,CSFIRSTAID"
        : null;

  if (slideKey === "ai-learning") {
    return (
      <div className="banner-slide ai-center-slide">
        <div className="ai-center-slide__copy">
          <span className="ai-center-slide__kicker">
            Artificial Intelligence (AI) for everyone
          </span>
          <h3>
            <span className="ai-center-slide__hook">
              from Tradies to Teachers
            </span>
            <span className="ai-center-slide__subline">
              nurses and small business owners
            </span>
          </h3>
          <p>{text}</p>
          <Link
            href="/courses?category_id=CSTECHNOLOGY"
            className="ai-center-slide__cta"
          >
            Explore AI training <BtnArrow />
          </Link>
        </div>

        <ul className="ai-center-slide__perks">
          {AI_PERKS.map(({ label }) => (
            <li key={label}>
              <span className="ai-center-slide__perk-icon" aria-hidden="true" />
              <span>{label}</span>
            </li>
          ))}
        </ul>

        <div className="ai-center-slide__visual">
          <span
            className="ai-center-slide__spark ai-center-slide__spark--one"
            aria-hidden="true"
          />
          <span
            className="ai-center-slide__spark ai-center-slide__spark--two"
            aria-hidden="true"
          />

          <AiCenterGallery />
        </div>
      </div>
    );
  }

  return (
    <div className={`banner-slide creative-slide creative-slide--${slideKey}`}>
      <span className="creative-slide__orb creative-slide__orb--one" />
      <span className="creative-slide__orb creative-slide__orb--two" />
      <span className="creative-slide__grid" aria-hidden="true" />

      <div className="creative-slide__copy">
        <h3 className="creative-slide__title">
          {titleBefore} <span>{titleHighlight}</span>
        </h3>
        <p>{text}</p>
        <div className="creative-slide__actions">
          {categoryHref ? (
            <Link href={categoryHref} className="creative-slide__cta">
              Explore training <BtnArrow />
            </Link>
          ) : (
            <button
              type="button"
              className="creative-slide__cta"
              onClick={onEnquire}
            >
              Explore training <BtnArrow />
            </button>
          )}
        </div>
      </div>

      <div className="creative-slide__visual">
        <div className="creative-slide__image-card">
          <Image
            src={image}
            alt={alt}
            width={imageWidth}
            height={imageHeight}
            sizes="(max-width: 991px) 92vw, 52vw"
            className="creative-slide__image"
            loading="lazy"
          />
        </div>
        {slideKey === "disability" ? (
          <>
            <span className="creative-slide__float-card creative-slide__float-card--top">
              Person-centred
            </span>
            <span className="creative-slide__float-card creative-slide__float-card--mid creative-slide__float-card--main">
              NDIS
            </span>
            <span className="creative-slide__float-card creative-slide__float-card--bottom">
              Aged care
            </span>
            <span className="creative-slide__float-card creative-slide__float-card--leisure">
              Leisure
            </span>
            <span className="creative-slide__float-card creative-slide__float-card--health">
              Health
            </span>
          </>
        ) : (
          <>
            <span className="creative-slide__float-card creative-slide__float-card--top">
              {slideKey === "ai-learning"
                ? "AI + Human insight"
                : "Build confidence"}
            </span>
            <span className="creative-slide__float-card creative-slide__float-card--bottom">
              {slideKey === "ai-learning"
                ? "Live projects"
                : "Practical support"}
            </span>
          </>
        )}
      </div>
    </div>
  );
};

const GOOGLE_WORKSPACE_ICONS = [
  { src: "/assets/google-workspace-icons/sheets.svg", alt: "Google Sheets" },
  { src: "/assets/google-workspace-icons/drive.svg", alt: "Google Drive" },
  { src: "/assets/google-workspace-icons/docs.svg", alt: "Google Docs" },
  {
    src: "/assets/google-workspace-icons/calendar.svg",
    alt: "Google Calendar",
  },
  { src: "/assets/google-workspace-icons/slides.svg", alt: "Google Slides" },
  { src: "/assets/google-workspace-icons/meet.svg", alt: "Google Meet" },
] as const;

const GoogleProgramSlide = () => (
  <div className="banner-slide google-program-slide">
    <div className="google-program-slide__grid">
      <div className="google-program-slide__content">
        <p
          className="google-program-slide__eyebrow"
          aria-label="Google Program"
        >
          <span
            className="google-program-slide__brand-google"
            aria-hidden="true"
          >
            <span>G</span>
            <span>o</span>
            <span>o</span>
            <span>g</span>
            <span>l</span>
            <span>e</span>
          </span>
          <span className="google-program-slide__brand-program">Program</span>
        </p>

        <h3 className="google-program-slide__title">
          A flexible and secure{" "}
          <span className="google-program-slide__highlight">
            foundation for{" "}
            <span className="google-program-slide__verified-wrap">
              learners
              <span className="google-program-slide__verified" aria-hidden="true">
                ✓
              </span>
            </span>
          </span>
        </h3>

        <p className="google-program-slide__desc">
          <strong>Starting from 1st December.</strong> A suite of secure and
          easy-to-use tools, with AI-driven features to create more personalized
          and engaging learning experiences provided at no cost.
        </p>

        <div className="google-program-slide__tools">
          <div
            className="google-program-slide__icons"
            aria-label="Google Workspace tools"
          >
            {GOOGLE_WORKSPACE_ICONS.map((icon) => (
              <span key={icon.alt}>
                <Image src={icon.src} alt={icon.alt} width={48} height={48} />
              </span>
            ))}
          </div>
          <p className="google-program-slide__coming-soon">Coming Soon</p>
        </div>
      </div>

      <div className="google-program-slide__visual">
        <div
          className="google-program-slide__arch google-program-slide__arch--shadow"
          aria-hidden="true"
        />
        <div className="google-program-slide__arch google-program-slide__arch--photo">
          <Image
            src="/googleprogram.png"
            alt="Student with learning materials"
            width={1875}
            height={1250}
            sizes="(max-width: 991px) 90vw, 42vw"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  </div>
);

const EDUCATE_EXCEL_PEERS = [
  {
    name: "Sophia Carter",
    image: "/assets/img/others/testi_author02.png",
  },
  {
    name: "Michael Jones",
    image: "/assets/img/others/testi_author01.png",
  },
] as const;

const EducateExcelSlide: React.FC<{ onEnquire: () => void }> = ({
  onEnquire,
}) => (
  <div className="banner-slide educate-excel-slide">
    <div className="educate-excel-slide__grid">
      <div className="educate-excel-slide__copy">
        <h3 className="educate-excel-slide__title">
          Educate. Evaluate.{" "}
          <span className="educate-excel-slide__title-highlight">Excel.</span>
        </h3>

        <p className="educate-excel-slide__desc">
          Trusted by thousands of individuals and businesses for practical,
          industry relevant learning from micro learning, short online courses
          to nationally recognised programs.
        </p>

        <button
          type="button"
          className="educate-excel-slide__cta"
          onClick={onEnquire}
        >
          Enquire Now <BtnArrow />
        </button>
      </div>

      <div className="educate-excel-slide__visual">
        <span className="educate-excel-slide__x-pattern" aria-hidden="true" />

        <svg
          className="educate-excel-slide__blue-arrow"
          viewBox="0 0 220 260"
          aria-hidden="true"
        >
          <path
            className="educate-excel-slide__blue-arrow-shadow"
            d="M48 238 L168 78 L198 98 L78 258 Z"
          />
          <path
            className="educate-excel-slide__blue-arrow-body"
            d="M28 220 L148 60 L188 88 L68 248 Z"
          />
          <path
            className="educate-excel-slide__blue-arrow-head"
            d="M118 28 L208 78 L168 118 L148 60 Z"
          />
        </svg>

        <svg
          className="educate-excel-slide__yellow-arrow"
          viewBox="0 0 160 90"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M8 72 C42 58, 58 28, 92 24 C118 21, 132 34, 148 18"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M132 8 L152 16 L138 32"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="educate-excel-slide__peers" aria-label="Learners">
          {EDUCATE_EXCEL_PEERS.map((peer) => (
            <div key={peer.name} className="educate-excel-slide__peer">
              <Image
                src={peer.image}
                alt=""
                width={36}
                height={36}
                className="educate-excel-slide__peer-avatar"
              />
              <span>{peer.name}</span>
            </div>
          ))}
        </div>

        <div className="educate-excel-slide__photo">
          <Image
            src="/banner_img.webp"
            alt="Student learning on a laptop"
            width={419}
            height={460}
            sizes="(max-width: 991px) 78vw, 38vw"
            className="educate-excel-slide__image"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  </div>
);

// x / w: the character's part of the 1920px wide photo; each video covers just that part.
// phoneSrc: the same video at two thirds of the size, which is all a phone screen can show. A phone has to
// play all three at once, and the full size ones ask nearly everything its video chip can do.
const COLLEGE_SORTED_ZONES = [
  {
    key: "left",
    label: "Animate left student",
    x: 0,
    w: 636,
    src: "/assets/bannerImages/college-sorted-v4/zone-left.mp4",
    phoneSrc: "/assets/bannerImages/college-sorted-v4/zone-left-phone.mp4",
  },
  {
    key: "center",
    label: "Animate center student",
    x: 636,
    w: 616,
    src: "/assets/bannerImages/college-sorted-v4/zone-center.mp4",
    phoneSrc: "/assets/bannerImages/college-sorted-v4/zone-center-phone.mp4",
  },
  {
    key: "right",
    label: "Animate right student",
    x: 1252,
    w: 668,
    src: "/assets/bannerImages/college-sorted-v4/zone-right.mp4",
    phoneSrc: "/assets/bannerImages/college-sorted-v4/zone-right-phone.mp4",
  },
] as const;

const STUDENT_BENEFIT_LOGOS = Array.from({ length: 7 }, (_, index) => ({
  src: `/logo${index + 1}.webp`,
  alt: `Student benefit logo ${index + 1}`,
}));

const MOBILE_STUDENT_BENEFIT_LOGOS = [8, 9].map((logoNumber) => ({
  src: `/logo${logoNumber}.webp`,
  alt: `Student benefit logo ${logoNumber}`,
}));

type CollegeSortedZoneKey = (typeof COLLEGE_SORTED_ZONES)[number]["key"];

const COLLEGE_SORTED_ZONE_KEYS = COLLEGE_SORTED_ZONES.map((z) => z.key);

/** Start each next character almost immediately so the bucket animation feels direct. */
const COLLEGE_SORTED_STAGGER_MS = 120;
const COLLEGE_SORTED_RESTART_MS = 1200;
/** How long a character takes to fade in or out over the photo (same as the transition in _banner.scss). */
const COLLEGE_SORTED_FADE_MS = 300;
/** How long a video must run without stopping before visitors see it for the first time. */
const COLLEGE_SORTED_STEADY_MS = 800;
/** ...but never longer than this after it first ran: on a busy computer a small stop beats no movement at all. */
const COLLEGE_SORTED_LONGEST_WAIT_MS = 2000;
/** Phones and tablets: here the browser starts the videos itself, see the <video> tags below. */
const COLLEGE_SORTED_PHONE_QUERY = "(max-width: 767.98px)";
const COLLEGE_SORTED_HANDHELD_QUERY = "(max-width: 991.98px)";

type ZonePlayState = "idle" | "playing" | "held";

// sizes="100vw" keeps desktop sharp while letting small screens download a smaller
// candidate than the 1920px original.
const { props: collegeSortedBaseImgProps } = getImageProps({
  src: "/assets/bannerImages/college-sorted-v3/complete.jpg",
  alt: "",
  width: 1920,
  height: 1080,
  sizes: "100vw",
  quality: 75,
});

const CollegeSortedSlide = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<
    Partial<Record<CollegeSortedZoneKey, HTMLVideoElement | null>>
  >({});
  const zoneStateRef = useRef<Record<CollegeSortedZoneKey, ZonePlayState>>({
    left: "idle",
    center: "idle",
    right: "idle",
  });
  const rewindTimersRef = useRef<Partial<Record<CollegeSortedZoneKey, number>>>(
    {},
  );
  // videos that have shown they run without stopping (see the "First time" effect below)
  const steadyRef = useRef<Partial<Record<CollegeSortedZoneKey, boolean>>>({});
  // false while the banner is scrolled out of view: the videos rest until it is back
  const onScreenRef = useRef(true);
  const staggerTimersRef = useRef<number[]>([]);
  const restartTimerRef = useRef<number | null>(null);
  const userControlRef = useRef(false);
  const isActiveRef = useRef(false);
  const [activeZone, setActiveZone] = useState<CollegeSortedZoneKey | null>(
    null,
  );
  const { isActive } = useSwiperSlide();
  const swiper = useSwiper();

  isActiveRef.current = isActive;

  const clearStaggerTimers = useCallback(() => {
    staggerTimersRef.current.forEach((id) => window.clearTimeout(id));
    staggerTimersRef.current = [];
    if (restartTimerRef.current != null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  }, []);

  const showVideo = useCallback((zoneKey: CollegeSortedZoneKey) => {
    if (zoneStateRef.current[zoneKey] === "playing")
      videoRefs.current[zoneKey]?.setAttribute("data-playing", "");
  }, []);

  /** Computers get their video here; phones and tablets have theirs from the <source> tags. */
  const giveSource = useCallback((zoneKey: CollegeSortedZoneKey) => {
    const video = videoRefs.current[zoneKey];
    if (!video || video.src) return;
    if (window.matchMedia(COLLEGE_SORTED_HANDHELD_QUERY).matches) return;
    video.src = COLLEGE_SORTED_ZONES.find((zone) => zone.key === zoneKey)!.src;
  }, []);

  /** Run a character's video; it fades in over the photo. */
  const runVideo = useCallback(
    (zoneKey: CollegeSortedZoneKey) => {
      const video = videoRefs.current[zoneKey];
      // out of view: the observer below starts it when the banner is back
      if (!video || !onScreenRef.current) return;
      giveSource(zoneKey);
      video
        .play()
        .then(() => {
          if (steadyRef.current[zoneKey]) showVideo(zoneKey);
        })
        .catch(() => undefined);
    },
    [giveSource, showVideo],
  );

  /** Back to the photo: the character fades out, then its video rewinds unseen. */
  const restZone = useCallback(
    (zoneKey: CollegeSortedZoneKey) => {
      zoneStateRef.current[zoneKey] = "idle";
      const video = videoRefs.current[zoneKey];
      if (!video) return;
      video.removeAttribute("data-playing");
      window.clearTimeout(rewindTimersRef.current[zoneKey]);
      rewindTimersRef.current[zoneKey] = window.setTimeout(() => {
        rewindTimersRef.current[zoneKey] = undefined;
        video.pause();
        if (video.currentTime) video.currentTime = 0;
        // chosen again in the meantime: start over
        if (zoneStateRef.current[zoneKey] === "playing") runVideo(zoneKey);
      }, COLLEGE_SORTED_FADE_MS);
    },
    [runVideo],
  );

  const pauseToBase = useCallback(() => {
    clearStaggerTimers();
    COLLEGE_SORTED_ZONE_KEYS.forEach(restZone);
    setActiveZone(null);
  }, [clearStaggerTimers, restZone]);

  /** A character that is already moving carries on from where it is; a resting one starts. */
  const playZone = useCallback(
    (zoneKey: CollegeSortedZoneKey) => {
      const video = videoRefs.current[zoneKey];
      if (!video) return;

      setActiveZone(zoneKey);
      swiper?.autoplay?.stop();
      video.muted = true;
      zoneStateRef.current[zoneKey] = "playing";
      // just finished: it is fading to the photo and starts over right after that (see restZone)
      if (video.ended && rewindTimersRef.current[zoneKey]) return;
      window.clearTimeout(rewindTimersRef.current[zoneKey]);
      rewindTimersRef.current[zoneKey] = undefined;
      runVideo(zoneKey);
    },
    [runVideo, swiper],
  );

  const playZoneRef = useRef(playZone);
  playZoneRef.current = playZone;
  const swiperInstanceRef = useRef(swiper);
  swiperInstanceRef.current = swiper;

  const startAutoCycle = useCallback(() => {
    if (!isActiveRef.current || userControlRef.current) return;
    clearStaggerTimers();
    swiper?.autoplay?.stop();

    const delays: Record<CollegeSortedZoneKey, number> = {
      left: 0,
      center: COLLEGE_SORTED_STAGGER_MS,
      right: COLLEGE_SORTED_STAGGER_MS * 2,
    };

    for (const key of COLLEGE_SORTED_ZONE_KEYS) {
      const id = window.setTimeout(() => {
        if (!isActiveRef.current || userControlRef.current) return;
        playZoneRef.current(key);
      }, delays[key]);
      staggerTimersRef.current.push(id);
    }
  }, [clearStaggerTimers, swiper]);

  const releaseUserControl = useCallback(() => {
    userControlRef.current = false;
    if (isActiveRef.current) startAutoCycle();
    else {
      pauseToBase();
      swiper?.autoplay?.start();
    }
  }, [pauseToBase, startAutoCycle, swiper]);

  const takeUserControl = useCallback(
    (zoneKey: CollegeSortedZoneKey) => {
      userControlRef.current = true;
      clearStaggerTimers();

      // Only the chosen character moves; the others go back to the photo.
      for (const key of COLLEGE_SORTED_ZONE_KEYS) {
        if (key !== zoneKey) restZone(key);
      }
      playZone(zoneKey);
    },
    [clearStaggerTimers, playZone, restZone],
  );

  useEffect(() => {
    const onEnded = (zoneKey: CollegeSortedZoneKey) => () => {
      if (zoneStateRef.current[zoneKey] !== "playing") return;

      // The last picture looks like the photo, so fading to it goes unnoticed
      restZone(zoneKey);
      if (userControlRef.current) {
        // still chosen by the visitor: keep going
        zoneStateRef.current[zoneKey] = "playing";
        return;
      }
      zoneStateRef.current[zoneKey] = "held";

      const allHeld = COLLEGE_SORTED_ZONE_KEYS.every(
        (key) => zoneStateRef.current[key] === "held",
      );

      // All three videos done → hold here; the shared countdown advances slides.
      if (isActiveRef.current && allHeld) {
        restartTimerRef.current = window.setTimeout(() => {
          if (!isActiveRef.current || userControlRef.current) return;
          // out of view: Banner starts it again when the visitor scrolls back up
          if (!onScreenRef.current) return;
          swiperInstanceRef.current?.autoplay?.start();
        }, COLLEGE_SORTED_RESTART_MS);
      }
    };

    const videos = COLLEGE_SORTED_ZONE_KEYS.map((key) => ({
      key,
      video: videoRefs.current[key],
      handler: onEnded(key),
    }));
    videos.forEach(({ video, handler }) => {
      if (!video) return;
      video.muted = true;
      video.addEventListener("ended", handler);
    });

    // Computers: download them once the page itself is loaded, so they don't compete with the page's own
    // images, fonts and scripts (runVideo fetches a video by itself if it is needed sooner).
    const loadVideos = () => {
      videos.forEach(({ key, video }) => {
        if (!video) return;
        video.preload = "auto";
        giveSource(key);
      });
    };
    if (document.readyState === "complete") loadVideos();
    else window.addEventListener("load", loadVideos, { once: true });

    return () => {
      window.removeEventListener("load", loadVideos);
      clearStaggerTimers();
      videos.forEach(({ video, handler }) => {
        video?.removeEventListener("ended", handler);
      });
    };
  }, [clearStaggerTimers, giveSource, restZone]);

  // Phones and tablets: the videos have been running since long before this script was ready. Carry on from
  // there: what already moves stays in view, and from now on this component decides (data-ready, _banner.scss).
  useEffect(() => {
    COLLEGE_SORTED_ZONE_KEYS.forEach((key) => {
      const video = videoRefs.current[key];
      if (!video) return;
      video.autoplay = false;
      if (video.paused && !video.ended) return;
      steadyRef.current[key] = true;
      if (!video.ended) video.setAttribute("data-playing", "");
    });
    stageRef.current?.setAttribute("data-ready", "");
  }, []);

  // First time: on a slow connection, or while the browser is still busy opening the page, a video keeps
  // stopping for a moment and the character would freeze mid-air. So it runs unseen, with the photo in view,
  // until it is loaded far enough and has run a little while without a stop; then it begins from its start.
  useEffect(() => {
    const listeners = new AbortController();
    const timers: Partial<Record<CollegeSortedZoneKey, number>> = {};
    const { signal } = listeners;

    COLLEGE_SORTED_ZONE_KEYS.forEach((key) => {
      const video = videoRefs.current[key];
      if (!video) return;
      let firstRun = 0;
      const stopped = () => window.clearTimeout(timers[key]);
      const running = () => {
        stopped();
        if (steadyRef.current[key]) return;
        firstRun ||= performance.now();
        const longest = firstRun + COLLEGE_SORTED_LONGEST_WAIT_MS - performance.now();
        timers[key] = window.setTimeout(() => {
          if (video.paused || video.readyState < HTMLMediaElement.HAVE_ENOUGH_DATA)
            return;
          steadyRef.current[key] = true;
          video.currentTime = 0;
          showVideo(key);
        }, Math.max(0, Math.min(COLLEGE_SORTED_STEADY_MS, longest)));
      };
      video.addEventListener("playing", running, { signal });
      video.addEventListener("canplaythrough", running, { signal });
      video.addEventListener("waiting", stopped, { signal });
      video.addEventListener("pause", stopped, { signal });
    });

    return () => {
      listeners.abort();
      Object.values(timers).forEach((id) => window.clearTimeout(id));
    };
  }, [showVideo]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      onScreenRef.current = entry.isIntersecting;
      for (const key of COLLEGE_SORTED_ZONE_KEYS) {
        if (zoneStateRef.current[key] !== "playing") continue;
        if (entry.isIntersecting) runVideo(key);
        else videoRefs.current[key]?.pause();
      }
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, [runVideo]);

  useEffect(() => {
    if (isActive) {
      userControlRef.current = false;
      startAutoCycle();
      // the slide leaves. (Not when it isn't active *yet*: on phones the videos already run by then.)
      return () => {
        pauseToBase();
      };
    }

    userControlRef.current = false;
  }, [isActive, pauseToBase, startAutoCycle]);

  return (
    <div
      className={`banner-slide college-sorted-slide${
        activeZone ? ` is-playing is-${activeZone}` : ""
      }`}
    >
      <div className="college-sorted-slide__copy">
        <h3>Students Benefits</h3>
        <p>
          Stella College is partnered with UNiDAYS to give students discount
          over a range of products
        </p>
        <div
          className="college-sorted-slide__logos"
          aria-label="Student benefit partners"
        >
          {STUDENT_BENEFIT_LOGOS.map((logo) => (
            <Image
              key={logo.src}
              src={logo.src}
              alt={logo.alt}
              width={96}
              height={42}
              className="college-sorted-slide__logo"
              loading="lazy"
            />
          ))}
          {MOBILE_STUDENT_BENEFIT_LOGOS.map((logo) => (
            <Image
              key={logo.src}
              src={logo.src}
              alt={logo.alt}
              width={96}
              height={42}
              className="college-sorted-slide__logo college-sorted-slide__logo--mobile-only"
              loading="lazy"
            />
          ))}
        </div>
      </div>

      <div ref={stageRef} className="college-sorted-slide__stage">
        <div className="college-sorted-slide__scene">
          <img
            className="college-sorted-slide__frame"
            src={collegeSortedBaseImgProps.src}
            srcSet={collegeSortedBaseImgProps.srcSet}
            sizes="100vw"
            alt=""
            aria-hidden="true"
            draggable={false}
          />
          {COLLEGE_SORTED_ZONES.map((zone) => (
            <video
              key={zone.key}
              ref={(el) => {
                videoRefs.current[zone.key] = el;
              }}
              className="college-sorted-slide__zone"
              style={{
                left: `${(zone.x / 1920) * 100}%`,
                width: `${(zone.w / 1920) * 100}%`,
              }}
              // Phones and tablets: the browser starts the video by itself, without waiting for this
              // script, which can take a phone ten seconds. A computer matches neither <source>: its
              // script is quick and brings the full size file (giveSource).
              autoPlay
              muted
              playsInline
              disablePictureInPicture
              disableRemotePlayback
              aria-hidden="true"
            >
              <source media={COLLEGE_SORTED_PHONE_QUERY} src={zone.phoneSrc} type="video/mp4" />
              <source media={COLLEGE_SORTED_HANDHELD_QUERY} src={zone.src} type="video/mp4" />
            </video>
          ))}
        </div>

        <div
          className="college-sorted-slide__hotspots"
          onMouseLeave={releaseUserControl}
        >
          {COLLEGE_SORTED_ZONES.map((zone) => (
            <button
              key={zone.key}
              type="button"
              className={`college-sorted-slide__hotspot college-sorted-slide__hotspot--${zone.key}${
                activeZone === zone.key ? " is-active" : ""
              }`}
              aria-label={zone.label}
              // "over", not "enter": when the slider re-orders its slides under a resting mouse, the browser says
              // the next move comes from the slider itself, and then React leaves out onMouseEnter
              onMouseOver={() => takeUserControl(zone.key)}
              onFocus={() => takeUserControl(zone.key)}
              onBlur={releaseUserControl}
              onClick={() =>
                activeZone === zone.key && userControlRef.current
                  ? releaseUserControl()
                  : takeUserControl(zone.key)
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const Banner: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    user_name: "",
    user_email: "",
    user_phone: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isWide, setIsWide] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [bannerOffscreen, setBannerOffscreen] = useState(false);
  // seconds until the next slide; a new object restarts the wait
  const [bannerCountdown, setBannerCountdown] = useState({
    seconds: BANNER_DEFAULT_COUNTDOWN_START,
  });
  // WCAG 2.2.2 Pause, Stop, Hide: the banner changes slides by itself, so visitors can pause it
  // (button under the slider). Visitors who ask for reduced motion start paused.
  const [bannerPaused, setBannerPaused] = useState(false);
  const bannerPausedRef = useRef(false);
  const bannerRef = useRef<HTMLElement | null>(null);
  const swiperRef = useRef<SwiperType | null>(null);
  // the banner a dot is moving to; the ones passed on the way change neither the height nor the countdown
  const dotTargetRef = useRef<number | null>(null);

  const resetBannerCountdown = useCallback(() => {
    setBannerCountdown({ seconds: getBannerCountdownStart(swiperRef.current) });
  }, []);

  const advanceBannerSlide = useCallback(() => {
    const swiper = swiperRef.current;
    if (!swiper || swiper.destroyed) return;
    if (dotTargetRef.current !== null) return; // a dot is moving the slider; the countdown starts again after it

    const currentIndex = swiper.activeIndex;
    swiper.allowSlideNext = true;
    swiper.update();

    // slideNext always moves forward (in loop mode it re-arranges slides in the "next" direction first),
    // so the incoming banner enters from the right. slideToLoop could take the backward path and
    // make a slide come in from the left.
    swiper.slideNext(BANNER_TRANSITION_SPEED_MS, true);

    window.setTimeout(() => {
      if (!swiper.destroyed && swiper.activeIndex === currentIndex) {
        swiper.slideNext(BANNER_TRANSITION_SPEED_MS, true);
      }
    }, 80);
  }, []);

  // Banners always enter from the right. Going to another banner (a dot, the right-hand card) moves
  // FORWARD step by step with slideNext, quicker when there are several banners in between. Swiper's
  // own slideToLoop picks the shortest way round, which sometimes slid a banner in from the left.
  const goForwardTo = useCallback((targetRealIndex: number) => {
    const swiper = swiperRef.current;
    // (tapped while the slider changes by itself: step() below waits for that to finish)
    if (!swiper || swiper.destroyed || dotTargetRef.current !== null) return;
    const count = new Set(
      swiper.slides.map((el) => (el as HTMLElement).getAttribute("data-swiper-slide-index")),
    ).size;
    let steps = (targetRealIndex - swiper.realIndex + count) % count;
    if (!steps) {
      resetBannerCountdown(); // the dot of the banner in view: it stays for its full time
      return;
    }
    dotTargetRef.current = targetRealIndex;
    let stepSpeed: number | undefined;
    // Look every frame whether the step is done and the chosen banner is there. Swiper's
    // slideChangeTransitionEnd is no help: on phones (automatic height) it doesn't come, so a dot only moved
    // one banner, and on computers one step could be counted twice, so it stopped one banner too early.
    const step = () => {
      if (swiper.destroyed) return;
      if (!swiper.animating) {
        if (!steps || swiper.realIndex === targetRealIndex) {
          dotTargetRef.current = null;
          resetBannerCountdown();
          return;
        }
        if (steps > 1 && window.matchMedia(BANNER_MOBILE_QUERY).matches) {
          // Phones: one normal slide straight to the chosen banner. The ones in between are invisible there, and
          // drawing them one after the other took a slow phone several seconds. If the chosen one doesn't lie
          // to the right yet, the first banners go round to the end, the way Swiper's own loop does it.
          const missing = swiper.activeIndex + steps - (swiper.slides.length - 1);
          if (missing > 0) {
            swiper.slides.slice(0, missing).forEach((el) => swiper.wrapperEl.append(el));
            swiper.updateSlides();
            swiper.allowSlidePrev = true;
            swiper.slideTo(swiper.activeIndex - missing, 0, false);
            swiper.allowSlidePrev = false;
            void swiper.wrapperEl.offsetWidth; // the new places must count before the slide starts
          }
          swiper.slideTo(swiper.activeIndex + steps, BANNER_TRANSITION_SPEED_MS);
          steps = 0;
        } else {
          // on computers all the steps together take as long as one normal slide change
          stepSpeed ??= Math.round(BANNER_TRANSITION_SPEED_MS / steps);
          steps -= 1;
          swiper.slideNext(stepSpeed, true);
        }
      }
      window.requestAnimationFrame(step);
    };
    step();
  }, [resetBannerCountdown]);

  // dots: forward to the chosen banner (pagination clicks are ours, not Swiper's)
  useEffect(() => {
    const swiper = swiperRef.current;
    const pagination = swiper?.el?.querySelector(".swiper-pagination");
    if (!pagination) return;
    const onClick = (e: Event) => {
      const bullet = (e.target as HTMLElement).closest(".swiper-pagination-bullet");
      if (!bullet) return;
      const index = Array.from(pagination.querySelectorAll(".swiper-pagination-bullet")).indexOf(bullet);
      if (index >= 0) goForwardTo(index);
    };
    pagination.addEventListener("click", onClick);
    return () => pagination.removeEventListener("click", onClick);
  });

  // layout effect: the slider must know the screen size before it is first painted, otherwise the side
  // cards appear in one size and jump to another
  useLayoutEffect(() => {
    const mq = window.matchMedia(BANNER_MOBILE_QUERY);
    const wide = window.matchMedia(BANNER_WIDE_QUERY);
    const tablet = window.matchMedia(BANNER_TABLET_QUERY);
    const update = () => {
      setIsMobile(mq.matches);
      setIsWide(wide.matches);
      setIsTablet(tablet.matches);
    };
    update();
    mq.addEventListener("change", update);
    wide.addEventListener("change", update);
    tablet.addEventListener("change", update);
    return () => {
      mq.removeEventListener("change", update);
      wide.removeEventListener("change", update);
      tablet.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setBannerPaused(true);
  }, []);

  // "Stop animations" in the Accessibility panel pauses the slideshow too
  const stopMotion = useStopMotion();
  useEffect(() => {
    if (stopMotion) setBannerPaused(true);
  }, [stopMotion]);

  useEffect(() => {
    bannerPausedRef.current = bannerPaused;
    const swiper = swiperRef.current;
    if (bannerPaused) swiper?.autoplay?.stop();
    // resuming starts a fresh countdown, so the slide doesn't jump the moment play is pressed
    else resetBannerCountdown();
  }, [bannerPaused, resetBannerCountdown]);

  useEffect(() => {
    // Paused, or scrolled out of view: no automatic slide change. (On phones every slide has its own
    // height, so a change out of view made the page jump under the visitor's finger.)
    if (bannerPaused || bannerOffscreen) return;
    const countdownTimer = window.setTimeout(advanceBannerSlide, bannerCountdown.seconds * 1000);

    return () => window.clearTimeout(countdownTimer);
  }, [advanceBannerSlide, bannerCountdown, bannerOffscreen, bannerPaused]);

  useEffect(() => {
    const el = bannerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const offscreen = !entry.isIntersecting;
        setBannerOffscreen(offscreen);

        const swiper = swiperRef.current;
        if (!swiper?.autoplay) return;

        if (offscreen) {
          swiper.autoplay.stop();
        } else if (!bannerPausedRef.current) {
          swiper.autoplay.start(); // stays stopped while the visitor has paused the banner
        }
      },
      { threshold: 0.08 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const swiper = swiperRef.current;
    if (!swiper || swiper.destroyed) return;
    // Update fields in place: replacing the whole object would drop Swiper's merged
    // defaults (rotate, origin, ...) and crash the effect
    const effect = swiper.params.creativeEffect;
    const next = getBannerCreativeEffect(isMobile, isWide);
    if (!effect?.prev || !effect?.next) return;
    effect.limitProgress = next.limitProgress;
    Object.assign(effect.prev, next.prev);
    Object.assign(effect.next, next.next);
    swiper.setTranslate(swiper.translate);
  }, [isMobile, isWide]);

  // animate = true on a slide change: the track height then tweens with the slide instead of jumping
  const syncSlideSize = useCallback((swiper: SwiperType, animate = false) => {
    if (!swiper?.el || !swiper.wrapperEl) return;

    // Tablets / iPhone Duo: each banner is its own height. We set the height of the slider's OUTER box
    // and let CSS animate it (globals.css → .banner-swiper, 900ms, same as the slide). NOT Swiper's
    // autoHeight: its updateAutoHeight(speed) also puts that speed on every slide, so the slide Swiper
    // had just moved from the far left (loop reshuffle) animated in from the left instead of jumping.
    if (typeof window !== "undefined" && window.matchMedia(BANNER_TABLET_QUERY).matches) {
      swiper.params.autoHeight = false;
      swiper.wrapperEl.style.height = "";
      swiper.slides.forEach((slide) => {
        const el = slide as HTMLElement;
        el.style.height = "";
        el.style.minHeight = "";
        el.style.overflow = "";
      });
      const active = swiper.slides[swiper.activeIndex] as HTMLElement | undefined;
      const content = active?.querySelector(".banner-slide") as HTMLElement | null;
      const height = Math.ceil((content || active)?.offsetHeight ?? 0);
      if (height > 0) swiper.el.style.height = `${height}px`;
      return;
    }

    // phones: each banner is its own height (measured below)
    const mobile =
      typeof window !== "undefined" &&
      window.matchMedia(BANNER_MOBILE_QUERY).matches;

    if (mobile) {
      swiper.params.autoHeight = true;

      // Measure natural content height of the active slide
      swiper.slides.forEach((slide) => {
        const el = slide as HTMLElement;
        el.style.height = "auto";
        el.style.minHeight = "0";
        el.style.overflow = "";
      });

      const active = swiper.slides[swiper.activeIndex] as
        | HTMLElement
        | undefined;
      if (!active) return;

      const content = active.querySelector(
        ".banner-slide",
      ) as HTMLElement | null;
      const measureEl = content || active;
      measureEl.style.height = "auto";

      const contentHeight = Math.ceil(
        measureEl.getBoundingClientRect().height || measureEl.offsetHeight,
      );
      if (contentHeight <= 0) return;

      // Shrink the track to the active banner only — page below follows. On a slide change Swiper
      // tweens the track height over the same time as the slide (no sudden jump of the page below).
      active.style.height = `${contentHeight}px`;
      swiper.el.style.height = "";
      if (animate) {
        swiper.updateAutoHeight?.(BANNER_TRANSITION_SPEED_MS);
      } else {
        swiper.wrapperEl.style.height = `${contentHeight}px`;
        swiper.updateAutoHeight?.(0);
      }
      return;
    }

    // Desktop: restore any mobile collapse, then lock all slides to the Educate slide's height
    swiper.params.autoHeight = false;
    swiper.el.style.height = "";
    swiper.wrapperEl.style.height = "";
    swiper.slides.forEach((slide) => {
      const el = slide as HTMLElement;
      el.style.height = "";
      el.style.minHeight = "";
      el.style.overflow = "";
    });

    const firstSlide = (swiper.el.querySelector(".banner-height-ref") ??
      swiper.slides[0]) as HTMLElement | undefined;
    if (!firstSlide) return;
    const firstBanner = firstSlide.querySelector(
      ".banner-slide",
    ) as HTMLElement | null;
    const measureEl = firstBanner || firstSlide;
    // offsetHeight ignores transforms — the reference slide may be scaled down while peeking
    let height = Math.ceil(measureEl.offsetHeight);
    if (window.matchMedia(BANNER_TABLET_QUERY).matches) {
      swiper.slides.forEach((slide) => {
        const banner = (slide as HTMLElement).querySelector(
          ".banner-slide",
        ) as HTMLElement | null;
        if (banner) height = Math.max(height, Math.ceil(banner.offsetHeight));
      });
    }
    if (height <= 0) return;

    swiper.el.style.height = `${height}px`;
    swiper.slides.forEach((slide) => {
      (slide as HTMLElement).style.height = `${height}px`;
    });
  }, []);

  useEffect(() => {
    let timer = 0;
    const debouncedResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const swiper = swiperRef.current;
        if (swiper) syncSlideSize(swiper);
      }, 150);
    };

    window.addEventListener("resize", debouncedResize, { passive: true });
    return () => {
      window.removeEventListener("resize", debouncedResize);
      window.clearTimeout(timer);
    };
  }, [syncSlideSize]);

  // Swiper's own size watcher is off (see resizeObserver below). This one tells the slider what it needs to know:
  // - its width: another window size, a turned phone, or a larger text size from the Accessibility panel
  //   (that one comes without a window resize);
  // - on phones and tablets the height of the banner in view, when a phone is turned or a picture comes late.
  useEffect(() => {
    const swiper = swiperRef.current;
    if (!swiper?.el) return;
    let width = swiper.el.clientWidth;
    let frame = 0;
    let heightChanged = false;
    const observer = new ResizeObserver((entries) => {
      if (swiper.destroyed) return;
      const active = swiper.slides[swiper.activeIndex];
      if (entries.some((entry) => active?.contains(entry.target))) heightChanged = true;
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        if (swiper.destroyed) return;
        if (swiper.el.clientWidth !== width) {
          width = swiper.el.clientWidth;
          swiper.update();
        }
        const handheld =
          window.matchMedia(BANNER_MOBILE_QUERY).matches || window.matchMedia(BANNER_TABLET_QUERY).matches;
        const passing = dotTargetRef.current !== null && swiper.realIndex !== dotTargetRef.current;
        if (heightChanged && handheld && !passing) syncSlideSize(swiper, swiper.animating);
        heightChanged = false;
      });
    });
    observer.observe(swiper.el);
    swiper.el.querySelectorAll(".banner-slide").forEach((banner) => observer.observe(banner));
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [syncSlideSize]);

  useEffect(() => {
    // Mobile and tablet (tallest-slide lock) both depend on image heights, so re-measure on load
    if (!isMobile && !window.matchMedia(BANNER_TABLET_QUERY).matches) return;

    const onLoad = () => {
      const swiperEl = document.querySelector(".banner-swiper") as
        | (HTMLElement & { swiper?: SwiperType })
        | null;
      const swiper = swiperEl && "swiper" in swiperEl ? swiperEl.swiper : null;
      if (swiper) syncSlideSize(swiper);
    };

    window.addEventListener("load", onLoad);
    // Images inside slides finishing later
    const imgs = document.querySelectorAll(".banner-swiper img");
    imgs.forEach((img) => {
      if (!(img as HTMLImageElement).complete) {
        img.addEventListener("load", onLoad);
      }
    });

    return () => {
      window.removeEventListener("load", onLoad);
      imgs.forEach((img) => img.removeEventListener("load", onLoad));
    };
  }, [isMobile, syncSlideSize]);

  const handleOpen = () => setShowModal(true);
  const handleClose = () => {
    setShowModal(false);
    setSubmitted(false);
    setError(null);
    setFormData({ user_name: "", user_email: "", user_phone: "", message: "" });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || "Something went wrong. Please try again.",
        );
      }

      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unexpected error occurred.",
      );
    } finally {
      setLoading(false);
    }
  };

  const renderHeroSlide = (key: (typeof NEW_BANNER_SLIDES)[number]["key"]) => {
    const slide = NEW_BANNER_SLIDES.find((item) => item.key === key)!;
    return (
      <SwiperSlide key={slide.key}>
        <HeroStyleSlide
          slideKey={slide.key}
          titleBefore={slide.titleBefore}
          titleHighlight={slide.titleHighlight}
          text={slide.text}
          image={slide.image}
          images={"images" in slide ? slide.images : undefined}
          imageWidth={slide.imageWidth}
          imageHeight={slide.imageHeight}
          alt={slide.alt}
          authors={slide.authors}
          onEnquire={handleOpen}
        />
      </SwiperSlide>
    );
  };

  return (
    <>
      <section
        ref={bannerRef}
        className={`banner-area banner-bg tg-motion-effects position-relative overflow-hidden${
          bannerOffscreen ? " banner-area--offscreen" : ""
        }${bannerPaused ? " banner-area--paused" : ""}`}
      >
        <div className="position-absolute top-0 start-0 w-100 h-100" />

        <div className="container">
          <Swiper
            modules={[Autoplay, Pagination, EffectCreative]}
            className="banner-swiper"
            effect="creative"
            creativeEffect={getBannerCreativeEffect(isMobile, isWide)}
            slidesPerView={1}
            spaceBetween={0}
            loop
            // keep two banners on each side of the active one so both peeks are always filled.
            // centeredSlides makes the initial loop setup place slides on BOTH sides (without it
            // Swiper only appends to the right, leaving the very first banner with an empty left peek)
            centeredSlides
            loopAdditionalSlides={1}
            // banners only ever enter from the right: no swiping back, and clicks go forward (below)
            allowSlidePrev={false}
            onClick={(swiper) => {
              // the right-hand card moves forward one banner; the left-hand card would need a
              // backward move, so it does nothing
              const clicked = swiper.clickedSlide as HTMLElement | undefined;
              if (!clicked || !clicked.classList.contains("swiper-slide-next")) return;
              goForwardTo(Number(clicked.getAttribute("data-swiper-slide-index")));
            }}
            speed={BANNER_TRANSITION_SPEED_MS}
            autoHeight={isMobile}
            watchOverflow
            // Swiper's own size watcher also answers every change of HEIGHT. On phones and tablets each banner
            // has its own, so while the height changed it kept putting the slider back where it was a frame
            // earlier: dots ended up on another banner. The effect above watches what does matter.
            resizeObserver={false}
            updateOnWindowResize={false}
            allowTouchMove
            pagination={{ clickable: false }}
            // the first banner starts the slideshow again when its videos are over: not if the visitor paused it
            onAutoplayStart={(swiper) => {
              if (bannerPausedRef.current) swiper.autoplay.stop();
            }}
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
              resetBannerCountdown();
              requestAnimationFrame(() => syncSlideSize(swiper));
              window.setTimeout(() => syncSlideSize(swiper), 300);
              window.setTimeout(() => syncSlideSize(swiper), 800);
            }}
            onSlideChange={(swiper) => {
              // a banner that a dot only passes on its way
              if (dotTargetRef.current !== null && swiper.realIndex !== dotTargetRef.current) return;
              resetBannerCountdown();
              // tablets: set the new height at once; CSS animates it with the slide (see syncSlideSize)
              if (isTablet) {
                syncSlideSize(swiper);
                return;
              }
              if (!isMobile) return;
              requestAnimationFrame(() => syncSlideSize(swiper, true));
            }}
            onSlideChangeTransitionEnd={(swiper) => {
              if (isMobile) syncSlideSize(swiper);
            }}
          >
            {/* ── Slide 1: College Sorted hover characters ── */}
            <SwiperSlide>
              <CollegeSortedSlide />
            </SwiperSlide>

            {/* ── Slide 2: Accessibility: features + how Tab / the accessibility button work ── */}
            <SwiperSlide>
              <AccessibilitySlide />
            </SwiperSlide>

            {/* ── Slide 3: AI Learning ── */}
            {renderHeroSlide("ai-learning")}

            {/* ── Slide 4: Zigzag videos + Coming Soon ── */}
            <SwiperSlide>
              <div className="banner-slide banner-slide--video">
                <div className="banner-video-zigzag">
                  <div className="banner-video-zigzag__person">
                    <Image
                      src={banner_vr_person}
                      alt="Learner wearing VR headset"
                      width={280}
                      height={280}
                      className="banner-video-zigzag__person-img"
                      loading="lazy"
                    />
                    <span
                      className="banner-video-zigzag__person-ring"
                      aria-hidden="true"
                    />
                  </div>

                  {/* Top: video left | Coming Soon right */}
                  <div className="row g-3 g-lg-4 align-items-start banner-video-zigzag__row">
                    <div className="col-lg-6">
                      <div
                        className="banner-video-card"
                        onContextMenu={blockVideoActions}
                      >
                        <BannerVideoFrame title="Stella College upcoming video one" />
                      </div>
                    </div>
                    <div className="col-lg-6">
                      <div className="banner-video-zigzag__copy banner-video-zigzag__copy--end">
                        <span className="banner-video-zigzag__label d-none d-lg-inline-flex">
                          Coming Soon
                        </span>
                        <h3>
                          Immersive learning is <span>almost here</span>
                        </h3>
                        <p>
                          <span className="d-none d-lg-inline">
                            Experience campus-style training in a new
                            interactive format.{" "}
                          </span>
                          Get ready for something powerful from Stella College.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Bottom: Coming Soon left | video right */}
                  <div className="row g-3 g-lg-4 align-items-center banner-video-zigzag__row">
                    <div className="col-lg-6 order-lg-1 order-2">
                      <div className="banner-video-zigzag__copy banner-video-zigzag__copy--cta">
                        <span className="banner-video-zigzag__label d-none d-lg-inline-flex">
                          Coming Soon
                        </span>
                        <h3>
                          Coming soon to <span>your screen</span>
                        </h3>
                        <p className="banner-video-zigzag__copy-extra d-none d-lg-block">
                          Stay tuned for fresh learning journeys designed to
                          help you upskill faster and go further.
                        </p>
                        <button
                          type="button"
                          className="btn arrow-btn"
                          onClick={handleOpen}
                        >
                          Enquire Now <BtnArrow />
                        </button>
                      </div>
                    </div>
                    <div className="col-lg-6 order-lg-2 order-1">
                      <div
                        className="banner-video-card banner-video-card--br"
                        onContextMenu={blockVideoActions}
                      >
                        <BannerVideoFrame
                          title="Stella College upcoming video two"
                          src={BOTTOM_VIDEO_EMBED_SRC}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </SwiperSlide>

            {/* ── Slide 5: Google Program coming soon ── */}
            <SwiperSlide>
              <GoogleProgramSlide />
            </SwiperSlide>

            {/* ── Slide 6: Mental Health ── */}
            {renderHeroSlide("mental-health")}

            {/* ── Slide 7: Educate. Evaluate. Excel. ── */}
            <SwiperSlide className="banner-height-ref">
              <EducateExcelSlide onEnquire={handleOpen} />
            </SwiperSlide>

            {/* ── Slide 8 (last): Disability / Job Ready ── */}
            {renderHeroSlide("disability")}

            {/* pause / play for the automatic slide change (WCAG 2.2.2), bottom right of the slider */}
            <button
              slot="container-end"
              type="button"
              className="banner-autoplay-toggle"
              aria-pressed={bannerPaused}
              aria-label={bannerPaused ? "Play banner slideshow" : "Pause banner slideshow"}
              title={bannerPaused ? "Play slideshow" : "Pause slideshow"}
              onClick={() => setBannerPaused((paused) => !paused)}
            >
              {bannerPaused ? (
                <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                  <path d="M7 4.5v15l13-7.5z" fill="currentColor" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                  <rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor" />
                  <rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor" />
                </svg>
              )}
            </button>
          </Swiper>
        </div>

        <Image
          src={banner_shape_3}
          alt=""
          className="line-shape"
          loading="lazy"
          fetchPriority="low"
          aria-hidden="true"
        />
      </section>

      {/* ── Enquire Now Modal ── */}
      {showModal && (
        <>
          <div
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(0,0,0,0.5)",
              zIndex: 1040,
            }}
            onClick={handleClose}
          />

          <div
            className="modal fade show d-block banner-enquiry-modal"
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1050,
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              overflowX: "hidden",
              overflowY: "auto",
              padding: "24px 12px",
            }}
          >
            <div
              className="modal-dialog mx-auto banner-enquiry-modal__dialog"
              style={{ maxWidth: "540px", width: "90%" }}
            >
              <div className="modal-content banner-enquiry-modal__content">
                <div className="modal-header banner-enquiry-modal__header">
                  <h5 className="modal-title banner-enquiry-modal__title">
                    Enquire Now
                  </h5>
                  <button
                    type="button"
                    className="btn-close banner-enquiry-modal__close"
                    aria-label="Close"
                    onClick={handleClose}
                  />
                </div>

                <div className="modal-body banner-enquiry-modal__body">
                  {submitted ? (
                    <div className="text-center py-4 banner-enquiry-modal__success">
                      <div className="mb-3" style={{ fontSize: "3rem" }}>
                        ✅
                      </div>
                      <h6 className="fw-bold fs-5">
                        Thank you for reaching out!
                      </h6>
                      <p className="text-muted mb-4">
                        We have received your enquiry and will get back to you
                        shortly.
                      </p>
                      <button
                        className="btn btn-primary w-100 banner-enquiry-modal__submit"
                        onClick={handleClose}
                      >
                        Close
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleSubmit}
                      noValidate
                      className="banner-enquiry-modal__form"
                    >
                      {error && (
                        <div
                          className="alert alert-danger py-2 mb-3"
                          role="alert"
                        >
                          {error}
                        </div>
                      )}

                      <div className="mb-3 banner-enquiry-modal__field">
                        <label
                          htmlFor="enquiry-name"
                          className="form-label fw-semibold banner-enquiry-modal__label"
                        >
                          Full Name <span className="text-danger">*</span>
                        </label>
                        <input
                          id="enquiry-name"
                          type="text"
                          name="user_name"
                          className="form-control form-control-lg banner-enquiry-modal__control"
                          placeholder="e.g. John Smith"
                          value={formData.user_name}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="mb-3 banner-enquiry-modal__field">
                        <label
                          htmlFor="enquiry-email"
                          className="form-label fw-semibold banner-enquiry-modal__label"
                        >
                          Email Address <span className="text-danger">*</span>
                        </label>
                        <input
                          id="enquiry-email"
                          type="email"
                          name="user_email"
                          className="form-control form-control-lg banner-enquiry-modal__control"
                          placeholder="e.g. john@example.com"
                          value={formData.user_email}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="mb-3 banner-enquiry-modal__field">
                        <label
                          htmlFor="enquiry-phone"
                          className="form-label fw-semibold banner-enquiry-modal__label"
                        >
                          Phone Number <span className="text-danger">*</span>
                        </label>
                        <input
                          id="enquiry-phone"
                          type="tel"
                          name="user_phone"
                          className="form-control form-control-lg banner-enquiry-modal__control"
                          placeholder="e.g. +61 400 000 000"
                          value={formData.user_phone}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="mb-4 banner-enquiry-modal__field">
                        <label
                          htmlFor="enquiry-message"
                          className="form-label fw-semibold banner-enquiry-modal__label"
                        >
                          Message
                        </label>
                        <textarea
                          id="enquiry-message"
                          name="message"
                          className="form-control form-control-lg banner-enquiry-modal__control banner-enquiry-modal__textarea"
                          placeholder="Tell us what you're interested in..."
                          rows={4}
                          value={formData.message}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="d-flex flex-column flex-sm-row gap-2 banner-enquiry-modal__actions">
                        <button
                          type="submit"
                          className="btn btn-primary btn-lg flex-fill banner-enquiry-modal__submit"
                          disabled={loading}
                        >
                          {loading ? (
                            <>
                              <span
                                className="spinner-border spinner-border-sm me-2"
                                role="status"
                                aria-hidden="true"
                              />
                              Sending...
                            </>
                          ) : (
                            "Submit Enquiry"
                          )}
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-secondary btn-lg flex-fill banner-enquiry-modal__cancel"
                          onClick={handleClose}
                          disabled={loading}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default Banner;
