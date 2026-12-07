import type { Metadata } from "next";
import type { ReactNode } from "react";

// page.tsx is a client component and can't export metadata, so the page title (WCAG 2.4.2) lives here
export const metadata: Metadata = {
  title: "Support Request Form",
};

export default function StudentFormLayout({ children }: { children: ReactNode }) {
  return children;
}
