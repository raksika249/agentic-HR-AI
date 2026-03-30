import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

/**
 * @param {{ children: import('react').ReactNode, allowedRoles?: string[] }} props
 */
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { token, role } = useAuth();

  // If user not logged in → redirect to login
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // If allowedRoles provided, ensure user's role is included
  if (allowedRoles.length && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  // If logged in and authorized → allow access
  return children;
};

export default ProtectedRoute;