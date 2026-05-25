import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminPanel from "./pages/AdminPanel";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import MyLoans from "./pages/MyLoans";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";

const App = () => {
  const [authVersion, setAuthVersion] = useState(0);

  const handleAuthChange = () => {
    setAuthVersion((current) => current + 1);
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen text-ink">
        <NavBar key={authVersion} onLogout={handleAuthChange} />
        <main className="mx-auto w-full max-w-6xl px-6 pb-16">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<Login onAuthSuccess={handleAuthChange} />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminPanel />
                </ProtectedRoute>
              }
            />
            <Route
              path="/loans"
              element={
                <ProtectedRoute>
                  <MyLoans />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
};

export default App;
