const date = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});
const time = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});
export default function formatDate(value, withTime = false) {
  if (!value) return "—";
  const stamp = new Date(value);
  return date.format(stamp) + (withTime ? " · " + time.format(stamp) + " IST" : "");
}
