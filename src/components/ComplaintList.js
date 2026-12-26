import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiChevronLeft, FiChevronRight, FiPlus, FiSearch } from "react-icons/fi";
import { useResource } from "../api/local";
import { categories, placeName, priorities, statuses } from "../utils/constants";
import ComplaintCard from "./ComplaintCard";
import ComplaintTable from "./ComplaintTable";
import Field from "./Field";
import Loader from "./Loader";
import EmptyState from "./EmptyState";

export default function ComplaintList({ role }) {
  const admin = role === "admin",
    staff = role === "staff";
  const navigate = useNavigate();
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);
  const locations = useResource(admin || staff ? "/locations" : null);
  const base = admin ? "/complaints" : staff ? "/complaints/assigned" : "/complaints/mine";
  const tickets = useResource(base + "?" + new URLSearchParams({ ...filters, page }));
  function change(name, value) {
    setFilters((current) => ({ ...current, [name]: value }));
    setPage(1);
  }
  function clear() {
    setFilters({});
    setPage(1);
  }
  function filter(name, label, options) {
    return (
      <Field
        label={label}
        options={options}
        value={filters[name] || ""}
        onChange={(e) => change(name, e.target.value)}
      >
        <option value="">All</option>
      </Field>
    );
  }
  const hasFilters = Object.values(filters).some(Boolean);
  return (
    <>
      <div className="page-intro">
        <div>
          <p className="eyebrow">
            {admin ? "Maintenance desk" : staff ? "Maintenance staff" : "Reporter workspace"}
          </p>
          <h2>{admin ? "Complaint register" : staff ? "Assigned work" : "Your reports"}</h2>
        </div>
        {role === "student" && (
          <Link className="btn" to="/report">
            <FiPlus />
            Report an issue
          </Link>
        )}
      </div>
      <section className="panel filters">
        <label className="search">
          <FiSearch />
          <input
            type="search"
            aria-label="Search by ticket ID or title"
            placeholder="Search by ticket ID or title"
            value={filters.search || ""}
            onChange={(e) => change("search", e.target.value)}
          />
        </label>
        <div className="filter-row">
          {filter("status", "Status", statuses)}
          {(admin || staff) && filter("priority", "Priority", priorities)}
          {admin && filter("category", "Category", categories)}
          {admin &&
            filter("building", "Building", [
              ...new Set((locations.data || []).map((loc) => loc.building)),
            ])}
          {staff &&
            filter(
              "location",
              "Location",
              (locations.data || []).map((loc) => [loc._id, placeName(loc)]),
            )}
          {staff && (
            <Field
              label="Reported on (IST)"
              type="date"
              value={filters.date || ""}
              onChange={(e) => change("date", e.target.value)}
            />
          )}
          {hasFilters && (
            <button className="text-button" onClick={clear}>
              Clear filters
            </button>
          )}
        </div>
        {locations.error && (
          <div className="error-text">
            {locations.error}{" "}
            <button className="text-button" onClick={locations.reload}>
              Retry locations
            </button>
          </div>
        )}
      </section>
      {tickets.loading ? (
        <Loader />
      ) : tickets.error ? (
        <EmptyState text={tickets.error} action="Try again" onAction={tickets.reload} />
      ) : !tickets.data.items.length ? (
        <EmptyState
          text={
            hasFilters
              ? "No tickets match these filters."
              : staff
                ? "You have no assigned tasks."
                : "No complaints have been reported yet."
          }
          action={hasFilters ? "Clear filters" : role === "student" ? "Report an issue" : null}
          onAction={hasFilters ? clear : () => navigate("/report")}
        />
      ) : (
        <>
          <div className="list-count">
            {tickets.data.total} {tickets.data.total === 1 ? "ticket" : "tickets"}
          </div>
          {admin ? (
            <ComplaintTable items={tickets.data.items} />
          ) : (
            <div className="complaint-grid">
              {tickets.data.items.map((ticket) => (
                <ComplaintCard
                  key={ticket._id}
                  ticket={ticket}
                  url={(staff ? "/tasks/" : "/complaints/") + ticket._id}
                />
              ))}
            </div>
          )}
          {tickets.data.pages > 1 && (
            <div className="pagination">
              <button
                className="btn secondary small"
                disabled={tickets.data.page <= 1}
                onClick={() => setPage(tickets.data.page - 1)}
              >
                <FiChevronLeft />
                Previous
              </button>
              <span>
                Page {tickets.data.page} of {tickets.data.pages}
              </span>
              <button
                className="btn secondary small"
                disabled={tickets.data.page >= tickets.data.pages}
                onClick={() => setPage(tickets.data.page + 1)}
              >
                Next
                <FiChevronRight />
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}
