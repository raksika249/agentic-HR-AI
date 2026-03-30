import { BrowserRouter, Routes, Route } from "react-router-dom";

import ProtectedRoute from "../components/common/ProtectedRoute";
import RoleGuard from "../components/common/RoleGuard";

import Login from "../pages/auth/login";
import HRDashboard from "../pages/hr/HRDashboard";
import ManagerDashboard from "../pages/manager/ManagerDashboard";
import EmployeeDashboard from "../pages/employee/EmployeeDashboard";
import EmployeeFirstLogin from "../pages/employee/EmployeeFirstLogin";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Route */}
        <Route path="/" element={<Login />} />

        {/* HR Route */}
        <Route
          path="/hr-dashboard"
          element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={["HR"]}>
                <HRDashboard />
              </RoleGuard>
            </ProtectedRoute>
          }
        />

        {/* Manager Route */}
        <Route
          path="/manager-dashboard"
          element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={["Manager"]}>
                <ManagerDashboard />
              </RoleGuard>
            </ProtectedRoute>
          }
        />

        {/* Employee Dashboard */}
        <Route
          path="/employee-dashboard"
          element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={["Employee"]}>
                <EmployeeDashboard />
              </RoleGuard>
            </ProtectedRoute>
          }
        />

        {/* Employee First Login */}
        <Route
          path="/employee-first-login"
          element={
            <ProtectedRoute>
              <RoleGuard allowedRoles={["Employee"]}>
                <EmployeeFirstLogin />
              </RoleGuard>
            </ProtectedRoute>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;