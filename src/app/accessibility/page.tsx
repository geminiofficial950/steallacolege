import type { Metadata } from "next";
import Accessibility from "@/components/inner-pages/accessibility";
import Wrapper from "@/layouts/Wrapper";
import { absoluteUrl } from "@/lib/seo";

const title = "Accessibility";
const description =
  "How Stella College makes its website accessible: the WCAG 2.0 AA standard we aim for, accessibility features, known limitations, and how to get help or give feedback.";
const path = "/accessibility";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: {
    title: `${title} | Stella College`,
    description,
    url: absoluteUrl(path),
    siteName: "Stella College",
    locale: "en_AU",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function Page() {
  return (
    <Wrapper>
      <Accessibility />
    </Wrapper>
  );
}
