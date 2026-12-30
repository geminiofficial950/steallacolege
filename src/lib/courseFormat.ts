// Display helpers shared by the course list (/courses) and the course details page.

/** "3500" → "$3,500"; "49 per person" → "$49 per person"; "" / undefined → "" (nothing shown) */
export function formatPrice(price?: string | number | null): string {
  const p = (price ?? "").toString().trim().replace(/^\$/, "");
  if (!p) return "";
  return `$${p.replace(/^\d+/, (n) => Number(n).toLocaleString("en-AU"))}`;
}

/**
 * "CHC43015 – Certificate IV in Ageing Support (R4)" → { code: "CHC43015", name: "Certificate IV in Ageing Support (R4)" }.
 * Titles without a unit/qualification code (e.g. "MASTER CLASS - …") stay whole, with code "".
 */
export function splitCourseTitle(title: string): { code: string; name: string } {
  const t = (title ?? "").trim();
  const m = t.match(/^([A-Z]{2,}[A-Z0-9]*\d{3,}[A-Z0-9]*)\s*[–—-]?\s+(.+)$/);
  return m ? { code: m[1], name: m[2] } : { code: "", name: t };
}

/** categories whose courses are Nationally Recognised Training; every other category is Non Accredited */
export const NATIONALLY_RECOGNISED_CATEGORIES = new Set([
  "Ageing & Disability",
  "Leisure & Health",
  "Food Processing",
  "First Aid",
]);

export const isNationallyRecognisedCategory = (category?: string) =>
  NATIONALLY_RECOGNISED_CATEGORIES.has((category ?? "").trim());
