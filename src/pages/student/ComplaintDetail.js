import React, { useState } from "react";
import { FiStar } from "react-icons/fi";
import TicketDetail from "../../components/TicketDetail";
import Field from "../../components/Field";
import ReasonDialog from "../../components/ReasonDialog";

export default function ComplaintDetail() {
  const [rating, setRating] = useState(0),
    [dialog, setDialog] = useState(false);
  return (
    <TicketDetail back="/complaints">
      {({ ticket, update, busy, error, clearError }) =>
        ticket.status === "Resolved" &&
        !ticket.rating && (
          <section className="panel form-stack">
            <h2>Check the repair</h2>
            <form
              className="form-stack"
              onSubmit={(e) => {
                e.preventDefault();
                update("feedback", {
                  rating,
                  feedback: new FormData(e.currentTarget).get("feedback"),
                });
              }}
            >
              <fieldset className="stars">
                <legend>Rate this repair</legend>
                {[1, 2, 3, 4, 5].map((num) => (
                  <label key={num}>
                    <input
                      type="radio"
                      name="rating"
                      aria-label={num + " stars"}
                      value={num}
                      checked={rating === num}
                      onChange={() => setRating(num)}
                    />
                    <FiStar className={rating >= num ? "filled" : ""} />
                  </label>
                ))}
              </fieldset>
              <Field
                label="Feedback (optional)"
                name="feedback"
                multiline
                rows={2}
                maxLength={500}
              />
              {!dialog && error && (
                <p className="error-text" role="alert">
                  {error}
                </p>
              )}
              <div className="actions">
                <button className="btn" disabled={!rating || busy}>
                  {busy ? "Saving…" : "Submit feedback"}
                </button>
                <button
                  type="button"
                  className="text-button danger"
                  disabled={busy}
                  onClick={() => {
                    clearError();
                    setDialog(true);
                  }}
                >
                  Reopen complaint
                </button>
              </div>
            </form>
            {dialog && (
              <ReasonDialog
                title="Reopen this complaint?"
                hint="It will return to the campus office for a new assignment."
                confirm="Reopen complaint"
                busy={busy}
                error={error}
                onClose={() => {
                  clearError();
                  setDialog(false);
                }}
                onConfirm={async (reason) => {
                  if (await update("reopen", { reason })) setDialog(false);
                }}
              />
            )}
          </section>
        )
      }
    </TicketDetail>
  );
}
