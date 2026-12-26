import React, { useState } from "react";
import { FiTool } from "react-icons/fi";
import TicketDetail from "../../components/TicketDetail";
import Field from "../../components/Field";
import ImageUploader from "../../components/ImageUploader";

export default function TaskDetail() {
  const [files, setFiles] = useState([]);
  return (
    <TicketDetail back="/tasks">
      {({ ticket, update, busy, error }) =>
        ["Assigned", "In Progress"].includes(ticket.status) && (
          <section className="panel form-stack">
            <div className="panel-title">
              <FiTool />
              <h2>Work update</h2>
            </div>
            {ticket.status === "Assigned" ? (
              <div>
                <button className="btn" disabled={busy} onClick={() => update("start", {})}>
                  {busy ? "Starting…" : "Start work"}
                </button>
              </div>
            ) : (
              <form
                className="form-stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  const body = new FormData(e.currentTarget);
                  for (const file of files) body.append("proof", file);
                  update("resolve", body);
                }}
              >
                <Field
                  label="Resolution note"
                  name="resolutionNote"
                  multiline
                  required
                  maxLength={1000}
                  rows={3}
                />
                <ImageUploader label="Proof photos" files={files} onChange={setFiles} required />
                <small>Add at least one photo of the completed repair.</small>
                <div>
                  <button className="btn" disabled={busy || !files.length}>
                    {busy ? "Saving repair…" : "Mark resolved"}
                  </button>
                </div>
              </form>
            )}
            {error && (
              <p className="error-text" role="alert">
                {error}
              </p>
            )}
          </section>
        )
      }
    </TicketDetail>
  );
}
