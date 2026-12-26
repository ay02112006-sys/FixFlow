import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiArrowUpRight, FiLogOut, FiMenu } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { roleHome, roleName } from "../utils/constants";
import Logo from "./Logo";

export default function Navbar({ title, onMenu }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!title)
    return (
      <header className="public-nav">
        <div className="wrap nav-inner">
          <Logo />
          <nav aria-label="Main navigation">
            <a className="how-link" href="/#how">
              How it works
            </a>
            <Link className="btn secondary small" to={user ? roleHome[user.role] : "/login"}>
              {user ? "My workspace" : "Login"} <FiArrowUpRight />
            </Link>
          </nav>
        </div>
      </header>
    );
  return (
    <header className="topbar">
      <div className="row">
        <button className="icon-button mobile-menu" onClick={onMenu} aria-label="Open navigation">
          <FiMenu />
        </button>
        <h1>{title}</h1>
      </div>
      <div className="account">
        <span className="user-name" title={user.name}>
          {user.name}
        </span>
        <span className="role-chip">{roleName(user)}</span>
        <button
          className="icon-button"
          title="Log out"
          aria-label="Log out"
          onClick={() => {
            logout();
            navigate("/login", { replace: true });
          }}
        >
          <FiLogOut />
        </button>
      </div>
    </header>
  );
}
