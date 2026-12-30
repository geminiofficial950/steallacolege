"use client";
// The card grid of /courses and how cards move when the list changes (the opening deal, the
// grid / list morph and the flight into a course are in scss/layout/_course-motion.scss).
//   filter  a card grows in / shrinks away where it stands, its neighbours glide to their new places
//   page    the old page leaves and the new one arrives in the direction you are paging, edge first
// The <li> only glides (layout); entering and leaving is on the <div> inside it, as one `transform`
// string, so the browser runs it on the GPU and it stays smooth while new cards are being built.
import { memo, type RefObject } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import CourseCard from "./CourseCard";
import type { CourseCard as CourseCardData } from "@/types/content";

export type Move = { kind: "filter" | "page"; dir: 1 | -1; cols: number };
type CellMotion = Move & { calm: boolean; index: number };

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const GLIDE = { layout: { type: "spring", visualDuration: 0.42, bounce: 0.14 } } as const;
const REST = "translateX(0px) scale(1)";

// the <li> needs the labels so its child follows them and leaving cards are kept until they are done
const pass: Variants = { from: {}, show: {}, exit: {} };

const cell: Variants = {
  from: ({ kind, dir, calm }: CellMotion) => ({
    opacity: 0,
    transform: calm ? REST : kind === "page" ? `translateX(${dir * 90}px) scale(1)` : "translateX(0px) scale(0.92)",
  }),
  show: ({ kind, dir, cols, calm, index }: CellMotion) => {
    if (calm || kind === "filter")
      return { opacity: 1, transform: REST, transition: { duration: 0.28, ease: EASE_OUT } };
    const col = index % cols;
    const delay = (dir > 0 ? col : cols - 1 - col) * 0.045 + Math.floor(index / cols) * 0.03;
    return {
      opacity: 1,
      transform: REST,
      transition: {
        transform: { type: "spring", visualDuration: 0.5, bounce: 0.12, delay },
        opacity: { duration: 0.25, ease: "easeOut", delay },
      },
    };
  },
  exit: ({ kind, dir, calm }: CellMotion) => ({
    opacity: 0,
    transform: calm ? REST : kind === "page" ? `translateX(${dir * -60}px) scale(1)` : "translateX(0px) scale(0.92)",
    transition: { duration: 0.18, ease: EASE_OUT },
  }),
};

interface Props {
  items: CourseCardData[];
  move: Move;
  list: boolean;
  dealing: boolean;
  calm: boolean; // visitor asked for less motion
  gridRef: RefObject<HTMLUListElement>;
}

const CourseGrid = ({ items, move, list, dealing, calm, gridRef }: Props) => {
  // cards glide only when the list itself changes; the grid / list switch has its own morph
  const listKey = items.map((c) => c.id).join("|");

  return (
    <ul ref={gridRef} className={`cc-grid${list ? " is-list" : ""}${dealing ? " cc-deal" : ""}`}>
      <AnimatePresence initial={false} mode="popLayout" custom={{ ...move, calm }}>
        {items.map((item, index) => (
          <motion.li
            key={item.id}
            layout={calm ? false : "position"}
            layoutDependency={listKey}
            variants={pass}
            initial="from"
            animate="show"
            exit="exit"
            transition={GLIDE}
          >
            <motion.div className="cc-cell" variants={cell} custom={{ ...move, calm, index }}>
              <CourseCard item={item} list={list} calm={calm} />
            </motion.div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
};

export default memo(CourseGrid);
