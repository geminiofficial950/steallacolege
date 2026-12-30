"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  Clock,
  Layers,
  ListChecks,
  MonitorSmartphone,
  X,
} from "lucide-react";
import { formatPrice } from "@/lib/courseFormat";
import intlTelInput from "intl-tel-input";
import type { Iti } from "intl-tel-input";
import ReCAPTCHA from "react-google-recaptcha";
import { toast, ToastContainer } from "react-toastify";
import img_1 from "@/assets/img/header page .png";
import img_2 from "@/assets/img/others/payment.png";
import type { Course } from "@/types/content";

interface SidebarProps {
  course?: Course; // full course document (from MongoDB)
}

const Sidebar = ({ course }: SidebarProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formValues, setFormValues] = useState({
    fullName: "",
    email: "",
    postcode: "",
  });
  const [formErrors, setFormErrors] = useState<{ [k: string]: string }>({});
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  const phoneInputRef = useRef<HTMLInputElement>(null);
  const itiRef = useRef<Iti | null>(null);
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  const courseData = course;

  const isSentioCourse = courseData?.title?.toLowerCase().includes("sentio");
  const formUrl =
    courseData?.formUrl ||
    (isSentioCourse ? "https://form.platoforms.com/fr0sh2hkqnr" : "");
  const enrollLabel = courseData?.enrollLabel || "Enquiry Here";
  const showBookingForm = Boolean(formUrl);
  const price = formatPrice(courseData?.price);
  const oldPrice = formatPrice(courseData?.removeprice);

  // "Course includes" rows: only the facts this course actually has
  const facts = [
    { key: "certification", label: "Certification", value: courseData?.certification, Icon: Award },
    { key: "duration", label: "Duration", value: courseData?.duration, Icon: Clock },
    { key: "session", label: "Session", value: courseData?.session, Icon: CalendarClock },
    { key: "topics", label: "Topics", value: courseData?.Topics, Icon: ListChecks },
    { key: "modules", label: "Modules", value: courseData?.modules, Icon: Layers },
    { key: "units", label: "Units", value: courseData?.units, Icon: BookOpen },
    { key: "mode", label: "Delivery mode", value: courseData?.modeofdelivery, Icon: MonitorSmartphone },
  ].filter((f) => f.value);

  const onlyDigits = (value: string) => value.replace(/\D+/g, "");

  const openModalCapture = (e: any) => {
    e.preventDefault();
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormValues({
      fullName: "",
      email: "",
      postcode: "",
    });
    setFormErrors({});
    setCaptchaToken(null);
    if (itiRef.current) {
      itiRef.current.setNumber("");
    }
    if (recaptchaRef.current) {
      recaptchaRef.current.reset();
    }
  };

  // Initialize intl-tel-input when modal opens
  useEffect(() => {
    if (isModalOpen && phoneInputRef.current && !itiRef.current) {
      const options = {
        initialCountry: "au",
        separateDialCode: true,
        utilsScript:
          "https://cdn.jsdelivr.net/npm/intl-tel-input@23.0.12/build/js/utils.js",
        autoPlaceholder: "aggressive",
        formatOnDisplay: false,
        nationalMode: false,
        showFlags: true,
        useFullscreenPopup: false,
        strictMode: false,
      };

      itiRef.current = intlTelInput(phoneInputRef.current, options as any);
      phoneInputRef.current.addEventListener("input", handlePhoneInput);
      phoneInputRef.current.addEventListener("keypress", handlePhoneKeypress);
    }

    if (!isModalOpen && itiRef.current) {
      if (phoneInputRef.current) {
        phoneInputRef.current.removeEventListener("input", handlePhoneInput);
        phoneInputRef.current.removeEventListener(
          "keypress",
          handlePhoneKeypress,
        );
      }
      itiRef.current.destroy();
      itiRef.current = null;
    }
  }, [isModalOpen]);

  const handlePhoneInput = (e: Event) => {
    const input = e.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, "");
    if (value.length > 10) {
      value = value.slice(0, 10);
    }
    input.value = value;
  };

  const handlePhoneKeypress = (e: KeyboardEvent) => {
    const char = String.fromCharCode(e.which || e.keyCode);
    if (!/^\d+$/.test(char)) {
      e.preventDefault();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (name === "postcode") {
      setFormValues((prev) => ({ ...prev, postcode: onlyDigits(value) }));
      return;
    }

    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const errors: { [k: string]: string } = {};

    if (!formValues.fullName || formValues.fullName.trim().length < 3) {
      errors.fullName = "Full name must be at least 3 characters.";
    }

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formValues.email);
    if (!emailOk) {
      errors.email = "Please enter a valid email address.";
    }

    if (itiRef.current && phoneInputRef.current) {
      const phoneValue = phoneInputRef.current.value || "";
      const digitCount = phoneValue.replace(/\D/g, "").length;

      if (digitCount === 0) {
        errors.phone = "Please enter a phone number.";
      } else if (digitCount > 10) {
        errors.phone = "Phone number cannot exceed 10 digits.";
      }
    }

    if (!formValues.postcode || !/^\d+$/.test(formValues.postcode)) {
      errors.postcode = "Postcode must contain digits only.";
    }

    if (!captchaToken) {
      errors.captcha = "Please complete the reCAPTCHA verification.";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the form errors before submitting.");
      return;
    }

    setIsSubmitting(true);

    try {
      const phoneInputValue = phoneInputRef.current?.value || "";
      let phoneNumber = "";
      let selectedCountry = null;

      if (itiRef.current) {
        phoneNumber = itiRef.current.getNumber();
        selectedCountry = itiRef.current.getSelectedCountryData();

        if (!phoneNumber && phoneInputValue) {
          const dialCode = selectedCountry?.dialCode || "";
          phoneNumber = `+${dialCode}${phoneInputValue}`;
        }
      }

      const submissionData = {
        fullName: formValues.fullName,
        email: formValues.email,
        postcode: formValues.postcode,
        phone: phoneNumber,
        country: selectedCountry?.name || "",
        countryCode: selectedCountry?.iso2 || "",
        dialCode: selectedCountry?.dialCode || "",
        captchaToken: captchaToken,
      };
      console.log("Submitting form with data:", submissionData);
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submissionData),
      });
      console.log("Received response from server:", response);
      const data = await response.json();

      if (response.ok && data.success) {
        toast.success("Email sent successfully! We'll get back to you soon.");
        closeModal();
      } else {
        toast.error(data.error || "Failed to send email. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error("An error occurred. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const onCaptchaChange = (token: string | null) => {
    setCaptchaToken(token);
    if (token && formErrors.captcha) {
      setFormErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.captcha;
        return newErrors;
      });
    }
  };

  return (
    <>
      <aside className="cd-aside" aria-label="Course fee and enquiry">
        <div className="cd-card">
          <div className="cd-card__buy">
            <div className="cd-fee">
              <p className="cd-fee__label">Course fee</p>
              {price ? (
                <p className={`cd-fee__price${price.length > 22 ? " is-long" : ""}`}>
                  {price}
                  {oldPrice && <del>{oldPrice}</del>}
                </p>
              ) : (
                // no price set yet (e.g. awaiting confirmation): never show a bare "$"
                <p className="cd-fee__price is-text">Contact us for pricing</p>
              )}
              {courseData?.certification === "Nationally Recognised Training" && (
                <p className="cd-fee__note">For detailed information, please refer to Fee Schedule</p>
              )}
            </div>
            <button type="button" className="cd-cta" onClick={openModalCapture}>
              {enrollLabel}
              <ArrowRight aria-hidden="true" />
            </button>
          </div>

          {facts.length > 0 && (
            <div className="cd-facts">
              <h2 className="cd-card__label">Course includes</h2>
              <dl>
                {facts.map(({ key, label, value, Icon }) => (
                  <div key={key} className="cd-fact">
                    <dt>
                      <Icon aria-hidden="true" />
                      {label}
                    </dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <div className="cd-card__extras">
            <div className="cd-pay">
              <h2 className="cd-card__label">Secure payment</h2>
              <Image src={img_2} alt="Accepted payment methods: PayPal, Visa, Mastercard, American Express, Discover" />
            </div>
            <div className="cd-share">
              <h2 className="cd-card__label">Share this course</h2>
              <ul>
                <li>
                  <Link
                    href="https://www.facebook.com/profile.php?id=61583405805847"
                    target="_blank"
                    aria-label="Visit our Facebook page"
                  >
                    <i className="fab fa-facebook-f" aria-hidden="true"></i>
                  </Link>
                </li>
                <li>
                  <Link
                    href="https://www.linkedin.com/company/training-practical-solutions-consultancy/"
                    target="_blank"
                    aria-label="Visit our LinkedIn page"
                  >
                    <i className="fab fa-linkedin-in" aria-hidden="true"></i>
                  </Link>
                </li>
                <li>
                  <Link
                    href="https://www.instagram.com/stella.college/?igsh=a2lhbjYyNmk2amlo&utm_source=qr#"
                    target="_blank"
                    aria-label="Visit our Instagram page"
                  >
                    <i className="fab fa-instagram" aria-hidden="true"></i>
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="cd-card__promo">
            <Image src={img_1} alt="Start your journey with Stella College" sizes="380px" />
          </div>
        </div>
      </aside>

      {isModalOpen &&
        createPortal(
        <div
          className="tg-modal-overlay"
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.6)",
            zIndex: 10050,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px 16px",
          }}
          onClick={closeModal}
        >
          <div
            className="tg-modal-content"
            style={{
              background: "#fff",
              borderRadius: 18,
              maxWidth: showBookingForm ? 640 : 600,
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
              margin: 0,
              boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* HEADER */}
            <div
              style={{
                padding: "20px 24px",
                borderBottom: "1px solid #eee",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <h2 className="mb-0 cd-modal-title">
                {courseData?.enrollLabel || "Request a Callback"}
              </h2>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close"
                className="cd-modal-close"
              >
                <X aria-hidden="true" />
              </button>
            </div>

            {/* 🔥 CONDITIONAL RENDER */}
            <div style={{ padding: "20px" }}>
              {showBookingForm ? (
                // ✅ SENTIO / bookable masterclass → SHOW EMBED FORM
                <iframe
                  src={formUrl}
                  width="100%"
                  height="600"
                  style={{
                    border: "none",
                    borderRadius: "8px",
                  }}
                  title="Sentio Form"
                />
              ) : (
                // ✅ OTHER COURSES → SHOW OLD FORM
                <form onSubmit={handleSubmit}>
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label" htmlFor="course-enquiry-full-name">Full name</label>
                      <input id="course-enquiry-full-name"
                        type="text"
                        className="form-control"
                        name="fullName"
                        value={formValues.fullName}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="col-6">
                      <label className="form-label" htmlFor="course-enquiry-email">Email</label>
                      <input id="course-enquiry-email"
                        type="email"
                        className="form-control"
                        name="email"
                        value={formValues.email}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="col-6">
                      <label className="form-label" htmlFor="course-enquiry-postcode">Postcode</label>
                      <input id="course-enquiry-postcode"
                        type="text"
                        className="form-control"
                        name="postcode"
                        value={formValues.postcode}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label" htmlFor="course-enquiry-phone">Phone</label>
                      <input id="course-enquiry-phone"
                        ref={phoneInputRef}
                        type="tel"
                        className="form-control"
                      />
                    </div>

                    <div className="col-12">
                      <ReCAPTCHA
                        ref={recaptchaRef}
                        sitekey={
                          process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || ""
                        }
                        onChange={onCaptchaChange}
                      />
                    </div>
                  </div>

                  <div className="d-flex justify-content-end mt-4 gap-2">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={closeModal}
                    >
                      Cancel
                    </button>

                    <button type="submit" className="btn btn-primary">
                      Submit
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>,
          document.body,
        )}
      <style>
        {`
      @media (max-width: 767.98px) {
        .tg-modal-content {
          max-width: 100% !important;
        }
        .tg-modal-content iframe {
          height: 68vh !important;
        }
      }
    `}
      </style>
    </>
  );
};

export default Sidebar;
