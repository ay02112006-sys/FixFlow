import React from "react";
import { FiInbox } from "react-icons/fi";
export default function EmptyState({ text, action, onAction }) {
  return (
    <div className="empty">
      <FiInbox />
      <p>{text}</p>
      {action && (
        <button className="btn secondary small" onClick={onAction}>
          {action}
        </button>
      )}
    </div>
  );
}
