import React from "react";
import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge";
import PriorityBadge from "./PriorityBadge";
import formatDate from "../utils/formatDate";

export default function ComplaintTable({ items }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {["Complaint", "Location", "Priority", "Status", "Reported"].map((name) => (
              <th key={name} className={name === "Reported" ? "numeric" : undefined}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item._id}>
              <td data-label="Complaint">
                <Link className="table-ticket" to={"/admin/complaints/" + item._id}>
                  <span className="ticket-id">{item.ticketId}</span>
                  {item.title}
                </Link>
              </td>
              <td data-label="Location">
                {item.location?.room}
                <small>{item.location?.building}</small>
              </td>
              <td data-label="Priority">
                <PriorityBadge value={item.priority} />
              </td>
              <td data-label="Status">
                <StatusBadge value={item.status} />
              </td>
              <td data-label="Reported" className="numeric">
                {formatDate(item.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
