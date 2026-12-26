import React from "react";
import { Link } from "react-router-dom";

export default function Logo() {
  return (
    <Link to="/" className="logo" aria-label="FixFlow home">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <rect width="40" height="40" rx="6" className="logo-block" />
        <path d="m9 21 7 7 15-17h-7l-8 9-3-3z" className="logo-check" />
      </svg>
      FixFlow
    </Link>
  );
}
