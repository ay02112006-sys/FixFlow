import React, { useState } from "react";
import { FiPlus, FiUser } from "react-icons/fi";
import { api, errorText, useResource } from "../../api/local";
import { useToast } from "../../context/ToastContext";
import Field from "../../components/Field";
import Modal from "../../components/Modal";
import EmptyState from "../../components/EmptyState";
import Loader from "../../components/Loader";

export default function ManageStaff() {
  const staff = useResource("/users/staff");
  const [dialog, setDialog] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const toast = useToast();
  function open(value) {
    setError("");
    setDialog(value);
  }
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      const { data } =
        dialog === "add"
          ? await api.post("/users/staff", body)
          : await api.put("/users/staff/" + dialog._id + "/toggle", { isActive: !dialog.isActive });
      toast(data.message);
      setDialog(null);
      staff.reload();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="page-intro">
        <div>
          <p className="eyebrow">Maintenance desk</p>
          <h2>Staff directory</h2>
        </div>
        <button className="btn" onClick={() => open("add")}>
          <FiPlus />
          Add staff
        </button>
      </div>
      {staff.loading ? (
        <Loader />
      ) : staff.error ? (
        <EmptyState text={staff.error} action="Try again" onAction={staff.reload} />
      ) : !staff.data.length ? (
        <EmptyState
          text="Add a maintenance staff member to start assigning work."
          action="Add staff"
          onAction={() => open("add")}
        />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {["Staff member", "Speciality", "Open tasks", "Account", "Action"].map((item) => (
                  <th key={item} className={item === "Open tasks" ? "numeric" : undefined}>
                    {item}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {staff.data.map((person) => (
                <tr key={person._id}>
                  <td data-label="Staff member">
                    <div className="person">
                      <span className="avatar">
                        <FiUser />
                      </span>
                      <div>
                        <strong>{person.name}</strong>
                        <small>{person.email}</small>
                        <small>{person.phone}</small>
                      </div>
                    </div>
                  </td>
                  <td data-label="Speciality">{person.speciality}</td>
                  <td data-label="Open tasks" className="numeric">
                    {person.openTasks}
                  </td>
                  <td data-label="Account">
                    <span className={"badge " + (person.isActive ? "resolved" : "low")}>
                      {person.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td data-label="Action">
                    <button
                      className={"text-button" + (person.isActive ? " danger" : "")}
                      onClick={() => open(person)}
                    >
                      {person.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {dialog && (
        <Modal
          title={
            dialog === "add"
              ? "Add staff member"
              : (dialog.isActive ? "Deactivate " : "Activate ") + dialog.name + "?"
          }
          onClose={() => {
            if (!busy) setDialog(null);
          }}
        >
          <form className="form-stack" onSubmit={submit}>
            {dialog === "add" ? (
              <>
                <Field label="Full name" name="name" required maxLength={80} />
                <Field label="Email address" name="email" type="email" required maxLength={254} />
                <Field
                  label="Initial password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                />
                <div className="form-grid">
                  <Field label="Phone" name="phone" type="tel" required maxLength={18} />
                  <Field label="Speciality" name="speciality" required maxLength={100} />
                </div>
              </>
            ) : (
              <p>
                {dialog.isActive
                  ? "This person will lose access. Their " +
                    dialog.openTasks +
                    " open tasks can be reassigned in the complaint register."
                  : "This person can sign in and receive assignments again."}
              </p>
            )}
            {error && (
              <p className="error-text" role="alert">
                {error}
              </p>
            )}
            <div className="actions">
              <button className="btn" disabled={busy}>
                {busy
                  ? "Saving…"
                  : dialog === "add"
                    ? "Create staff account"
                    : dialog.isActive
                      ? "Deactivate account"
                      : "Activate account"}
              </button>
              <button
                type="button"
                className="btn secondary"
                disabled={busy}
                onClick={() => setDialog(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
