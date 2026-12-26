import React from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiMapPin } from "react-icons/fi";
import { placeName } from "../utils/constants";
import formatDate from "../utils/formatDate";
import PriorityBadge from "./PriorityBadge";
import StatusBadge from "./StatusBadge";

export default function ComplaintCard({ ticket, url }) {
  return (
    <article className="complaint-card">
      <div className="card-top">
        <span className="ticket-id">{ticket.ticketId}</span>
        <StatusBadge value={ticket.status} />
      </div>
      <h3>
        <Link to={url}>{ticket.title}</Link>
      </h3>
      <p className="place">
        <FiMapPin />
        {placeName(ticket.location)}
      </p>
      <div className="card-bottom">
        <PriorityBadge value={ticket.priority} />
        <small>{formatDate(ticket.createdAt)}</small>
        <Link className="icon-button" aria-label={"Open " + ticket.ticketId} to={url}>
          <FiArrowRight />
        </Link>
      </div>
    </article>
  );
}
