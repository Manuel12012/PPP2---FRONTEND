import { useAuth } from "../modules/auth/context/AuthContext";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, roles }) {
    const { user, loading } = useAuth();

    if (loading) return <p>Cargando...</p>;

    if (!user) return <Navigate to="/login" />;

    if (!roles) return children;

    console.log("user.roles:", user.roles);
    console.log("roles requeridos:", roles);
    console.log("hasRole:", user.roles?.some(role => roles.includes(role)));

    const hasRole = user.roles?.some(role => roles.includes(role));

    if (!hasRole) return <Navigate to="/unauthorized" />;

    return children;
}