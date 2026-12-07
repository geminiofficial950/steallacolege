"use client";
// Drop-in for react-paginate that fixes its list semantics (WCAG 1.3.1). react-paginate hard-codes
// role="navigation" on its <ul>, so screen readers no longer see a list and its <li> items are
// orphaned (axe: "listitem"). Here the <ul> gets role="list" back after every render; the
// navigation landmark comes from the <nav> the pages already wrap the pagination in.
import { useEffect, useRef } from "react";
import ReactPaginate, { type ReactPaginateProps } from "react-paginate";

const AccessiblePaginate = (props: ReactPaginateProps) => {
  const hostRef = useRef<HTMLDivElement>(null);

  // no dependency list on purpose: react-paginate re-renders its <ul>, so re-check each time
  useEffect(() => {
    const ul = hostRef.current?.querySelector("ul[role='navigation']");
    if (ul) ul.setAttribute("role", "list");
  });

  return (
    // display: contents — the wrapper adds no box, so the pagination's layout is unchanged
    <div ref={hostRef} style={{ display: "contents" }}>
      <ReactPaginate {...props} />
    </div>
  );
};

export default AccessiblePaginate;
