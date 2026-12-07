import Link from "next/link";
import HeaderOne from "@/layouts/headers/HeaderOne";
import FooterOne from "@/layouts/footers/FooterOne";
import BreadcrumbOne from "@/components/common/breadcrumb/BreadcrumbOne";

// Accessibility statement (/accessibility), modelled on Australian Government statements such as
// ASQA's: the standard we aim for, what the site does, known limitations, and how to get help or
// give feedback. Keep LAST_REVIEWED and "Known limitations" up to date when the site changes.
export const LAST_REVIEWED = "7 December 2026";

const EMAIL = "info@stellacollege.edu.au";

const Accessibility = () => {
  return (
    <>
      <HeaderOne />
      <main id="main-content" tabIndex={-1} className="main-area fix">
        <BreadcrumbOne title="Accessibility" sub_title="Accessibility" />

        <section className="courses__area section-py-120">
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-xl-10">
                <div className="blog__details-content">
                  <p>
                    <strong>Last reviewed:</strong> {LAST_REVIEWED}
                  </p>
                  <p>
                    Stella College is committed to making our website usable by everyone, including
                    people with disability and people who use assistive technology such as screen
                    readers, screen magnifiers, voice control or keyboard-only navigation.
                  </p>

                  <h2 className="mt-4">Our standard</h2>
                  <p>
                    We aim to meet the{" "}
                    <a href="https://www.w3.org/TR/WCAG20/" target="_blank" rel="noopener noreferrer">
                      Web Content Accessibility Guidelines (WCAG) 2.0
                      <span className="visually-hidden-a11y"> (opens in a new tab)</span>
                    </a>{" "}
                    at Level AA, the standard used across Australian Government and education
                    websites. This website <strong>partially conforms</strong> to WCAG 2.0 Level AA:
                    most of the site meets the standard, and the known exceptions are listed below.
                    We test the site with automated tools (axe) and by hand, and we fix issues as we
                    find them.
                  </p>

                  <h2 className="mt-4">What we do to make the site accessible</h2>
                  <ul>
                    <li>
                      A <strong>&ldquo;Skip to main content&rdquo;</strong> link is the first thing on
                      every page: press <kbd>Tab</kbd> once after the page loads.
                    </li>
                    <li>
                      Everything can be used with a <strong>keyboard</strong>, and a clear outline
                      shows which link or button has focus. Dropdown menus open when you tab to
                      them, course page tabs move with the arrow keys, and <kbd>Esc</kbd> closes the
                      mobile menu, the login menu and pop-up forms.
                    </li>
                    <li>
                      Moving content can be <strong>paused</strong>: the homepage slideshow (and the
                      animations inside it) and the partner logo strip each have a pause button,
                      seasonal animations have a Stop button, and other attention effects stop on
                      their own within five seconds.
                    </li>
                    <li>
                      If your device is set to <strong>reduce motion</strong>, animations are turned
                      down and slideshows start paused.
                    </li>
                    <li>
                      Images that carry meaning have <strong>text alternatives</strong>; decorative
                      images are hidden from screen readers.
                    </li>
                    <li>
                      Form fields have <strong>labels</strong>, and text and controls are designed to
                      meet WCAG AA <strong>colour contrast</strong>.
                    </li>
                    <li>
                      You can <strong>zoom</strong> pages up to 200% (<kbd>Ctrl</kbd> + <kbd>+</kbd>{" "}
                      on Windows, <kbd>Cmd</kbd> + <kbd>+</kbd> on Mac, or pinch to zoom on phones)
                      and the content reflows.
                    </li>
                    <li>
                      Pages use proper headings, lists and landmarks, and the language is set to
                      Australian English so screen readers pronounce it correctly.
                    </li>
                  </ul>

                  <h2 className="mt-4">Known limitations</h2>
                  <p>We are working on the following:</p>
                  <ul>
                    <li>
                      Some <strong>PDF and Word documents</strong> (for example course information
                      and forms) may not be fully accessible. If you need a document in another
                      format, contact us and we will provide it.
                    </li>
                    <li>
                      <strong>Videos and virtual tours</strong> from third-party services may not
                      have captions, transcripts or full keyboard support.
                    </li>
                    <li>
                      <strong>Embedded Google Forms and calendars</strong> (support requests and
                      booking) are provided by Google; their own accessibility is outside our
                      control. You can also contact us by phone or email instead.
                    </li>
                    <li>
                      Some <strong>older blog posts</strong> may have images without full
                      descriptions.
                    </li>
                    <li>
                      Content embedded from <strong>other organisations</strong> (such as maps,
                      booking or payment services) is outside our control.
                    </li>
                  </ul>

                  <h2 className="mt-4">Need information in a different format?</h2>
                  <p>
                    If you have difficulty using any part of this website, or you need information in
                    another format (such as large print, an accessible document or a phone call), we
                    are happy to help:
                  </p>
                  <ul>
                    <li>
                      Email: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                    </li>
                    <li>
                      Phone (toll free): <a href="tel:1800069877">1800 069 877</a>
                    </li>
                  </ul>
                  <p>
                    If you are deaf, or have a hearing or speech impairment, you can contact us
                    through the{" "}
                    <a
                      href="https://www.accesshub.gov.au/about-the-nrs"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      National Relay Service
                      <span className="visually-hidden-a11y"> (opens in a new tab)</span>
                    </a>
                    : TTY users call 133 677 then ask for 1800 069 877; Speak and Listen users call
                    1300 555 727 then ask for 1800 069 877.
                  </p>

                  <h2 className="mt-4">Feedback and complaints</h2>
                  <p>
                    We welcome your feedback on the accessibility of this website. Please tell us the
                    page address, what you were trying to do, and the device, browser and any
                    assistive technology you use. We aim to reply within 5 business days.
                  </p>
                  <p>
                    If you are not satisfied with our response, you can make a complaint through our{" "}
                    <Link href="/contact">contact page</Link>, or to the{" "}
                    <a
                      href="https://humanrights.gov.au/complaints"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Australian Human Rights Commission
                      <span className="visually-hidden-a11y"> (opens in a new tab)</span>
                    </a>
                    .
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <FooterOne />
    </>
  );
};

export default Accessibility;
