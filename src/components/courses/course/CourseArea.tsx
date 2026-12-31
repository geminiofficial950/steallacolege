"use client";
// /courses catalogue. Compact header, one sticky filter bar (search + dropdowns; on phones the
// dropdown buttons sit in one row that scrolls sideways) and a dense card grid, so the first
// courses show without scrolling. Styles: scss/layout/_course-catalog.scss (classes start with cc-).
import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  LayoutGrid,
  List,
  Search,
  Star,
  X,
} from "lucide-react";
import ReactPaginate from "@/components/common/AccessiblePaginate";
import { useCourseCards } from "@/context/ContentContext";
import { useStopMotion } from "@/components/accessibility/a11yPrefs";
import { isNationallyRecognisedCategory } from "@/lib/courseFormat";
import { runViewTransition } from "@/lib/viewTransition";
import CourseGrid, { type Move } from "./CourseGrid";

const MAX_PRICE = 4600;
const PRICE_STEP = 50;
const ITEMS_PER_PAGE = 12;

type MenuKey = "category" | "price" | "rating";

const isNrt = isNationallyRecognisedCategory;

// the opening deal plays once per visit, not every time someone comes back from a course
let dealt = false;

const CourseArea = () => {
  const cards = useCourseCards();
  // nationally recognised courses first, then non accredited; latest first inside each group, and
  // courses added on the same day keep their usual order
  const allCourses = useMemo(
    () =>
      [...cards].sort(
        (a, b) =>
          Number(isNrt(b.category)) - Number(isNrt(a.category)) ||
          (b.addedOn ?? "").localeCompare(a.addedOn ?? ""),
      ),
    [cards],
  );

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(0);
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const [menuLeft, setMenuLeft] = useState(0);

  const systemCalm = useReducedMotion();
  const calm = useStopMotion() || Boolean(systemCalm);
  const [dealing, setDealing] = useState(() => !dealt);
  const [move, setMove] = useState<Move>({ kind: "filter", dir: 1, cols: 4 });
  const gridRef = useRef<HTMLUListElement>(null);

  // ?category_id=A,B preselects those categories (links from the home page and menus). Read from the
  // address after loading instead of with useSearchParams: that hook would leave the title and the
  // whole list out of the page's HTML, so they would show late and search engines would not see them.
  useLayoutEffect(() => {
    const ids = new URLSearchParams(window.location.search)
      .getAll("category_id")
      .flatMap((id) => id.split(","))
      .filter(Boolean);
    const picked = Array.from(
      new Set(allCourses.filter((c) => ids.includes(c.categoryId)).map((c) => c.category)),
    );
    if (picked.length === 0) return;
    setDealing(false);
    setSelectedCategories(picked);
    // only when the page opens, like before
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    dealt = true;
    const t = window.setTimeout(() => setDealing(false), 1700);
    return () => window.clearTimeout(t);
  }, []);

  const barRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<Record<MenuKey, HTMLButtonElement | null>>({
    category: null,
    price: null,
    rating: null,
  });

  const categories = useMemo(
    () => Array.from(new Set(allCourses.map((c) => c.category))),
    [allCourses],
  );
  const groups = [
    { title: "Nationally Recognised Training", items: categories.filter(isNrt) },
    { title: "Non Accredited Training", items: categories.filter((c) => !isNrt(c)) },
  ].filter((g) => g.items.length > 0);
  const countFor = (category: string) => allCourses.filter((c) => c.category === category).length;

  const filteredCourses = allCourses.filter((course) => {
    if (selectedCategories.length > 0 && !selectedCategories.includes(course.category)) return false;
    const coursePrice = parseFloat(course.price ?? "") || 0; // "49 per person" counts as 49
    if (coursePrice > maxPrice) return false;
    if (searchQuery && !course.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (selectedRating && parseFloat(course.review) < selectedRating) return false;
    return true;
  });

  const pageCount = Math.ceil(filteredCourses.length / ITEMS_PER_PAGE);
  const start = page * ITEMS_PER_PAGE;
  const currentItems = filteredCourses.slice(start, start + ITEMS_PER_PAGE);

  const activeCount =
    selectedCategories.length + (maxPrice < MAX_PRICE ? 1 : 0) + (selectedRating ? 1 : 0) + (searchQuery ? 1 : 0);

  // every search / filter change goes through here
  const resetPage = () => {
    setPage(0);
    setMove((m) => (m.kind === "filter" ? m : { ...m, kind: "filter" }));
  };

  // What the grid shows. It is built in the background (deferred), so buttons and typing answer at
  // once and the old cards keep moving while new ones are prepared; same courses = same object, so
  // the grid is not redrawn when only a dropdown opens.
  const listKey = currentItems.map((c) => c.id).join("|");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const nextGrid = useMemo(() => ({ items: currentItems, move }), [listKey, move]);
  const grid = useDeferredValue(nextGrid);

  const changeView = (next: "grid" | "list") => {
    if (next === view) return;
    const cards = Array.from(gridRef.current?.querySelectorAll<HTMLElement>(".cc-card") ?? []);
    const name = (on: boolean) =>
      cards.forEach((card, i) => {
        card.style.viewTransitionName = on ? `cc-card-${i + 1}` : "";
        const photo = card.querySelector<HTMLElement>(".cc-card__media");
        if (photo) photo.style.viewTransitionName = on ? `cc-photo-${i + 1}` : "";
      });
    if (!calm) name(true);
    const morphing = !calm && runViewTransition("vt-view", () => flushSync(() => setView(next)), () => name(false));
    if (!morphing) {
      name(false);
      setView(next);
    }
  };

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category],
    );
    resetPage();
  };

  const toggleGroup = (items: string[]) => {
    const allOn = items.every((c) => selectedCategories.includes(c));
    setSelectedCategories((prev) =>
      allOn ? prev.filter((c) => !items.includes(c)) : Array.from(new Set([...prev, ...items])),
    );
    resetPage();
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setMaxPrice(MAX_PRICE);
    setSearchQuery("");
    setSelectedRating(null);
    setOpenMenu(null);
    resetPage();
  };

  const openFor = (key: MenuKey) => {
    if (openMenu === key) {
      setOpenMenu(null);
      return;
    }
    const chip = chipRefs.current[key];
    const bar = barRef.current;
    if (chip && bar) {
      const left = chip.getBoundingClientRect().left - bar.getBoundingClientRect().left;
      // keep the panel inside the bar (panel is 320px wide on larger screens)
      setMenuLeft(Math.max(0, Math.min(left, bar.clientWidth - 320)));
    }
    setOpenMenu(key);
  };

  // The filter bar sticks under the fixed navbar. The navbar's height changes with screen size and
  // its centre crest hangs below it, so both are measured: --cc-top = navbar height, --cc-crest =
  // how far the crest hangs down. While stuck the bar gets .is-stuck (frosted strip behind the crest).
  useEffect(() => {
    const header = document.querySelector("header");
    const bar = barRef.current?.closest<HTMLElement>(".cc-bar");
    const page = bar?.closest<HTMLElement>(".cc-page");
    if (!header || !bar || !page) return;
    let last = "";
    let raf = 0;
    // the crest changes size as the navbar settles on scroll, so this runs on every scroll frame
    const measure = () => {
      const h = header.getBoundingClientRect();
      const crestEl = header.querySelector(".header-one-vtab");
      const crest = crestEl ? Math.max(0, Math.round(crestEl.getBoundingClientRect().bottom - h.bottom)) : 0;
      const height = Math.round(h.height);
      const key = `${height}/${crest}`;
      if (key !== last) {
        last = key;
        page.style.setProperty("--cc-top", `${height}px`);
        page.style.setProperty("--cc-crest", `${crest}px`);
      }
      bar.classList.toggle("is-stuck", window.scrollY > 0 && bar.getBoundingClientRect().top <= height + crest + 1);
    };
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    measure();
    const settle = window.setTimeout(measure, 600);
    const ro = new ResizeObserver(schedule);
    ro.observe(header);
    header.addEventListener("transitionend", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      ro.disconnect();
      header.removeEventListener("transitionend", schedule);
      window.removeEventListener("scroll", schedule);
      window.clearTimeout(settle);
      cancelAnimationFrame(raf);
    };
  }, []);

  // close the open dropdown on outside click or Escape
  useEffect(() => {
    if (!openMenu) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (menuRef.current?.contains(t)) return;
      if (Object.values(chipRefs.current).some((c) => c?.contains(t))) return;
      setOpenMenu(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        chipRefs.current[openMenu]?.focus();
        setOpenMenu(null);
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openMenu]);

  const handlePageClick = ({ selected }: { selected: number }) => {
    if (selected === page) return;
    const cols = gridRef.current ? getComputedStyle(gridRef.current).gridTemplateColumns.split(" ").length : 4;
    setMove({ kind: "page", dir: selected > page ? 1 : -1, cols });
    setPage(selected);
    document.getElementById("cc-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const categoryLabel =
    selectedCategories.length === 0
      ? "Category"
      : selectedCategories.length === 1
        ? selectedCategories[0].trim()
        : `Category · ${selectedCategories.length}`;
  const priceLabel = maxPrice < MAX_PRICE ? `Up to $${maxPrice}` : "Price";
  const ratingLabel = selectedRating ? `${selectedRating}+ stars` : "Rating";

  const chips: { key: MenuKey; label: string; active: boolean }[] = [
    { key: "category", label: categoryLabel, active: selectedCategories.length > 0 },
    { key: "price", label: priceLabel, active: maxPrice < MAX_PRICE },
    { key: "rating", label: ratingLabel, active: !!selectedRating },
  ];

  return (
    <>
      {/* compact page header: sits right under the fixed navbar */}
      <section className="cc-hero">
        <div className="container">
          <nav className="cc-crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight aria-hidden="true" />
            <span aria-current="page">Courses</span>
          </nav>
          <div className="cc-hero__row">
            <h1 className="cc-hero__title">All Courses</h1>
            <p className="cc-hero__meta">
              {allCourses.length} courses · {categories.length} categories
            </p>
          </div>
        </div>
      </section>

      {/* sticky filter bar */}
      <div className="cc-bar">
        <div className="container">
          <div className="cc-bar__inner" ref={barRef}>
            <label className="cc-search">
              <Search aria-hidden="true" />
              <span className="visually-hidden">Search courses</span>
              <input
                type="search"
                placeholder="Search courses"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  resetPage();
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="cc-search__clear"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchQuery("");
                    resetPage();
                  }}
                >
                  <X aria-hidden="true" />
                </button>
              )}
            </label>

            <div className="cc-chips" role="group" aria-label="Filters">
              {chips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  ref={(el) => {
                    chipRefs.current[chip.key] = el;
                  }}
                  className={`cc-chip${chip.active ? " is-active" : ""}${openMenu === chip.key ? " is-open" : ""}`}
                  aria-expanded={openMenu === chip.key}
                  aria-controls={`cc-menu-${chip.key}`}
                  onClick={() => openFor(chip.key)}
                >
                  <span className="cc-chip__label">{chip.label}</span>
                  <ChevronDown aria-hidden="true" />
                </button>
              ))}
              {activeCount > 0 && (
                <button type="button" className="cc-clear" onClick={clearFilters}>
                  Clear all
                </button>
              )}
            </div>

            <div className="cc-bar__end">
              <p className="cc-count" aria-live="polite">
                {filteredCourses.length} {filteredCourses.length === 1 ? "result" : "results"}
              </p>
              <div className={`cc-view${view === "list" ? " is-list" : ""}`} role="group" aria-label="Layout">
                <button
                  type="button"
                  className={view === "grid" ? "is-on" : ""}
                  aria-pressed={view === "grid"}
                  aria-label="Grid view"
                  onClick={() => changeView("grid")}
                >
                  <LayoutGrid aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={view === "list" ? "is-on" : ""}
                  aria-pressed={view === "list"}
                  aria-label="List view"
                  onClick={() => changeView("list")}
                >
                  <List aria-hidden="true" />
                </button>
              </div>
            </div>

            {openMenu && (
              <div
                ref={menuRef}
                id={`cc-menu-${openMenu}`}
                className="cc-menu"
                style={{ "--cc-menu-left": `${menuLeft}px` } as React.CSSProperties}
                role="dialog"
                aria-label={
                  openMenu === "category" ? "Filter by category" : openMenu === "price" ? "Filter by price" : "Filter by rating"
                }
              >
                {openMenu === "category" && (
                  <div className="cc-menu__body">
                    {groups.map((group) => {
                      const allOn = group.items.every((c) => selectedCategories.includes(c));
                      return (
                        <div key={group.title} className="cc-menu__group">
                          <button type="button" className="cc-menu__group-title" onClick={() => toggleGroup(group.items)}>
                            <span>{group.title}</span>
                            <span className="cc-menu__group-action">{allOn ? "Clear" : "Select all"}</span>
                          </button>
                          <ul className="cc-options">
                            {group.items.map((category) => {
                              const on = selectedCategories.includes(category);
                              return (
                                <li key={category}>
                                  <label className={`cc-option${on ? " is-on" : ""}`}>
                                    <input type="checkbox" checked={on} onChange={() => toggleCategory(category)} />
                                    <span className="cc-check" aria-hidden="true">
                                      <Check />
                                    </span>
                                    <span className="cc-option__text">{category.trim()}</span>
                                    <span className="cc-option__count">{countFor(category)}</span>
                                  </label>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                )}

                {openMenu === "price" && (
                  <div className="cc-menu__body cc-price">
                    <div className="cc-price__top">
                      <span>Maximum price</span>
                      <strong>{maxPrice < MAX_PRICE ? `$${maxPrice}` : "Any"}</strong>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={MAX_PRICE}
                      step={PRICE_STEP}
                      value={maxPrice}
                      aria-label="Maximum price"
                      aria-valuetext={`$${maxPrice}`}
                      style={{ "--cc-fill": `${(maxPrice / MAX_PRICE) * 100}%` } as React.CSSProperties}
                      onChange={(e) => {
                        setMaxPrice(parseInt(e.target.value, 10));
                        resetPage();
                      }}
                    />
                    <div className="cc-price__ends">
                      <span>$0</span>
                      <span>${MAX_PRICE}</span>
                    </div>
                  </div>
                )}

                {openMenu === "rating" && (
                  <ul className="cc-menu__body cc-options">
                    {[5, 4, 3, 2, 1].map((rating) => {
                      const on = selectedRating === rating;
                      return (
                        <li key={rating}>
                          <label className={`cc-option${on ? " is-on" : ""}`}>
                            <input
                              type="checkbox"
                              checked={on}
                              onChange={() => {
                                setSelectedRating((prev) => (prev === rating ? null : rating));
                                resetPage();
                              }}
                            />
                            <span className="cc-check" aria-hidden="true">
                              <Check />
                            </span>
                            <span className="cc-stars" aria-hidden="true">
                              {[0, 1, 2, 3, 4].map((i) => (
                                <Star key={i} className={i < rating ? "is-filled" : ""} />
                              ))}
                            </span>
                            <span className="visually-hidden">
                              {rating} star{rating > 1 ? "s" : ""}
                            </span>
                            <span className="cc-option__count">{rating < 5 ? "& up" : ""}</span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* results */}
      <section className="cc-results" id="cc-results">
        <div className="container">
          <CourseGrid
            items={grid.items}
            move={grid.move}
            list={view === "list"}
            dealing={dealing}
            calm={calm}
            gridRef={gridRef}
          />

          {grid.items.length === 0 && (
            <motion.div
              className="cc-empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25, delay: 0.12 }}
            >
              <h2>No courses found</h2>
              <p>Try a different search or clear the filters.</p>
              <button type="button" className="cc-btn" onClick={clearFilters}>
                Clear filters
              </button>
            </motion.div>
          )}

          {pageCount > 1 && (
            <nav className="cc-pages" aria-label="Course pages">
              <ReactPaginate
                breakLabel="…"
                onPageChange={handlePageClick}
                forcePage={page}
                pageRangeDisplayed={3}
                marginPagesDisplayed={1}
                pageCount={pageCount}
                renderOnZeroPageCount={null}
                className="cc-pages__list"
                previousLabel={<ArrowLeft aria-label="Previous page" />}
                nextLabel={<ArrowRight aria-label="Next page" />}
              />
            </nav>
          )}
        </div>
      </section>
    </>
  );
};

export default CourseArea;
