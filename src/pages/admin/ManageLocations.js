import React, { useState } from "react";
import { FiEdit2, FiGrid, FiPlus, FiTrash2 } from "react-icons/fi";
import { api, errorText, useResource } from "../../api/local";
import { useToast } from "../../context/ToastContext";
import { placeName } from "../../utils/constants";
import EmptyState from "../../components/EmptyState";
import Field from "../../components/Field";
import Modal from "../../components/Modal";
import LocationQR from "../../components/LocationQR";
import Loader from "../../components/Loader";

export default function ManageLocations() {
  const places = useResource("/locations");
  const [dialog, setDialog] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const toast = useToast();
  function open(kind, place = {}) {
    setError("");
    setDialog({ kind, place });
  }
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const body = Object.fromEntries(new FormData(event.currentTarget));
    const path = "/locations/" + dialog.place._id;
    setError("");
    setBusy(true);
    try {
      let result;
      if (dialog.kind === "add") result = await api.post("/locations", body);
      else if (dialog.kind === "edit") result = await api.put(path, body);
      else result = await api.delete(path);
      toast(result.data.message);
      setDialog(null);
      places.reload();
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
          <p className="eyebrow">Campus directory</p>
          <h2>Rooms &amp; locations</h2>
        </div>
        <button className="btn" onClick={() => open("add")}>
          <FiPlus />
          Add location
        </button>
      </div>
      {places.loading ? (
        <Loader />
      ) : places.error ? (
        <EmptyState text={places.error} action="Try again" onAction={places.reload} />
      ) : !places.data.length ? (
        <EmptyState
          text="Add a campus room to make its reporting QR code."
          action="Add location"
          onAction={() => open("add")}
        />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {["Building", "Floor", "Room or area", "Actions"].map((label) => (
                  <th key={label}>{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {places.data.map((place) => (
                <tr key={place._id}>
                  <td data-label="Building">{place.building}</td>
                  <td data-label="Floor">{place.floor}</td>
                  <td data-label="Room or area">
                    <strong>{place.room}</strong>
                  </td>
                  <td data-label="Actions">
                    <div className="row">
                      <button className="btn secondary small" onClick={() => open("qr", place)}>
                        <FiGrid />
                        QR
                      </button>
                      <button
                        className="icon-button"
                        aria-label={"Edit " + place.room}
                        onClick={() => open("edit", place)}
                      >
                        <FiEdit2 />
                      </button>
                      <button
                        className="icon-button danger"
                        aria-label={"Delete " + place.room}
                        onClick={() => open("delete", place)}
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {dialog?.kind === "qr" && (
        <LocationQR location={dialog.place} onClose={() => setDialog(null)} />
      )}
      {dialog && dialog.kind !== "qr" && (
        <Modal
          title={
            dialog.kind === "delete"
              ? "Remove this location?"
              : dialog.kind === "edit"
                ? "Edit location"
                : "Add location"
          }
          onClose={() => {
            if (!busy) setDialog(null);
          }}
        >
          <form className="form-stack" onSubmit={submit}>
            {dialog.kind === "delete" ? (
              <p>
                {placeName(dialog.place)} will close to new reports. Existing tickets keep their
                location.
              </p>
            ) : (
              ["building", "floor", "room"].map((name) => (
                <Field
                  key={name}
                  label={name === "room" ? "Room or area" : name[0].toUpperCase() + name.slice(1)}
                  name={name}
                  defaultValue={dialog.place[name] || ""}
                  required
                  maxLength={80}
                />
              ))
            )}
            {error && (
              <p className="error-text" role="alert">
                {error}
              </p>
            )}
            <div className="actions">
              <button className="btn" disabled={busy}>
                {busy ? "Saving…" : dialog.kind === "delete" ? "Remove location" : "Save location"}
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
