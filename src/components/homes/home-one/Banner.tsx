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

const COLLEGE_SORTED_ZONES = [
  {
    key: "left",
    label: "Animate left student",
    x: 0,
    w: 636,
    src: "/assets/bannerImages/college-sorted-v3/zone-left.mp4",
    startAt: 0.28,
  },
  {
    key: "center",
    label: "Animate center student",
    x: 636,
    w: 616,
    src: "/assets/bannerImages/college-sorted-v3/zone-center.mp4",
    startAt: 0.8,
  },
  {
    key: "right",
    label: "Animate right student",
    x: 1252,
    w: 668,
    src: "/assets/bannerImages/college-sorted-v3/zone-right.mp4",
    startAt: 0.28,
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
const COLLEGE_SORTED_ZONE_STARTS = COLLEGE_SORTED_ZONES.reduce(
  (starts, zone) => {
    starts[zone.key] = "startAt" in zone ? zone.startAt : 0;
    return starts;
  },
  {} as Record<CollegeSortedZoneKey, number>,
);

/** Start each next character almost immediately so the bucket animation feels direct. */
const COLLEGE_SORTED_STAGGER_MS = 120;
const COLLEGE_SORTED_RESTART_MS = 1200;

type ZonePlayState = "idle" | "playing" | "held";

// The base <img> is CSS-hidden (1px) but is drawn onto the full-width canvas, so its
// real output width is the viewport width: sizes="100vw" keeps desktop sharp while
// letting small screens download a smaller candidate than the 1920px original.
const { props: collegeSortedBaseImgProps } = getImageProps({
  src: "/assets/bannerImages/college-sorted-v3/complete.jpg",
  alt: "",
  width: 1920,
  height: 1080,
  sizes: "100vw",
  quality: 75,
});

const CollegeSortedSlide = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const baseImgRef = useRef<HTMLImageElement>(null);
  const videoRefs = useRef<
    Partial<Record<CollegeSortedZoneKey, HTMLVideoElement | null>>
  >({});
  const zoneStateRef = useRef<Record<CollegeSortedZoneKey, ZonePlayState>>({
    left: "idle",
    center: "idle",
    right: "idle",
  });
  const rafRef = useRef<number | null>(null);
  // false while the banner is scrolled out of view — no point repainting a canvas nobody sees
  const onScreenRef = useRef(true);
  // true when a video has a new picture to show (see the loop below)
  const newFrameRef = useRef(true);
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

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    const base = baseImgRef.current;
    if (!canvas || !base || !base.complete) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 1920;
    const H = 1080;
    if (canvas.width !== W) canvas.width = W;
    if (canvas.height !== H) canvas.height = H;

    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(base, 0, 0, W, H);

    for (const zone of COLLEGE_SORTED_ZONES) {
      const state = zoneStateRef.current[zone.key];
      if (state === "idle") continue;
      const video = videoRefs.current[zone.key];
      if (!video || video.readyState < 2) continue;
      ctx.drawImage(video, zone.x, 0, zone.w, H, zone.x, 0, zone.w, H);
    }
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current != null) return;
    // The videos have ~25 pictures a second and screens refresh 60-120 times: repaint the canvas only
    // when a video really has a new picture. Older browsers can't tell us, so they repaint each time.
    const canTell = "requestVideoFrameCallback" in HTMLVideoElement.prototype;
    newFrameRef.current = true;
    const tick = () => {
      // out of view: rest; the observer below starts the loop again
      if (!onScreenRef.current) {
        rafRef.current = null;
        return;
      }
      if (newFrameRef.current || !canTell) {
        newFrameRef.current = false;
        drawFrame();
      }
      // Nothing playing (all idle / held on their last frame) → the canvas is static, so stop
      // repainting it 60×/s; playZone() restarts the loop when a video plays again.
      const anyPlaying = COLLEGE_SORTED_ZONE_KEYS.some(
        (key) => zoneStateRef.current[key] === "playing",
      );
      if (!anyPlaying) {
        drawFrame();
        rafRef.current = null;
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [drawFrame]);

  const resetAllZones = useCallback(() => {
    for (const key of COLLEGE_SORTED_ZONE_KEYS) {
      zoneStateRef.current[key] = "idle";
      const video = videoRefs.current[key];
      if (!video) continue;
      video.pause();
      video.loop = false;
      try {
        video.currentTime = COLLEGE_SORTED_ZONE_STARTS[key];
      } catch {
        /* ignore */
      }
    }
    setActiveZone(null);
    drawFrame();
  }, [drawFrame]);

  const pauseToBase = useCallback(() => {
    clearStaggerTimers();
    stopLoop();
    resetAllZones();
  }, [clearStaggerTimers, resetAllZones, stopLoop]);

  const playZone = useCallback(
    (zoneKey: CollegeSortedZoneKey, opts?: { loop?: boolean }) => {
      const loop = opts?.loop ?? false;
      const video = videoRefs.current[zoneKey];
      if (!video) return;

      setActiveZone(zoneKey);
      swiper?.autoplay?.stop();
      video.muted = true;
      video.loop = loop;

      const playNow = () => {
        const startAt = COLLEGE_SORTED_ZONE_STARTS[zoneKey];
        const startPlayback = () => {
          zoneStateRef.current[zoneKey] = "playing";
          void video.play().catch(() => undefined);
          startLoop();
        };

        zoneStateRef.current[zoneKey] = "idle";
        drawFrame();

        try {
          if (Math.abs(video.currentTime - startAt) > 0.04) {
            video.addEventListener("seeked", startPlayback, { once: true });
            video.currentTime = startAt;
            return;
          }
        } catch {
          /* ignore */
        }
        startPlayback();
      };

      if (video.readyState >= 2) playNow();
      else {
        video.load();
        video.addEventListener("loadeddata", playNow, { once: true });
      }
    },
    [drawFrame, startLoop, swiper],
  );

  const playZoneRef = useRef(playZone);
  playZoneRef.current = playZone;
  const swiperInstanceRef = useRef(swiper);
  swiperInstanceRef.current = swiper;

  const startAutoCycle = useCallback(() => {
    if (!isActiveRef.current || userControlRef.current) return;
    clearStaggerTimers();
    resetAllZones();
    swiper?.autoplay?.stop();

    const delays: Record<CollegeSortedZoneKey, number> = {
      left: 0,
      center: COLLEGE_SORTED_STAGGER_MS,
      right: COLLEGE_SORTED_STAGGER_MS * 2,
    };

    for (const key of COLLEGE_SORTED_ZONE_KEYS) {
      const id = window.setTimeout(() => {
        if (!isActiveRef.current || userControlRef.current) return;
        playZoneRef.current(key, { loop: false });
      }, delays[key]);
      staggerTimersRef.current.push(id);
    }
  }, [clearStaggerTimers, resetAllZones, swiper]);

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

      // Hover should only draw the selected character; the other zones stay on
      // the base image so their video backplates do not show.
      for (const key of COLLEGE_SORTED_ZONE_KEYS) {
        if (key === zoneKey) continue;
        const video = videoRefs.current[key];
        if (!video) continue;
        video.pause();
        video.loop = false;
        zoneStateRef.current[key] = "idle";
        try {
          video.currentTime = COLLEGE_SORTED_ZONE_STARTS[key];
        } catch {
          /* ignore */
        }
      }

      drawFrame();
      playZone(zoneKey, { loop: true });
    },
    [clearStaggerTimers, drawFrame, playZone],
  );

  useEffect(() => {
    const base = baseImgRef.current;

    const onBase = () => drawFrame();
    if (base?.complete) onBase();
    else base?.addEventListener("load", onBase, { once: true });

    const onEnded = (zoneKey: CollegeSortedZoneKey) => () => {
      if (userControlRef.current) return;
      if (zoneStateRef.current[zoneKey] !== "playing") return;

      // Keep the filled basket visible while later characters catch up
      zoneStateRef.current[zoneKey] = "held";
      const video = videoRefs.current[zoneKey];
      if (video) {
        try {
          if (video.duration && Number.isFinite(video.duration)) {
            video.currentTime = Math.max(0, video.duration - 0.05);
          }
        } catch {
          /* ignore */
        }
        video.pause();
      }
      drawFrame();

      const allHeld = COLLEGE_SORTED_ZONE_KEYS.every(
        (key) => zoneStateRef.current[key] === "held",
      );

      // All three videos done → hold here; the shared countdown advances slides.
      if (isActiveRef.current && !userControlRef.current && allHeld) {
        restartTimerRef.current = window.setTimeout(() => {
          if (!isActiveRef.current || userControlRef.current) return;
          // out of view: Banner starts it again when the visitor scrolls back up
          if (!onScreenRef.current) return;
          swiperInstanceRef.current?.autoplay?.start();
        }, COLLEGE_SORTED_RESTART_MS);
      }
    };

    let loadStarted = false;
    const startVideoLoads: Array<() => void> = [];

    const endedHandlers = COLLEGE_SORTED_ZONE_KEYS.map((key) => {
      const video = videoRefs.current[key];
      const handler = onEnded(key);
      if (video) {
        video.muted = true;
        video.addEventListener("ended", handler);
        // Start downloading once (load() restarts a download already in progress, which made every
        // video download twice); playZone() still calls load() itself if a video is needed sooner
        startVideoLoads.push(() => {
          video.preload = "auto";
          if (video.networkState === HTMLMediaElement.NETWORK_EMPTY) video.load();
        });
        // Warm decode so the first stagger is snappy
        const warm = () => {
          const p = video.play();
          if (p) {
            void p
              .then(() => {
                video.pause();
                video.currentTime = COLLEGE_SORTED_ZONE_STARTS[key];
              })
              .catch(() => undefined);
          }
        };
        if (video.readyState >= 2) warm();
        else video.addEventListener("loadeddata", warm, { once: true });
      }
      return { video, handler };
    });

    const loadVideos = () => {
      if (loadStarted) return;
      loadStarted = true;
      startVideoLoads.forEach((start) => start());
    };
    if (document.readyState === "complete") loadVideos();
    else window.addEventListener("load", loadVideos, { once: true });

    return () => {
      window.removeEventListener("load", loadVideos);
      stopLoop();
      clearStaggerTimers();
      endedHandlers.forEach(({ video, handler }) => {
        video?.removeEventListener("ended", handler);
      });
    };
  }, [clearStaggerTimers, drawFrame, stopLoop]);

  useEffect(() => {
    const stops = COLLEGE_SORTED_ZONE_KEYS.map((key) => {
      const video = videoRefs.current[key];
      if (!video || !("requestVideoFrameCallback" in video)) return () => undefined;
      let id = 0;
      const onFrame = () => {
        newFrameRef.current = true;
        id = video.requestVideoFrameCallback(onFrame);
      };
      id = video.requestVideoFrameCallback(onFrame);
      return () => video.cancelVideoFrameCallback(id);
    });
    return () => stops.forEach((stop) => stop());
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      onScreenRef.current = entry.isIntersecting;
      // draws once, and keeps going only while a video plays
      if (entry.isIntersecting) startLoop();
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [startLoop]);

  useEffect(() => {
    if (isActive) {
      userControlRef.current = false;
      startAutoCycle();
      return () => {
        pauseToBase();
      };
    }

    userControlRef.current = false;
    pauseToBase();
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

      <div className="college-sorted-slide__stage">
        <img
          ref={baseImgRef}
          className="college-sorted-slide__asset"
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
            className="college-sorted-slide__asset"
            src={zone.src}
            muted
            playsInline
            // loaded once the page has finished loading (see effect below) so the ~10MB of video
            // doesn't compete with the page's own images, fonts and scripts
            preload="none"
            aria-hidden="true"
          />
        ))}
        <canvas
          ref={canvasRef}
          className="college-sorted-slide__frame college-sorted-slide__frame--canvas"
          width={1920}
          height={1080}
          aria-hidden="true"
        />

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
              onMouseEnter={() => takeUserControl(zone.key)}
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

  const resetBannerCountdown = useCallback(() => {
    setBannerCountdown({ seconds: getBannerCountdownStart(swiperRef.current) });
  }, []);

  const advanceBannerSlide = useCallback(() => {
    const swiper = swiperRef.current;
    if (!swiper || swiper.destroyed) return;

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
    if (!swiper || swiper.destroyed || swiper.animating) return;
    const count = new Set(
      swiper.slides.map((el) => (el as HTMLElement).getAttribute("data-swiper-slide-index")),
    ).size;
    let steps = (targetRealIndex - swiper.realIndex + count) % count;
    if (!steps) return;
    const stepSpeed =
      steps === 1 ? BANNER_TRANSITION_SPEED_MS : Math.max(260, Math.round(BANNER_TRANSITION_SPEED_MS / steps));
    const step = () => {
      if (swiper.destroyed) return;
      steps -= 1;
      if (steps > 0) swiper.once("slideChangeTransitionEnd", step);
      swiper.slideNext(stepSpeed, true);
    };
    step();
  }, []);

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
            allowTouchMove
            pagination={{ clickable: false }}
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
              resetBannerCountdown();
              requestAnimationFrame(() => syncSlideSize(swiper));
              window.setTimeout(() => syncSlideSize(swiper), 300);
              window.setTimeout(() => syncSlideSize(swiper), 800);
            }}
            onSlideChange={(swiper) => {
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
