import React, { useState, useEffect } from "react";
import Modal from "./Modal";

export default function Lightbox({ photos = null, label = "Report photo" }) {
  const [selected, setSelected] = useState(null);
  const [urls, setUrls] = useState([]);
  useEffect(() => {
    const next = (photos || []).map((file) => URL.createObjectURL(file));
    setUrls(next);
    return () => next.forEach((url) => URL.revokeObjectURL(url));
  }, [photos]);
  return (
    <div className="photos">
      {urls.map((photo, i) => (
        <button
          key={photo}
          type="button"
          onClick={() => setSelected(i)}
          aria-label={"Enlarge " + label.toLowerCase() + " " + (i + 1)}
        >
          <img loading="lazy" src={photo} alt={label + " " + (i + 1)} />
        </button>
      ))}
      {selected !== null && (
        <Modal
          title={label + " " + (selected + 1)}
          onClose={() => setSelected(null)}
        >
          <img
            className="full-photo"
            src={urls[selected]}
            alt={label + " " + (selected + 1)}
          />
        </Modal>
      )}
    </div>
  );
}
