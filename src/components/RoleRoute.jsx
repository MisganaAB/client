import { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { getRoleHome } from "../utils/roleRoutes";

export function RoleRoute({ allowedRoles, children }) {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  if (loading) return <div role="status">Checking your session...</div>;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHome(user.role)} replace />;
  }

  return children;
}