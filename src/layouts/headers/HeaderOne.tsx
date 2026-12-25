"use client";
import Link from "next/link";
import Image from "next/image";
import NavMenu from "./menu/NavMenu";
import menu_data from "@/data/home-data/MenuData";
import React, { useState, useEffect, useRef } from "react";
import MobileSidebar from "./menu/MobileSidebar";
import ChristmasLayer from "@/components/seasonal/ChristmasLayer";
import AccessibilityPanel, { AccessibilityButton } from "@/components/accessibility/AccessibilityPanel";
import dynamic from "next/dynamic";
import logo from "@/assets/img/logo/23.png";
import { FiMail, FiPhone } from "react-icons/fi";
import StudentSupportForm from "./StudentSupportForm";

const CustomSelect = dynamic(() => import("@/ui/CustomSelect"), { ssr: false });

// christmas: set by the page from CHRISTMAS in .env (src/config/seasonal.ts) — that value is
// server-only, so it comes in as a prop instead of being read here
const HeaderOne = ({ christmas = false }: { christmas?: boolean }) => {
  const [supportFormOpen, setSupportFormOpen] = useState(false);
  const [selectedOption, setSelectedOption] = React.useState(null);
  const [supportOpen, setSupportOpen] = useState(false);
  const handleSelectChange = (option: React.SetStateAction<null>) => {
    setSelectedOption(option);
  };
  const [isActive, setIsActive] = useState<boolean>(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const loginRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (!loginOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (loginRef.current && !loginRef.current.contains(event.target as Node)) {
        setLoginOpen(false);
      }
    };
    // Escape closes the login menu (WCAG 2.1.1)
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLoginOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [loginOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [searchOpen]);

  // Once the page is scrolled, the centred logo (desktop ≥1400px) collapses to just the shield,
  // which drops into a V-shaped tab under the bar. The bar itself never changes height.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    // once per frame at most: scroll events come faster than the screen refreshes, and reading the
    // scroll position makes the browser recalculate the page layout
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setScrolled(window.scrollY > 40);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    // re-check once scrolling has settled (and after back/forward cache restores), so the logo
    // always ends in the right state even if a scroll event was missed
    window.addEventListener("scrollend", onScroll);
    window.addEventListener("pageshow", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", onScroll);
      window.removeEventListener("pageshow", onScroll);
    };
  }, []);

  useEffect(() => {
    const handler = () => setSupportOpen(true);
    window.addEventListener("open-support-form", handler);
    return () => window.removeEventListener("open-support-form", handler);
  }, []);
  return (
    <>
      <header
        // While the mobile menu is open the bar shows the full logo again: the scrolled V tab +
        // shield hang below the bar and would cover the top of the menu (its logo).
        className={`header-one${scrolled && !isActive ? " is-scrolled" : ""}`}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 9999,
          width: "100%",
          // Bar colour on the <header> itself, so any top padding (globals.css safe-area rules) is
          // never see-through on iPhone Safari.
          background: "#161439",
        }}
      >
        {/* Main navigation header */}
        <div
          id="sticky-header"
          className={`tg-header__area header-one-bar${christmas ? " has-xmas-trees" : ""}`}
        >
          {/* Santa's sleigh running across the bar, under the menu text */}
          {christmas && <ChristmasLayer part="sleigh" />}
          <div
            className="custom-container"
            style={{ paddingRight: 0, paddingLeft: 0, maxWidth: "100%" }}
          >
            <div className="row" style={{ marginRight: 0 }}>
              <div className="col-12" style={{ paddingRight: 0 }}>
                <div className="tgmenu__wrap" style={{ paddingRight: 0 }}>
                  <nav
                    className="tgmenu__nav header-one-nav"
                  >
                    <div className="logo header-one-logo">
                      <Link href="/" className="header-one-logo__link">
                        <Image
                          src={logo}
                          width={220}
                          height={100}
                          className="header-one-logo__img"
                          priority
                          sizes="(max-width: 575px) 130px, 190px"
                          quality={75}
                          alt="Stella College logo"
                        />
                        {/* Shield-only copy (≥1400px): cropped once with overflow:hidden, then only
                            moved/scaled/faded on scroll — GPU-only, so the swap doesn't stutter */}
                        <span className="header-one-logo__shield" aria-hidden="true">
                          <span className="header-one-logo__shield-crop">
                            <Image
                              src={logo}
                              width={220}
                              height={100}
                              className="header-one-logo__shield-img"
                              sizes="400px"
                              quality={75}
                              alt=""
                            />
                          </span>
                        </span>
                      </Link>
                    </div>

                    {/* Navigation menu in two halves (desktop only). From 1400px the logo sits
                        between them, centred; 1200–1399px keeps logo left / menu centre */}
                    {/* ≥1400px: a small Christmas tree hangs just outside each half — before
                        "Home" and after "About Us" (ChristmasNavTrees.tsx) */}
                    <div className="tgmenu__navbar-wrap tgmenu__main-menu header-one-nav-left d-none d-xl-flex">
                      {christmas && <ChristmasLayer part="navTrees" side="left" />}
                      <NavMenu items={menu_data.slice(0, 3)} />
                    </div>
                    <div className="tgmenu__navbar-wrap tgmenu__main-menu header-one-nav-right d-none d-xl-flex">
                      <NavMenu items={menu_data.slice(3)} />
                      {christmas && <ChristmasLayer part="navTrees" side="right" />}
                    </div>

                    {/* RIGHT: Contact + Search + Actions - desktop only */}
                    <div className="header-one-actions d-none d-lg-flex">
                      {/* email, call, search: grouped so that from 1400px they move to the
                          far left of the bar (the login button stays on the right) */}
                      <div className="header-one-contact">
                      {/* accessibility options (bigger text, contrast, …) */}
                      <AccessibilityButton />
                      <a
                        href="mailto:info@stellacollege.edu.au"
                        className="header-one-actions__btn"
                        aria-label="Email info@stellacollege.edu.au"
                      >
                        <FiMail aria-hidden="true" />
                      </a>
                      <a
                        href="tel:1800069877"
                        className="header-one-actions__btn"
                        aria-label="Call 1800 069 877"
                      >
                        <FiPhone aria-hidden="true" />
                      </a>
                      <div
                        ref={searchRef}
                        className="header-one-search d-none d-md-block"
                      >
                        <button
                          type="button"
                          className="header-one-search__toggle"
                          onClick={() => setSearchOpen((prev) => !prev)}
                          aria-label="Search courses"
                          aria-expanded={searchOpen}
                        >
                          <i
                            className={
                              searchOpen
                                ? "tg-flaticon-close-1"
                                : "flaticon-search"
                            }
                            aria-hidden="true"
                          />
                        </button>
                        {searchOpen && (
                          <div className="header-one-search__panel">
                            <CustomSelect
                              value={selectedOption}
                              onChange={handleSelectChange}
                              autoFocus
                            />
                          </div>
                        )}
                      </div>
                      </div>

                      {/* Action buttons */}
                      <div
                        className="tgmenu__action"
                        style={{ margin: 0, padding: 0 }}
                      >
                        <ul
                          className="list-wrap"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            margin: 0,
                            padding: 0,
                            listStyle: "none",
                          }}
                        >
                          <li
                            ref={loginRef}
                            className="header-btn login-btn login-dropdown"
                            style={{ margin: 0, padding: "0 0 0 8px" }}
                            onMouseEnter={() => setLoginOpen(true)}
                            onMouseLeave={() => setLoginOpen(false)}
                          >
                            <a
                              href="#"
                              role="button"
                              aria-haspopup="true"
                              aria-expanded={loginOpen}
                              onClick={(e) => {
                                e.preventDefault();
                                setLoginOpen((prev) => !prev);
                              }}
                              // role="button": Space must work as well as Enter
                              onKeyDown={(e) => {
                                if (e.key === " ") {
                                  e.preventDefault();
                                  setLoginOpen((prev) => !prev);
                                }
                              }}
                            >
                              Student Login
                              <i
                                className="login-dropdown__caret"
                                aria-hidden="true"
                              />
                            </a>
                            {loginOpen && (
                              <ul className="login-dropdown__menu">
                                <li>
                                  <a
                                    href="https://stellalearn.com.au"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    Old Portal
                                  </a>
                                </li>
                                <li>
                                  <a
                                    href="https://lms.eduskills.com.au"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    New Portal
                                  </a>
                                </li>
                              </ul>
                            )}
                          </li>
                        </ul>
                      </div>
                    </div>

                    {/* Phones / tablets (<992px): icons on the left, logo centred, menu button on
                        the right (grid in _header.scss). On tablets / iPhone Duo (768–991px) the
                        two Christmas trees sit beside the icons and the menu button */}
                    <div className="header-one-mobile-actions header-one-mobile-actions--left d-lg-none">
                      {/* email lives in the mobile menu's icon row (MobileSidebar), not here */}
                      <a
                        href="tel:1800069877"
                        className="header-one-actions__btn"
                        aria-label="Call 1800 069 877"
                      >
                        <FiPhone aria-hidden="true" />
                      </a>
                      <AccessibilityButton />
                      {christmas && <ChristmasLayer part="tabletTree" side="left" />}
                    </div>
                    <div className="header-one-mobile-actions header-one-mobile-actions--right d-lg-none">
                      {christmas && <ChristmasLayer part="tabletTree" side="right" />}
                      <button
                        type="button"
                        onClick={() => setIsActive((prev) => !prev)}
                        className="mobile-nav-toggler"
                        aria-label={isActive ? "Close menu" : "Open menu"}
                        aria-expanded={isActive}
                      >
                        <i
                          className={
                            isActive
                              ? "tg-flaticon-close-1"
                              : "tg-flaticon-menu-1"
                          }
                          aria-hidden="true"
                        ></i>
                      </button>
                    </div>
                  </nav>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* V-shaped tab under the centre of the bar; holds the shield once scrolled (≥1400px).
            Positioned below the bar, so the bar's height never changes */}
        <span className="header-one-vtab" aria-hidden="true">
          <svg viewBox="0 0 168 50" width="168" height="50" focusable="false">
            <defs>
              <linearGradient id="header-vtab-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#161439" />
                <stop offset="100%" stopColor="#100e2c" />
              </linearGradient>
            </defs>
            {/* concave fillets where it leaves the bar, then sides that bow out like the
                bottom of the crest and meet in a softened point */}
            <path
              d="M0 0 C11 0 16 3 19 9 C27 27 48 40 79 48.4 Q84 49.8 89 48.4 C120 40 141 27 149 9 C152 3 157 0 168 0 Z"
              fill="url(#header-vtab-fill)"
            />
            {/* thin gold line just inside the edge, echoing the crest's gold outline */}
            <path
              d="M24 9.5 C32 26 51 37 80 44.6 Q84 45.7 88 44.6 C117 37 136 26 144 9.5"
              fill="none"
              stroke="#c9a24a"
              strokeOpacity="0.75"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </svg>
        </span>
      </header>

      {/* stop / play the Christmas effects: floating round button just above the floating call
          button (bottom left), outside the fixed header so nothing in it can clip the button */}
      {christmas && <ChristmasLayer part="toggle" />}

      {/* Accessibility options panel, opened by the navbar buttons (and the homepage banner) */}
      <AccessibilityPanel />

      {/* Spacer for fixed header — shorter on mobile (no top bar) */}
      <div className="header-one-spacer">
        <MobileSidebar isActive={isActive} setIsActive={setIsActive} />
      </div>
      <StudentSupportForm
        isOpen={supportOpen}
        onClose={() => setSupportOpen(false)}
      />
    </>
  );
};

export default HeaderOne;
