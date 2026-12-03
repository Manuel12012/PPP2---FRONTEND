
import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../modules/auth/context/AuthContext";

type ProtectedRouteProps = {
    children: ReactNode;
    roles?: string[];
};

export default function ProtectedRoute({
    children,
    roles,
}: ProtectedRouteProps) {
    const { user, loading } = useAuth();

    if (loading) {
        return <p>Cargando...</p>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Si no se especifican roles, solo verificamos autenticación.
    if (!roles || roles.length === 0) {
        return <>{children}</>;
    }

    console.log("user.role:", user.role);
    console.log("roles requeridos:", roles);

    const hasRole = roles.includes(
        user.role?.toLowerCase() ?? ""
    );

    if (!hasRole) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <>{children}</>;
}
