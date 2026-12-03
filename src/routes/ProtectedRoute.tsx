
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

    // Validar roles del usuario
    console.log("user.roles:", user.roles);
    console.log("roles requeridos:", roles);

    const userRoles: string[] = user.roles?.map(
        (role) => role.toLowerCase()
    ) ?? [];

    const hasRole = roles.some((role) =>
        userRoles.includes(role.toLowerCase())
    );

    if (!hasRole) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <>{children}</>;
}
