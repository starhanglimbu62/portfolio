import { useEffect, useRef, type KeyboardEvent, type RefObject } from "react";
import { Link } from "react-router-dom";

import { CloseIcon } from "./icons/CloseIcon";

const links = [
  { label: "Work", to: "/projects" },
  { label: "About", to: "/about" },
  { label: "Certifications", to: "/certifications" },
  { label: "CV", to: "/cv" },
  { label: "Contact", to: "/contact" },
];

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

export function MobileMenu({ open, onClose, triggerRef }: MobileMenuProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const desktopBreakpoint = window.matchMedia("(min-width: 48rem)");
    const handleBreakpointChange = (event: MediaQueryListEvent) => {
      if (event.matches) onClose();
    };
    desktopBreakpoint.addEventListener("change", handleBreakpointChange);

    return () => {
      desktopBreakpoint.removeEventListener("change", handleBreakpointChange);
    };
  }, [open, onClose]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      triggerRef.current?.focus();
      return;
    }

    if (event.key !== "Tab") return;
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (!focusable?.length) {
      event.preventDefault();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div
      aria-label="Site navigation"
      aria-modal="true"
      className="mobile-menu"
      hidden={!open}
      onKeyDown={handleKeyDown}
      ref={dialogRef}
      role="dialog"
    >
      <div className="mobile-menu__header">
        <span className="eyebrow">Navigation</span>
        <button
          aria-label="Close menu"
          className="icon-button"
          onClick={() => {
            onClose();
            triggerRef.current?.focus();
          }}
          type="button"
        >
          <CloseIcon />
        </button>
      </div>
      <nav aria-label="Mobile">
        <ul className="mobile-menu__links">
          {links.map(({ label, to }) => (
            <li key={to}>
              <Link onClick={onClose} to={to}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
