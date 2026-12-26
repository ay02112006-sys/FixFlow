import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { roleHome } from "../utils/constants";
import Loader from "./Loader";
import EmptyState from "./EmptyState";

export default function ProtectedRoute({ role }) {
  const { user, loading, authError, retry } = useAuth();
  const location = useLocation();
  if (loading)
    return (
      <main className="wrap pad">
        <Loader />
      </main>
    );
  if (authError) return <EmptyState text={authError} action="Try again" onAction={retry} />;
  if (!user)
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (user.role !== role) return <Navigate to={roleHome[user.role]} replace />;
  return <Outlet />;
}
