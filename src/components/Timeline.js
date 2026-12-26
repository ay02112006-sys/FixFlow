import React from "react";
import { FiClock } from "react-icons/fi";
import formatDate from "../utils/formatDate";
import { badgeKey } from "../utils/constants";
import Lightbox from "./Lightbox";

export default function Timeline({ entries }) {
  return (
    <section className="panel">
      <div className="panel-title">
        <FiClock />
        <h2>Status history</h2>
      </div>
      <ol className="timeline">
        {[...entries].reverse().map((item, i) => (
          <li key={i} className={badgeKey(item.status)}>
            <strong>{item.status}</strong>
            <small>{formatDate(item.date, true)}</small>
            <p>{item.note}</p>
            <small>{item.changedBy?.name}</small>
            {item.proof?.length > 0 && (
              <Lightbox photos={item.proof} label="Earlier repair proof" />
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
