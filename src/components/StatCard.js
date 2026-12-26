import React from "react";
export default function StatCard({ label, value, icon: Icon, tone = "plain" }) {
  return (
    <div className="stat">
      <div className={"stat-icon " + tone}>
        <Icon />
      </div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
