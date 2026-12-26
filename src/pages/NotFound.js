import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="wrap pad">
        <p className="eyebrow">404</p>
        <h1>Page not found</h1>
        <p>This link does not lead to a FixFlow page.</p>
        <Link className="btn" to="/">
          Go to home
        </Link>
      </main>
    </>
  );
}
