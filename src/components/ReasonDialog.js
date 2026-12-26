import React from "react";
import Modal from "./Modal";
import Field from "./Field";

export default function ReasonDialog({ title, hint, confirm, onClose, onConfirm, busy, error }) {
  return (
    <Modal
      title={title}
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      <p>{hint}</p>
      <form
        className="form-stack"
        onSubmit={(e) => {
          e.preventDefault();
          onConfirm(new FormData(e.currentTarget).get("reason"));
        }}
      >
        <Field label="Reason" multiline name="reason" maxLength={600} rows={3} required />
        {error && (
          <p className="error-text" role="alert">
            {error}
          </p>
        )}
        <div className="actions">
          <button className="btn" disabled={busy}>
            {busy ? "Saving…" : confirm}
          </button>
          <button type="button" className="btn secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
}
