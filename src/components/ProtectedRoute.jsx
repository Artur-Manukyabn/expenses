import { Navigate } from "react-router-dom";
import useUser from "../Hooks/useUser.js";

export default function ProtectedRoute({ children }) {
  const user = useUser();
  return user ? children : <Navigate to="/login" replace />;
}
