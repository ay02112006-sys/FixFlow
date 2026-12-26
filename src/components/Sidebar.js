import React, { useEffect, useRef } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  FiActivity,
  FiClipboard,
  FiFilePlus,
  FiGrid,
  FiMapPin,
  FiTool,
  FiUsers,
  FiX,
  FiArrowUpRight,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";

const links = {
  student: [
    ["/complaints", "My complaints", FiClipboard],
    ["/report", "Report an issue", FiFilePlus],
  ],
  admin: [
    ["/admin", "Dashboard", FiGrid],
    ["/admin/complaints", "All complaints", FiClipboard],
    ["/admin/staff", "Manage staff", FiUsers],
    ["/admin/locations", "Locations & QR", FiMapPin],
  ],
  staff: [["/tasks", "My tasks", FiTool]],
};
export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    ref.current.querySelector(".drawer-close").focus();
    const close = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab") {
        const links = Array.from(ref.current.querySelectorAll("a,button"));
        if (event.shiftKey && document.activeElement === links[0]) {
          event.preventDefault();
          links.at(-1).focus();
        }
        if (!event.shiftKey && document.activeElement === links.at(-1)) {
          event.preventDefault();
          links[0].focus();
        }
      }
    };
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("keydown", close);
      previous?.focus();
    };
  }, [open, onClose]);
  return (
    <>
      {open && <button className="scrim" aria-label="Close navigation" onClick={onClose} />}
      <aside ref={ref} className={"sidebar" + (open ? " is-open" : "")}>
        <div className="sidebar-head">
          <Logo />
          <button className="icon-button drawer-close" onClick={onClose} aria-label="Close menu">
            <FiX />
          </button>
        </div>
        <div className="sidebar-section">Workspace</div>
        <nav aria-label="Workspace">
          {links[user.role].map(([url, label, Icon]) => (
            <NavLink key={url} end={url === "/admin"} to={url} onClick={onClose}>
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <FiActivity />
          <span>Campus maintenance</span>
          <Link to="/" title="Go to home" aria-label="Go to home">
            <FiArrowUpRight />
          </Link>
        </div>
      </aside>
    </>
  );
}
