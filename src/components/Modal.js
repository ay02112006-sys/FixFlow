import React, { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { FiX } from "react-icons/fi";

export default function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  const heading = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current.focus();
    function keydown(event) {
      if (event.key === "Escape") closeRef.current();
      if (event.key !== "Tab") return;
      const items = ref.current.querySelectorAll(
        "button:not(:disabled), input:not(:disabled), select, textarea, a[href], [tabindex='0']",
      );
      const first = items[0],
        last = items[items.length - 1];
      if (
        event.shiftKey &&
        (document.activeElement === first || document.activeElement === ref.current)
      ) {
        event.preventDefault();
        last?.focus();
      }
      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
    document.addEventListener("keydown", keydown);
    return () => {
      document.removeEventListener("keydown", keydown);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);
  return createPortal(
    <div
      className="modal-back"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeRef.current();
      }}
    >
      <section
        className="modal"
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={heading}
        tabIndex={-1}
      >
        <header>
          <h2 id={heading}>{title}</h2>
          <button className="icon-button" aria-label="Close dialog" onClick={onClose}>
            <FiX />
          </button>
        </header>
        {children}
      </section>
    </div>,
    document.body,
  );
}
