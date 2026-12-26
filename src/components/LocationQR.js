import React, { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { FiDownload, FiPrinter } from "react-icons/fi";
import { frontendURL } from "../api/local";
import { placeName } from "../utils/constants";
import Modal from "./Modal";

export default function LocationQR({ location, onClose }) {
  const ref = useRef(null);
  const link = frontendURL + "/report?location=" + encodeURIComponent(location._id);
  const styles = getComputedStyle(document.documentElement);
  function download() {
    const anchor = document.createElement("a");
    anchor.download = "fixflow-" + location._id + ".png";
    anchor.href = ref.current.toDataURL("image/png");
    anchor.click();
  }
  return (
    <Modal title="Room QR code" onClose={onClose}>
      <div className="qr-sheet">
        <strong>FixFlow</strong>
        <h3>{location.room}</h3>
        <p>{placeName(location)}</p>
        <QRCodeCanvas
          ref={ref}
          value={link}
          size={384}
          level="M"
          marginSize={4}
          fgColor={styles.getPropertyValue("--ink").trim()}
          bgColor={styles.getPropertyValue("--surface").trim()}
          title={"Report an issue in " + location.room}
        />
        <p>Scan to report an issue in this room.</p>
        <a href={link}>{link}</a>
      </div>
      <div className="actions">
        <button className="btn" onClick={download}>
          <FiDownload />
          Download PNG
        </button>
        <button className="btn secondary" onClick={() => window.print()}>
          <FiPrinter />
          Print
        </button>
      </div>
    </Modal>
  );
}
