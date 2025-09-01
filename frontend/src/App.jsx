import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import LoginRegister from "./components/loginResister";
import DeviceList from "./components/deviceList";
import DeviceDashboard from "./components/DeviceDashboard";
import { AuthProvider, useAuth } from "./components/AuthContext";

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginRegister />} />
          <Route path="/devices" element={<PrivateRoute><DeviceList /></PrivateRoute>} />
          <Route path="/devices/:deviceId" element={<PrivateRoute><DeviceDashboard /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/devices" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;