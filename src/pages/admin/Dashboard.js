import React from "react";
import { Link } from "react-router-dom";
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Doughnut, Bar, Line } from "react-chartjs-2";
import {
  FiAlertCircle,
  FiArrowRight,
  FiCheckCircle,
  FiClipboard,
  FiClock,
  FiTool,
} from "react-icons/fi";
import { useResource } from "../../api/local";
import StatCard from "../../components/StatCard";
import ComplaintTable from "../../components/ComplaintTable";
import Loader from "../../components/Loader";
import EmptyState from "../../components/EmptyState";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
);
ChartJS.defaults.font.family = '"DM Sans", Arial, sans-serif';
const monthLabel = (value) =>
  new Date(value + "-15T12:00:00Z").toLocaleString("en-IN", {
    month: "short",
    timeZone: "Asia/Kolkata",
  });

export default function Dashboard() {
  const { data, loading, error, reload } = useResource("/dashboard/stats");
  if (loading) return <Loader />;
  if (error) return <EmptyState text={error} action="Try again" onAction={reload} />;
  const styles = getComputedStyle(document.documentElement);
  const color = (key) => styles.getPropertyValue("--" + key).trim();
  const statusColors = ["pending", "assigned", "progress", "resolved", "rejected"].map(color);
  const count = (status) => data.status.find((row) => row.label === status)?.count || 0;
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    color: color("ink-soft"),
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: color("ink"),
        titleColor: color("surface"),
        bodyColor: color("surface"),
      },
    },
  };
  const axis = {
    grid: { color: color("border") },
    border: { display: false },
    ticks: { precision: 0, color: color("muted") },
    beginAtZero: true,
  };
  const labelsAxis = {
    grid: { display: false },
    border: { display: false },
    ticks: { color: color("ink-soft") },
  };
  const figures = [
    ["Total", data.total, FiClipboard, "plain"],
    ["Pending", count("Pending"), FiClock, "pending"],
    ["In Progress", count("In Progress"), FiTool, "in-progress"],
    ["Resolved", count("Resolved"), FiCheckCircle, "resolved"],
    ["Urgent open", data.urgent, FiAlertCircle, "urgent"],
  ];
  return (
    <>
      <div className="page-intro">
        <div>
          <p className="eyebrow">Maintenance desk</p>
          <h2>Campus overview</h2>
        </div>
        <Link className="btn secondary small" to="/admin/complaints">
          Open register <FiArrowRight />
        </Link>
      </div>
      <div className="stats">
        {figures.map(([label, value, icon, tone]) => (
          <StatCard key={label} {...{ label, value, icon, tone }} />
        ))}
      </div>
      <div className="charts">
        <section className="panel">
          <h2>Complaints by status</h2>
          <div className="donut-layout">
            <div className="donut">
              <Doughnut
                aria-label="Complaints by status"
                data={{
                  labels: data.status.map((r) => r.label),
                  datasets: [
                    {
                      data: data.status.map((r) => r.count),
                      backgroundColor: statusColors,
                      borderColor: color("surface"),
                      borderWidth: 3,
                    },
                  ],
                }}
                options={{ ...options, cutout: "76%" }}
              />
              <div className="donut-total">
                <b>{data.total}</b>
                <small>tickets</small>
              </div>
            </div>
            <ul className="chart-key">
              {data.status.map((r, i) => (
                <li key={r.label}>
                  <i style={{ backgroundColor: statusColors[i] }} />
                  {r.label}
                  <strong>{r.count}</strong>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section className="panel">
          <h2>Complaints by category</h2>
          <div className="chart-height">
            <Bar
              aria-label="Complaint counts by category"
              data={{
                labels: data.category.map((r) => r.label),
                datasets: [
                  {
                    label: "Tickets",
                    data: data.category.map((r) => r.count),
                    backgroundColor: color("primary"),
                    borderRadius: 3,
                    maxBarThickness: 12,
                  },
                ],
              }}
              options={{ ...options, indexAxis: "y", scales: { x: axis, y: labelsAxis } }}
            />
          </div>
        </section>
        <section className="panel">
          <h2>Reports over six months</h2>
          <div className="chart-height">
            <Line
              aria-label="Reports in each of the last six months"
              data={{
                labels: data.trend.map((r) => monthLabel(r.label)),
                datasets: [
                  {
                    label: "Reports",
                    data: data.trend.map((r) => r.count),
                    borderColor: color("primary"),
                    pointBackgroundColor: color("surface"),
                    pointBorderColor: color("primary"),
                    borderWidth: 2,
                    pointRadius: 4,
                  },
                ],
              }}
              options={{ ...options, scales: { x: labelsAxis, y: axis } }}
            />
          </div>
        </section>
        <section className="panel time-panel">
          <FiClock />
          <h2>Average resolution time</h2>
          <strong>
            {data.averageHours ?? "—"}
            {data.averageHours !== null && <small>hrs</small>}
          </strong>
          <p>
            {data.averageHours === null
              ? "No repairs have been resolved yet."
              : "Time from the original report to the latest repair, across currently resolved tickets."}
          </p>
        </section>
      </div>
      <div className="section-heading">
        <h2>Recent complaints</h2>
        <Link to="/admin/complaints">
          View all <FiArrowRight />
        </Link>
      </div>
      {data.recent.length ? (
        <ComplaintTable items={data.recent} />
      ) : (
        <EmptyState text="New reports will appear here." />
      )}
    </>
  );
}
