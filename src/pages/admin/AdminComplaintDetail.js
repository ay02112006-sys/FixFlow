import React, { useState } from "react";
import { useResource } from "../../api/local";
import { priorities } from "../../utils/constants";
import TicketDetail from "../../components/TicketDetail";
import ReasonDialog from "../../components/ReasonDialog";
import Field from "../../components/Field";

export default function AdminComplaintDetail() {
  const staff = useResource("/users/staff");
  const [dialog, setDialog] = useState(false);
  return (
    <TicketDetail back="/admin/complaints">
      {({ ticket, update, busy, error, clearError }) =>
        !["Resolved", "Rejected"].includes(ticket.status) && (
          <section className="panel form-stack">
            <h2>Assignment &amp; priority</h2>
            <form
              className="form-stack"
              onSubmit={async (e) => {
                e.preventDefault();
                if (await update("assign", Object.fromEntries(new FormData(e.currentTarget))))
                  staff.reload();
              }}
            >
              <div className="form-grid">
                <Field
                  label="Priority"
                  name="priority"
                  options={priorities}
                  defaultValue={ticket.priority}
                />
                <Field
                  label="Assigned staff"
                  name="staff"
                  disabled={staff.loading || !!staff.error}
                  options={(staff.data || [])
                    .filter((person) => person.isActive || person._id === ticket.assignedTo?._id)
                    .map((person) => [
                      person._id,
                      person.name +
                        " · " +
                        person.openTasks +
                        " open" +
                        (person.isActive ? "" : " · inactive"),
                    ])}
                  defaultValue={ticket.assignedTo?._id || ""}
                  key={staff.data ? "ready" : "loading"}
                >
                  <option value="">
                    {staff.loading ? "Loading staff…" : "Keep current assignment"}
                  </option>
                </Field>
              </div>
              {staff.error && (
                <p className="error-text">
                  {staff.error}{" "}
                  <button type="button" className="text-button" onClick={staff.reload}>
                    Retry
                  </button>
                </p>
              )}
              {!dialog && error && (
                <p className="error-text" role="alert">
                  {error}
                </p>
              )}
              <div className="actions">
                <button className="btn" disabled={busy}>
                  {busy ? "Saving…" : "Save changes"}
                </button>
                <button
                  className="text-button danger"
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    clearError();
                    setDialog(true);
                  }}
                >
                  Reject complaint
                </button>
              </div>
            </form>
            {dialog && (
              <ReasonDialog
                title="Reject this complaint?"
                hint="The reporter will see your reason in the ticket history."
                confirm="Reject complaint"
                error={error}
                busy={busy}
                onClose={() => {
                  clearError();
                  setDialog(false);
                }}
                onConfirm={async (reason) => {
                  if (await update("reject", { reason })) setDialog(false);
                }}
              />
            )}
          </section>
        )
      }
    </TicketDetail>
  );
}
