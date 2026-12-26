import React from "react";
import { badgeKey } from "../utils/constants";
export default function PriorityBadge({ value }) {
  return <span className={"badge " + badgeKey(value)}>{value}</span>;
}
