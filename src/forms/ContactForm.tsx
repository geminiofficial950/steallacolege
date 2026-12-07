'use client';
import { handleContactFormAction } from '@/app/actions/sendContactEmail';
import BtnArrow from '@/svg/BtnArrow';
import React, { useActionState } from 'react';

export default function ContactForm() {
  const [state, formAction] = useActionState(handleContactFormAction, { success: false });

  return (
    <form action={formAction} id="contact-form" className="contact-form">
      {/* Row 1 — Name, Phone, Email */}
      <div className="form-row">
        <div className="form-grp">
          {/* labels for screen readers: the placeholder disappears once you type (WCAG 3.3.2) */}
          <label htmlFor="contact-name" className="visually-hidden-a11y">Name (required)</label>
          <input id="contact-name" name="user_name" type="text" autoComplete="name" placeholder="Name *" required />
        </div> 
       
        <div className="form-grp">
          <label htmlFor="contact-phone" className="visually-hidden-a11y">Phone number (required)</label>
          <input id="contact-phone" name="user_phone" type="tel" autoComplete="tel" placeholder="Phone number *" required />
        </div>
        <div className="form-grp">
          <label htmlFor="contact-email" className="visually-hidden-a11y">Email address (required)</label>
          <input id="contact-email" name="user_email" type="email" autoComplete="email" placeholder="E-mail *" required />
        </div>
      </div>

      {/* Row 2 — Textarea */}
      <div className="form-row">
        <div className="form-grp w-full">
          <label htmlFor="contact-message" className="visually-hidden-a11y">How can we help you? (required)</label>
          <textarea
            id="contact-message"
            name="message"
            placeholder="How can we help you?"
            required
          ></textarea>
        </div>
      </div>

      {/* Submit Button */}
      <button type="submit" className="btn btn-two arrow-btn">
        Submit Now <BtnArrow />
      </button>

      {/* Response messages */}
      {/* announced by screen readers when they appear (WCAG 3.3.1 / 4.1.2) */}
      <div role="status" aria-live="polite">
        {state.success && <p className="text-success mt-2">Message sent successfully!</p>}
      </div>
      <div role="alert">
        {state.error && <p className="text-danger mt-2">Error: {state.error}</p>}
      </div>

      {/* ✅ Responsive CSS */}
      <style jsx>{`
        .contact-form {
          width: 100%;
        }

        .form-row {
          display: flex;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 15px;
        }

        .form-grp {
          flex: 1;
          min-width: 250px;
        }

        .form-grp input,
        .form-grp textarea {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #ccc;
          border-radius: 6px;
          font-size: 15px;
        }

        textarea {
          min-height: 120px;
          resize: vertical;
        }

        @media (max-width: 768px) {
          .form-row {
            flex-direction: column;
          }

          .form-grp {
            width: 100%;
            min-width: 100%;
          }

          button {
            width: 100%;
          }
        }
      `}</style>
    </form>
  );
}
