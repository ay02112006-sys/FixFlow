import React from "react";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiMapPin,
  FiCamera,
  FiCheck,
  FiClipboard,
  FiClock,
  FiGrid,
  FiTool,
} from "react-icons/fi";
import Navbar from "../components/Navbar";
import Logo from "../components/Logo";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { roleHome } from "../utils/constants";

const steps = [
  ["Report the issue", "Choose the room, describe the fault and add a photo."],
  [
    "It gets assigned",
    "The campus office sets a priority and picks the right person.",
  ],
  [
    "Follow the repair",
    "See when the maintenance team starts work on your ticket.",
  ],
  ["Check the fix", "View the proof, leave a rating or reopen the ticket."],
];
const features = [
  [FiGrid, "Room QR codes", "Scan at the door to report a fault in that room."],
  [FiClock, "Ticket history", "Find every handover and update in one place."],
  [FiCamera, "Photo evidence", "Show the fault and see the completed repair."],
  [
    FiClipboard,
    "One staff worklist",
    "Keep assigned jobs, locations and priorities together.",
  ],
];
export default function Home() {
  const { user } = useAuth();
  return (
    <div className="home">
      <Navbar />
      <main>
        <section className="wrap hero">
          <div className="hero-copy">
            <div className="eyebrow with-line">Campus maintenance</div>
            <h1>
              Report it.
              <br />
              Track it. <em>Fixed.</em>
            </h1>
            <p>
              From a leaking tap to a faulty projector, report a campus issue
              and follow the repair.
            </p>
            <div className="actions">
              <Link
                className="btn accent-btn"
                to={
                  user && user.role !== "student"
                    ? roleHome[user.role]
                    : "/report"
                }
              >
                {user && user.role !== "student"
                  ? "Open workspace"
                  : "Report an issue"}{" "}
                <FiArrowRight />
              </Link>
              {(!user || user.role === "student") && (
                <Link
                  className="btn secondary"
                  to={user ? roleHome[user.role] : "/login"}
                >
                  {user ? "My workspace" : "Try demo"}
                </Link>
              )}
            </div>
          </div>
          <div className="ticket-board">
            <svg className="seal" viewBox="0 0 100 100" aria-hidden="true">
              <path
                d="M50 3 59 13 72 8 76 22 90 24 87 38 98 47 88 57 93 71 78 74 75 89 61 85 51 98 41 86 27 92 23 77 8 75 12 60 2 52 12 41 6 27 21 24 24 10 39 14Z"
                fill="#ffce44"
                stroke="currentColor"
                strokeWidth="2.5"
              />
              <g fill="currentColor">
                <ellipse cx="39" cy="42" rx="3.5" ry="8" />
                <ellipse cx="60" cy="42" rx="3.5" ry="8" />
              </g>
              <path
                d="M30 55 Q49 84 70 55"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
            <div className="board-rail">
              <span className="rail-dot" />
              Campus work order
            </div>
            <div className="work-ticket">
              <div className="ticket-top">
                <div>
                  <small className="eyebrow">Ticket number</small>
                  <b>FF-0042</b>
                </div>
                <div className="barcode" aria-hidden="true">
                  {[2, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 3, 1, 1, 2, 3, 1, 2].map(
                    (n, i) => (
                      <i key={i} style={{ width: n }} />
                    ),
                  )}
                </div>
              </div>
              <div className="ticket-mid">
                <div className="ticket-category">
                  <FiTool />
                  Projector &amp; AV
                </div>
                <h2>Projector not working</h2>
                <p>
                  <FiMapPin />
                  Room 204 <span> / </span> Main Block
                </p>
              </div>
              <div className="ticket-bottom">
                <div className="ticket-status">
                  <small className="eyebrow">Repair status</small>
                  <StatusBadge value="In Progress" />
                </div>
                <ol className="progress-steps">
                  {["Pending", "Assigned", "In Progress", "Resolved"].map(
                    (step, i) => (
                      <li
                        key={step}
                        className={i < 2 ? "done" : i === 2 ? "current" : ""}
                      >
                        <i>{i < 2 && <FiCheck />}</i>
                        <span>{step}</span>
                      </li>
                    ),
                  )}
                </ol>
              </div>
            </div>
            <div className="board-caption">
              <span>Sample ticket</span>
              <span aria-hidden="true">FF / 0042</span>
            </div>
          </div>
        </section>
        <section id="how" className="how-section">
          <div className="wrap">
            <h2>How it works</h2>
            <ol className="steps">
              {steps.map(([title, text], i) => (
                <li key={title}>
                  <span className="step-number">0{i + 1}</span>
                  {React.createElement(
                    [FiClipboard, FiGrid, FiTool, FiCheck][i],
                  )}
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section className="wrap features">
          <h2>Inside FixFlow</h2>
          <div>
            {features.map(([Icon, title, text]) => (
              <article key={title}>
                <Icon />
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <Logo />
          <span>Campus maintenance desk</span>
          <a href="#how">
            How it works <FiArrowRight />
          </a>
        </div>
      </footer>
    </div>
  );
}
