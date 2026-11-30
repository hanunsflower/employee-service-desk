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
import AdminUsers from "./pages/AdminUsers";
import RequestDetail from "./pages/RequestDetail"; // <-- MAKE SURE THIS IS HERE

function AppLayout() {
  return (
    <div>
      <NavBar />
      <main style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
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

        {/* Admin Routes */}
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute role="admin">
              <AdminUsers />
            </ProtectedRoute>
          }
        />

        {/* Detail Route (BOTH Employee and Agent can see it) */}
        <Route path="/requests/:id" element={<RequestDetail />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
