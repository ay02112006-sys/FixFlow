import React, { useCallback, useEffect, useState } from "react";
import { Outlet, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import ReportComplaint from "./pages/student/ReportComplaint";
import MyComplaints from "./pages/student/MyComplaints";
import ComplaintDetail from "./pages/student/ComplaintDetail";
import Dashboard from "./pages/admin/Dashboard";
import AllComplaints from "./pages/admin/AllComplaints";
import AdminComplaintDetail from "./pages/admin/AdminComplaintDetail";
import ManageStaff from "./pages/admin/ManageStaff";
import ManageLocations from "./pages/admin/ManageLocations";
import MyTasks from "./pages/staff/MyTasks";
import TaskDetail from "./pages/staff/TaskDetail";

const names = {
  "/": "Campus maintenance",
  "/login": "Login",
  "/register": "Create account",
  "/report": "Report an issue",
  "/complaints": "My complaints",
  "/tasks": "My tasks",
  "/admin": "Dashboard",
  "/admin/complaints": "All complaints",
  "/admin/staff": "Manage staff",
  "/admin/locations": "Locations & QR",
};
function pageTitle(path) {
  if (names[path]) return names[path];
  if (/^\/(admin\/)?complaints\/[^/]+$/.test(path)) return "Complaint details";
  if (/^\/tasks\/[^/]+$/.test(path)) return "Task details";
  return "Page not found";
}
function Workspace() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useEffect(close, [pathname, close]);
  return (
    <div className="workspace">
      <Sidebar open={open} onClose={close} />
      <div className="workspace-body">
        <Navbar title={pageTitle(pathname)} onMenu={() => setOpen(true)} />
        <main id="main" className="content" key={pathname}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
export default function App() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    document.title = pageTitle(pathname) + " | FixFlow";
    if (hash === "#how") document.getElementById("how")?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute role="student" />}>
        <Route element={<Workspace />}>
          <Route path="/report" element={<ReportComplaint />} />
          <Route path="/complaints" element={<MyComplaints />} />
          <Route path="/complaints/:id" element={<ComplaintDetail />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute role="admin" />}>
        <Route element={<Workspace />}>
          <Route path="/admin" element={<Dashboard />} />
          <Route path="/admin/complaints" element={<AllComplaints />} />
          <Route path="/admin/complaints/:id" element={<AdminComplaintDetail />} />
          <Route path="/admin/staff" element={<ManageStaff />} />
          <Route path="/admin/locations" element={<ManageLocations />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute role="staff" />}>
        <Route element={<Workspace />}>
          <Route path="/tasks" element={<MyTasks />} />
          <Route path="/tasks/:id" element={<TaskDetail />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
