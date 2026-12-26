export const categories = [
  "Electrical",
  "Plumbing & Water",
  "Furniture",
  "Projector & AV",
  "Network & WiFi",
  "Cleaning",
  "Civil & Structure",
  "Other",
];
export const statuses = ["Pending", "Assigned", "In Progress", "Resolved", "Rejected"];
export const priorities = ["Low", "Medium", "High", "Urgent"];
export const roleHome = { admin: "/admin", staff: "/tasks", student: "/complaints" };
export const roleName = (user) =>
  user.designation || (user.role === "admin" ? "Admin" : "Maintenance staff");
export const placeName = (location) =>
  location
    ? [location.building, location.floor, location.room].join(" / ")
    : "Location unavailable";
export const badgeKey = (label) => label.toLowerCase().replaceAll(" ", "-");

export function afterLogin(user, target) {
  if (user.role === "student" && target && /^\/(report|complaints)(\/|\?|$)/.test(target))
    return target;
  if (user.role === "admin" && /^\/admin(\/|$)/.test(target || "")) return target;
  if (user.role === "staff" && /^\/tasks(\/|$)/.test(target || "")) return target;
  return roleHome[user.role];
}
