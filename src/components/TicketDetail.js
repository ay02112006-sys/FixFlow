import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiClipboard, FiMapPin, FiStar, FiTool } from "react-icons/fi";
import { api, errorText, useResource } from "../api/local";
import { useToast } from "../context/ToastContext";
import { placeName } from "../utils/constants";
import formatDate from "../utils/formatDate";
import StatusBadge from "./StatusBadge";
import PriorityBadge from "./PriorityBadge";
import Lightbox from "./Lightbox";
import Timeline from "./Timeline";
import Loader from "./Loader";
import EmptyState from "./EmptyState";

export default function TicketDetail({ back, children }) {
  const { id } = useParams();
  const resource = useResource("/complaints/" + id);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const toast = useToast();
  async function update(action, body) {
    if (busy) return false;
    setBusy(true);
    setError("");
    try {
      const { data } = await api.put("/complaints/" + id + "/" + action, body);
      toast(data.message);
      resource.reload();
      return true;
    } catch (err) {
      setError(errorText(err));
      return false;
    } finally {
      setBusy(false);
    }
  }
  if (resource.loading) return <Loader />;
  if (resource.error)
    return <EmptyState text={resource.error} action="Try again" onAction={resource.reload} />;
  const ticket = resource.data;
  return (
    <>
      <Link className="back-link" to={back}>
        <FiArrowLeft />
        Back to {back === "/tasks" ? "tasks" : "complaints"}
      </Link>
      <div className="detail-head">
        <div className="row">
          <span className="ticket-id">{ticket.ticketId}</span>
          <StatusBadge value={ticket.status} />
          <PriorityBadge value={ticket.priority} />
        </div>
        <h2>{ticket.title}</h2>
        <p className="place">
          <FiMapPin />
          {placeName(ticket.location)}
        </p>
      </div>
      <div className="detail-grid">
        <div className="stack">
          <section className="panel">
            <div className="panel-title">
              <FiClipboard />
              <h2>Report details</h2>
            </div>
            <p className="preserve">{ticket.description}</p>
            <dl className="facts">
              <div>
                <dt>Reported by</dt>
                <dd>{ticket.reportedBy?.name}</dd>
              </div>
              <div>
                <dt>Reported on</dt>
                <dd>{formatDate(ticket.createdAt, true)}</dd>
              </div>
              <div>
                <dt>Category</dt>
                <dd>{ticket.category}</dd>
              </div>
              <div>
                <dt>Assigned staff</dt>
                <dd>{ticket.assignedTo?.name || "Awaiting assignment"}</dd>
              </div>
            </dl>
            {!!ticket.images.length && <Lightbox photos={ticket.images} />}
          </section>
          {ticket.rejectReason && (
            <section className="panel">
              <h2>Reason for rejection</h2>
              <p className="preserve">{ticket.rejectReason}</p>
            </section>
          )}
          {ticket.status === "Resolved" && (
            <section className="panel">
              <div className="panel-title">
                <FiTool />
                <h2>Repair record</h2>
              </div>
              <p className="preserve">{ticket.resolutionNote}</p>
              <small>{formatDate(ticket.resolvedAt, true)}</small>
              <Lightbox photos={ticket.proofImages} label="Resolution proof" />
            </section>
          )}
          {ticket.rating && (
            <section className="panel">
              <div className="panel-title">
                <FiStar />
                <h2>Reporter feedback</h2>
              </div>
              <strong>{ticket.rating} / 5 stars</strong>
              {ticket.feedback && <p className="preserve">{ticket.feedback}</p>}
            </section>
          )}
          {children({ ticket, update, busy, error, clearError: () => setError("") })}
        </div>
        <Timeline entries={ticket.statusHistory} />
      </div>
    </>
  );
}
