"use client";

import { useEffect, useRef } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
  type: "trainer" | "admin" | "form";
}

const DIALOG_LABELS: Record<Props["type"], string> = {
  trainer: "Book a time with a trainer",
  admin: "Book a time with administration",
  form: "Support request form",
};

const CalendarModal = ({ open, onClose, type }: Props) => {
  const closeRef = useRef<HTMLButtonElement>(null);

  // keyboard: focus moves into the dialog when it opens, and Escape closes it (WCAG 2.1.1 / 2.4.3)
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus?.(); // back to the button that opened it
    };
  }, [open, onClose]);

  if (!open) return null;

  let content;

 if (type === "trainer") {
  content = (
    <iframe
      title="Book a time with a trainer (Google Calendar)"
      src="https://calendar.google.com/calendar/appointments/AcZssZ2syOrC1f_S9va3LH-CRib_PdOLyQnugRWNsdE=?gv=true"
      width="100%"
      height="600"
      style={{ border: 0 }}
    />
  );
}


  if (type === "admin") {
    content = (
      <iframe
        title="Book a time with administration (Google Calendar)"
        src="https://calendar.google.com/calendar/appointments/AcZssZ2CbFggkupDvNeXadfeydMnxbSfgZC4VUB-BE4=?gv=true"
        width="100%"
        height="600"
        style={{ border: 0 }}
      />
    );
  }

  if (type === "form") {
    content = (
      <iframe
        title="Support request form (Google Form)"
        src="https://docs.google.com/forms/d/e/1FAIpQLSeCYq_v25mr9sLUEBb0K2syB1HLLgtyFgLMEAL40OmfttJSTQ/viewform?embedded=true"
        width="100%"
        height="600"
        style={{ border: 0 }}
      />
    );
  }

  return (
    <div style={overlayStyle}>
      <div style={modalStyle} role="dialog" aria-modal="true" aria-label={DIALOG_LABELS[type]}>
        <button ref={closeRef} type="button" onClick={onClose} style={closeBtn} aria-label="Close">
          <span aria-hidden="true">✕</span>
        </button>
        {content}
      </div>
    </div>
  );
};

export default CalendarModal;

const overlayStyle: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  background: "rgba(0,0,0,0.6)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 99999,
};

const modalStyle: React.CSSProperties = {
  background: "#fff",
  width: "80%",
  maxWidth: "900px",
  height: "80%",
  borderRadius: "10px",
  overflow: "hidden",
  position: "relative",
};

const closeBtn: React.CSSProperties = {
  position: "absolute",
  top: "10px",
  right: "15px",
  fontSize: "20px",
  background: "transparent",
  border: "none",
  cursor: "pointer",
};
