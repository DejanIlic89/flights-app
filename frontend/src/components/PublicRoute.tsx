import { Navigate } from "react-router-dom";
import { useAuthContext } from "../context/useAuthContext";

type PublicRouteProps = {
  children: React.ReactNode;
};

function PublicRoute({ children }: PublicRouteProps) {
  const { isAuthenticated } = useAuthContext();

  if (isAuthenticated) {
    return <Navigate to="/flights" replace />;
  }

  return children;
}

export default PublicRoute;
