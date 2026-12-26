import { useCallback, useEffect, useState } from "react";
import { createStore, get, update } from "idb-keyval";
import { categories, statuses } from "../utils/constants";
import { demoLogins, initialData } from "./demo";

export const frontendURL = window.location.origin;
export const errorText = (e) =>
  e.name === "QuotaExceededError"
    ? "Browser storage full. Try a smaller photo."
    : e.message;
const store = createStore("fixflow-local", "workspace");
const ready = update("campus", (db) => db ?? initialData(), store);
const check = (
  ok,
  message = "This action is unavailable. Refresh and try again.",
) => {
  if (!ok) throw new Error(message);
};
const profile = ({ _id, name, role, designation }) => ({
  _id,
  name,
  role,
  designation,
});
const open = (t) => !["Resolved", "Rejected"].includes(t.status);
const day = (time) => new Date(+time + 19800000).toISOString().slice(0, 10);
const month = (time) => day(time).slice(0, 7);

async function digest(password, salt) {
  const bytes = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    bytes.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: bytes.encode(salt),
      iterations: 600000,
      hash: "SHA-256",
    },
    key,
    256,
  );
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}
function stats(tickets) {
  const done = tickets.filter((t) => t.resolvedAt);
  const count = (labels, field) =>
    labels.map((label) => ({
      label,
      count: tickets.filter((t) => t[field] === label).length,
    }));
  const now = new Date(Date.now() + 19800000);
  const trend = Array.from({ length: 6 }, (_, i) => {
    const label = month(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 2),
    );
    return {
      label,
      count: tickets.filter((t) => month(t.createdAt) === label).length,
    };
  });
  return {
    total: tickets.length,
    urgent: tickets.filter((t) => open(t) && t.priority === "Urgent").length,
    status: count(statuses, "status"),
    category: count(categories, "category"),
    trend,
    recent: tickets.slice(0, 5),
    averageHours: done.length
      ? +(
          done.reduce((s, t) => s + t.resolvedAt - t.createdAt, 0) /
          done.length /
          36e5
        ).toFixed(1)
      : null,
  };
}
function handle(db, path, method, b) {
  const { users, locations, tickets } = db;
  const [route, query] = path.split("?");
  const [, area, id, action] = route.split("/");
  const read = method === "get";
  const me = users.find(
    (u) => u._id === localStorage.getItem("fixflow-profile") && u.isActive,
  );
  const admin = me?.role === "admin";
  const activeCount = (u) =>
    tickets.filter((t) => open(t) && t.assignedTo?._id === u._id).length;
  if (
    route === "/auth/register" ||
    (route === "/users/staff" && method === "post")
  ) {
    const staff = area === "users";
    check(!staff || admin);
    check(
      !users.some((u) => u.email === b.email),
      "Email already registered in this browser.",
    );
    check(b.name.trim(), "Enter a name.");
    const user = { ...b, role: staff ? "staff" : "student", isActive: true };
    users.push(user);
    return staff ? null : { user: profile(user), token: user._id };
  }
  if (!me) {
    localStorage.removeItem("fixflow-profile");
    window.dispatchEvent(new Event("fixflow-logout"));
    throw new Error("Please log in again.");
  }
  if (route === "/auth/me") return profile(me);
  if (area === "users") {
    check(admin);
    if (read)
      return users
        .filter((u) => u.role === "staff")
        .map(({ hash, ...u }) => ({ ...u, openTasks: activeCount(u) }));
    const staff = users.find((u) => u.role === "staff" && u._id === action);
    check(staff);
    check(
      b.isActive || !activeCount(staff),
      "Reassign open tasks before deactivating this account.",
    );
    staff.isActive = b.isActive;
    return;
  }
  if (area === "locations") {
    if (read) return locations;
    check(admin);
    const index = locations.findIndex((l) => l._id === id);
    if (method === "delete") {
      check(index >= 0);
      check(
        !tickets.some((t) => t.location === id),
        "This room has reports. Edit its details instead.",
      );
      locations.splice(index, 1);
      return;
    }
    const fields = ["building", "floor", "room"];
    fields.forEach((k) => {
      b[k] = b[k].trim();
      check(b[k], "Complete all room details.");
    });
    check(
      !locations.some(
        (l) =>
          l._id !== id &&
          fields.every((k) => l[k].toLowerCase() === b[k].toLowerCase()),
      ),
      "Location already exists.",
    );
    if (id) {
      check(index >= 0);
      Object.assign(locations[index], b);
    } else locations.push({ ...b, _id: crypto.randomUUID() });
    return;
  }
  const visible = tickets.filter(
    (t) =>
      admin ||
      (me.role === "student" ? t.reportedBy : t.assignedTo)?._id === me._id,
  );
  const expand = (t) => ({
    ...t,
    location: locations.find((l) => l._id === t.location),
  });
  if (area === "dashboard") {
    check(admin);
    return stats(tickets.map(expand));
  }
  check(area === "complaints");
  const date = Date.now(),
    changedBy = profile(me);
  if (method === "post") {
    check(me.role === "student" && locations.some((l) => l._id === b.location));
    check(
      b.title.trim() && b.description.trim(),
      "Enter a title and description.",
    );
    const ticket = {
      ...b,
      _id: crypto.randomUUID(),
      ticketId: "FF-" + String(tickets.length + 1).padStart(4, "0"),
      reportedBy: changedBy,
      createdAt: date,
      status: "Pending",
      priority: "Medium",
      statusHistory: [
        { date, changedBy, status: "Pending", note: "Report submitted" },
      ],
    };
    tickets.unshift(ticket);
    return ticket;
  }
  if (!id || ["mine", "assigned"].includes(id)) {
    const q = Object.fromEntries(new URLSearchParams(query));
    const results = visible.filter(
      (t) =>
        ["location", "priority", "status", "category"].every(
          (k) => !q[k] || q[k] === t[k],
        ) &&
        (!q.date || day(t.createdAt) === q.date) &&
        (!q.building || expand(t).location.building === q.building) &&
        (t.ticketId + " " + t.title)
          .toLowerCase()
          .includes((q.search || "").trim().toLowerCase()),
    );
    const pages = Math.max(1, Math.ceil(results.length / 10)),
      page = Math.min(pages, Number(q.page) || 1);
    return {
      items: results.slice((page - 1) * 10, page * 10).map(expand),
      page,
      pages,
      total: results.length,
    };
  }
  const t = visible.find((x) => x._id === id);
  check(t, "Ticket unavailable for this profile.");
  if (read) return expand(t);
  let note = b.reason;
  switch (action) {
    case "assign": {
      check(admin && open(t));
      t.priority = b.priority;
      note = "Priority set to " + b.priority;
      if (b.staff && b.staff !== t.assignedTo?._id) {
        const worker = users.find(
          (u) => u._id === b.staff && u.role === "staff" && u.isActive,
        );
        check(worker);
        t.assignedTo = profile(worker);
        t.status = "Assigned";
        note += " · Assigned to " + worker.name;
      }
      break;
    }
    case "reject":
      check(admin && open(t));
      t.status = "Rejected";
      t.rejectReason = note;
      break;
    case "start":
      check(me.role === "staff" && t.status === "Assigned");
      t.status = "In Progress";
      note = "Work started";
      break;
    case "resolve":
      check(
        me.role === "staff" && t.status === "In Progress" && b.proof.length,
      );
      t.status = "Resolved";
      t.resolvedAt = date;
      t.proofImages = b.proof;
      note = t.resolutionNote = b.resolutionNote;
      break;
    case "feedback":
      check(
        me.role === "student" &&
          t.status === "Resolved" &&
          !t.rating &&
          b.rating,
      );
      t.rating = b.rating;
      t.feedback = b.feedback;
      note = "Rated " + b.rating + "/5";
      break;
    case "reopen":
      check(me.role === "student" && t.status === "Resolved" && !t.rating);
      t.status = "Pending";
      t.assignedTo = null;
      t.resolvedAt = null;
      t.proofImages = [];
      t.resolutionNote = null;
      note = "Reopened · " + note;
      break;
    default:
      throw new Error("Unknown action");
  }
  t.statusHistory.push({
    status: t.status,
    date,
    changedBy,
    note,
    proof: b.proof,
  });
}
async function request(method, path, body = {}) {
  await ready;
  const b =
    body instanceof FormData
      ? {
          ...Object.fromEntries(body),
          images: body.getAll("images"),
          proof: body.getAll("proof"),
        }
      : { ...body };
  if (b.email) b.email = b.email.trim().toLowerCase();
  if (path === "/auth/login") {
    const user = (await get("campus", store)).users.find(
      (u) => u.email === b.email,
    );
    const valid =
      user?.isActive &&
      (user.hash
        ? user.hash === (await digest(b.password, user._id))
        : demoLogins.some(
            (d) => d.email === b.email && d.password === b.password,
          ));
    check(valid, "Check your email and password, or choose a demo profile.");
    return { data: { data: { user: profile(user), token: user._id } } };
  }
  if (b.password) {
    b._id = crypto.randomUUID();
    b.hash = await digest(b.password, b._id);
    delete b.password;
  }
  let data;
  if (method === "get")
    data = handle(await get("campus", store), path, method, b);
  else
    await update(
      "campus",
      (db) => {
        data = handle(db, path, method, b);
        return db;
      },
      store,
    );
  return {
    data: {
      data,
      message: method === "delete" ? "Location removed" : "Changes saved",
    },
  };
}
export const api = Object.fromEntries(
  ["get", "post", "put", "delete"].map((method) => [
    method,
    (path, body) => request(method, path, body),
  ]),
);
export function useResource(path) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({ key: "", data: null, error: "" });
  const reload = useCallback(() => setRevision((value) => value + 1), []);
  const key = path + "#" + revision;
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    api
      .get(path, { signal: controller.signal })
      .then((response) => {
        if (!controller.signal.aborted)
          setState({ key, data: response.data.data, error: "" });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setState({ key, data: null, error: errorText(error) });
      });
    return () => controller.abort();
  }, [key, path]);
  return {
    data: state.key === key ? state.data : null,
    error: state.key === key ? state.error : "",
    loading: Boolean(path && state.key !== key),
    reload,
  };
}
