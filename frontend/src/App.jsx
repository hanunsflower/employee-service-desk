import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import NavBar from "./components/NavBar";

// Pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import NewRequest from "./pages/NewRequest";
import MyRequests from "./pages/MyRequests";
import Queue from "./pages/Queue";
import MyAssigned from "./pages/MyAssigned";
import AdminUsers from "./pages/AdminUsers";
import AdminDashboard from "./pages/AdminDashboard";
import AdminAllRequests from "./pages/AdminAllRequests";
import RequestDetail from "./pages/RequestDetail";

function AppLayout() {
  return (
    <div className="app-shell">
      <NavBar />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<AppLayout />}>
        <Route path="/home" element={<Home />} />

        {/* Employee Routes */}
        <Route
          path="/requests"
          element={
            <ProtectedRoute role="employee">
              <MyRequests />
            </ProtectedRoute>
          }
        />
        <Route
          path="/requests/new"
          element={
            <ProtectedRoute role="employee">
              <NewRequest />
            </ProtectedRoute>
          }
        />

        {/* Agent Routes */}
        <Route
          path="/queue"
          element={
            <ProtectedRoute role="agent">
              <Queue />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assigned"
          element={
            <ProtectedRoute role="agent">
              <MyAssigned />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute role="admin">
              <AdminUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/all"
          element={
            <ProtectedRoute role="admin">
              <AdminAllRequests />
            </ProtectedRoute>
          }
        />

        {/* Shared Detail Route (Accessible by Employee, Agent, and Admin) */}
        <Route
          path="/requests/:id"
          element={
            <ProtectedRoute>
              <RequestDetail />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
