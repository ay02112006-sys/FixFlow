import React, { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { FiArrowRight, FiKey, FiUserPlus } from "react-icons/fi";
import { api, errorText } from "../api/local";
import { useAuth } from "../context/AuthContext";
import { afterLogin } from "../utils/constants";
import { demoLogins } from "../api/demo";
import Navbar from "./Navbar";
import Field from "./Field";
import Loader from "./Loader";

export default function AuthForm({ register = false }) {
  const { user, signIn, loading } = useAuth();
  const { state } = useLocation();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate replace to={afterLogin(user, state?.from)} />;
  async function submit(event, demo) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const body =
        demo || Object.fromEntries(new FormData(event.currentTarget));
      const response = await api.post(
        register ? "/auth/register" : "/auth/login",
        body,
      );
      signIn(response.data.data);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Navbar />
      <main className="auth-wrap">
        <div className="auth-intro">
          <div className="eyebrow with-line">Campus maintenance</div>
          <h1>{register ? "Open your account." : "Your campus workspace."}</h1>
          <p>
            {register
              ? "Use your campus details to report faults and follow your repairs."
              : "Sign in to see your reports, assigned work or maintenance desk."}
          </p>
        </div>
        <section className="panel auth-panel">
          <div className="panel-title">
            {register ? <FiUserPlus /> : <FiKey />}
            <h2>{register ? "Create account" : "Login"}</h2>
          </div>
          <div className="quick">
            {!register && (
              <>
                <strong>Try a demo profile</strong>
                <div>
                  {["student", "staff", "admin"].map((role) => (
                    <button
                      type="button"
                      key={role}
                      disabled={busy || loading}
                      onClick={(e) =>
                        submit(
                          e,
                          demoLogins.find((d) => d.role === role),
                        )
                      }
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </>
            )}
            <small>
              Local demo · Data stays in this browser. Use sample details only.
            </small>
          </div>
          {loading ? (
            <Loader />
          ) : (
            <form className="form-stack" onSubmit={submit}>
              {register && (
                <Field
                  label="Full name"
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={80}
                />
              )}
              <Field
                label="Email address"
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
              />
              <Field
                label="Password"
                name="password"
                type="password"
                autoComplete={register ? "new-password" : "current-password"}
                required
                minLength={register ? 8 : 1}
              />
              {register && (
                <>
                  <small>Use at least 8 characters for your password.</small>
                  <div className="form-grid">
                    <Field
                      label="Designation"
                      name="designation"
                      options={["Student", "Faculty"]}
                    />
                    <Field
                      label="Phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      required
                      maxLength={18}
                    />
                  </div>
                  <Field
                    label="Department"
                    name="department"
                    required
                    maxLength={100}
                  />
                </>
              )}
              {error && (
                <p className="error-text" role="alert">
                  {error}
                </p>
              )}
              <button className="btn" disabled={busy}>
                {busy ? "Please wait…" : register ? "Create account" : "Login"}{" "}
                <FiArrowRight />
              </button>
            </form>
          )}
          <p className="form-foot">
            {register
              ? "Already registered? "
              : "New student or faculty member? "}
            <Link state={state} to={register ? "/login" : "/register"}>
              {register ? "Login" : "Create an account"}
            </Link>
          </p>
        </section>
      </main>
    </>
  );
}
