import React, { useEffect, useId, useRef, useState } from "react";
import { FiCamera, FiX } from "react-icons/fi";

export default function ImageUploader({ label, files, onChange, required = false }) {
  const [error, setError] = useState("");
  const [previews, setPreviews] = useState([]);
  const input = useRef(null);
  const id = useId();
  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);
  function pick(event) {
    const next = Array.from(event.target.files);
    event.target.value = "";
    if (next.length + files.length > 3) return setError("Choose up to three photos in total.");
    if (
      next.some(
        (file) =>
          !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
          file.size > 5 * 1024 * 1024,
      )
    )
      return setError("Choose JPG, PNG or WebP files up to 5 MB each.");
    setError("");
    onChange([...files, ...next]);
  }
  return (
    <div className="field">
      <span className="field-label">
        {label}
        {required ? "" : " (optional)"}
      </span>
      <div className="upload-box">
        <FiCamera />
        <div>
          <button
            type="button"
            className="text-button"
            disabled={files.length >= 3}
            onClick={() => input.current.click()}
          >
            Choose photos
          </button>
          <small>Up to 3 images · JPG, PNG or WebP · 5 MB each</small>
        </div>
      </div>
      <input
        hidden
        ref={input}
        aria-label={label}
        aria-describedby={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={pick}
      />
      <div className="previews">
        {previews.map((url, i) => (
          <div key={url}>
            <img src={url} alt={"Selected photo " + (i + 1)} />
            <button
              type="button"
              aria-label={"Remove photo " + (i + 1)}
              onClick={() => {
                setError("");
                onChange(files.filter((_, index) => index !== i));
              }}
            >
              <FiX />
            </button>
          </div>
        ))}
      </div>
      <span id={id} className="error-text" role="status">
        {error}
      </span>
    </div>
  );
}
