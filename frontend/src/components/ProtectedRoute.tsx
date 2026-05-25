import { Navigate } from "react-router-dom";
import { getToken, getUser } from "../utils/auth";

type ProtectedRouteProps = {
  children: JSX.Element;
  requireAdmin?: boolean;
};

const ProtectedRoute = ({ children, requireAdmin }: ProtectedRouteProps) => {
  const token = getToken();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin) {
    const user = getUser();
    if (!user || user.role !== "admin") {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
