import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FiArrowRight, FiClipboard, FiMapPin } from "react-icons/fi";
import { api, errorText, useResource } from "../../api/local";
import { useToast } from "../../context/ToastContext";
import { categories } from "../../utils/constants";
import Field from "../../components/Field";
import ImageUploader from "../../components/ImageUploader";
import Loader from "../../components/Loader";
import EmptyState from "../../components/EmptyState";

export default function ReportComplaint() {
  const [params] = useSearchParams();
  const qrLocation = params.get("location");
  const locations = useResource("/locations");
  const [building, setBuilding] = useState(""),
    [floor, setFloor] = useState(""),
    [room, setRoom] = useState("");
  const [files, setFiles] = useState([]),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const navigate = useNavigate(),
    toast = useToast();
  useEffect(() => {
    const selected = locations.data?.find((item) => item._id === qrLocation);
    if (selected) {
      setBuilding(selected.building);
      setFloor(selected.floor);
      setRoom(selected._id);
    }
  }, [locations.data, qrLocation]);
  if (locations.loading) return <Loader />;
  if (locations.error)
    return <EmptyState text={locations.error} action="Try again" onAction={locations.reload} />;
  if (!locations.data.length)
    return (
      <EmptyState
        text="The campus office needs to add a location before you can file a report."
        action="My complaints"
        onAction={() => navigate("/complaints")}
      />
    );
  const places = locations.data;
  const floors = [
    ...new Set(places.filter((item) => item.building === building).map((item) => item.floor)),
  ];
  const rooms = places.filter((item) => item.building === building && item.floor === floor);
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const form = new FormData(event.currentTarget);
      for (const file of files) form.append("images", file);
      const { data } = await api.post("/complaints", form);
      toast(data.data.ticketId + " submitted");
      navigate("/complaints/" + data.data._id, { replace: true });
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
          <p className="eyebrow">New complaint</p>
          <h2>What needs fixing?</h2>
        </div>
      </div>
      <form className="report-form form-stack" onSubmit={submit}>
        <section className="panel form-stack">
          <div className="panel-title">
            <FiClipboard />
            <h2>Issue details</h2>
          </div>
          <Field
            label="Issue title"
            name="title"
            placeholder="e.g. Projector in room 204 won’t turn on"
            required
            maxLength={120}
          />
          <Field label="Category" name="category" options={categories} defaultValue="" required>
            <option value="" disabled>
              Choose a category
            </option>
          </Field>
          <Field
            label="Description"
            multiline
            name="description"
            placeholder="Describe the fault and where to find it."
            required
            maxLength={2000}
            rows={4}
          />
          <ImageUploader label="Issue photos" files={files} onChange={setFiles} />
        </section>
        <section className="panel form-stack">
          <div className="panel-title">
            <FiMapPin />
            <h2>Campus location</h2>
          </div>
          {qrLocation && !places.some((item) => item._id === qrLocation) && (
            <p className="error-text">This QR location is unavailable. Choose a room below.</p>
          )}
          <div className="form-grid">
            <Field
              label="Building"
              options={[...new Set(places.map((item) => item.building))]}
              value={building}
              required
              onChange={(e) => {
                setBuilding(e.target.value);
                setFloor("");
                setRoom("");
              }}
            >
              <option value="">Select building</option>
            </Field>
            <Field
              label="Floor"
              options={floors}
              value={floor}
              disabled={!building}
              required
              onChange={(e) => {
                setFloor(e.target.value);
                setRoom("");
              }}
            >
              <option value="">Select floor</option>
            </Field>
          </div>
          <Field
            label="Room or area"
            name="location"
            options={rooms.map((item) => [item._id, item.room])}
            value={room}
            disabled={!floor}
            required
            onChange={(e) => setRoom(e.target.value)}
          >
            <option value="">Select room</option>
          </Field>
        </section>
        {error && (
          <p className="error-text" role="alert">
            {error}
          </p>
        )}
        <div className="actions">
          <button className="btn" disabled={busy || !room}>
            {busy ? "Submitting…" : "Submit report"}
            <FiArrowRight />
          </button>
          <Link className="btn ghost" to="/complaints">
            Cancel
          </Link>
        </div>
      </form>
    </>
  );
}
