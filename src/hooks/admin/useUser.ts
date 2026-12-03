import { useState } from "react";
import { fetchUsers as fetchUsersService, createUser as createUserService, updateUser as updateUserService, updateStatus as updateStatusService } from "../../api/users.api";
import type { User, UserPayload } from "../../interfaces/User";

export const useUser = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [users, setUsers] = useState([]);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError(null);

            const data = await fetchUsersService();
            setUsers(data);

        } catch (error: unknown) {
            setError(error instanceof Error ? error.message : "Ocurrio un error inesperado");
        } finally {
            setLoading(false);
        }
    }

    const createUser = async (user: UserPayload) => {
        try {
            setLoading(true);
            setError(null);

            const data = await createUserService(user);
            return data;

        } catch (error: unknown) {
            setError(error instanceof Error ? error.message : "Ocurrio un error inesperado");

        } finally {
            setLoading(false);
        }
    }

    const updateUser = async (id: number, user: UserPayload) => {
        try {
            setLoading(true);
            setError(null);

            const data = await updateUserService(id, user);
            return data;

        } catch (error: unknown) {
            setError(error instanceof Error ? error.message : "Ocurrio un error inesperado");
        } finally {
            setLoading(false);
        }
    }

    const updateStatus = async (id: number, user: User) => {
        try {
            setLoading(true);
            setError(null);

            const data = await updateStatusService(id, user);
            return data;

        } catch (error: unknown) {
            setError(error instanceof Error ? error.message : "Ocurrio un error inesperado");
        } finally {
            setLoading(false);
        }
    }

    return {
        loading,
        error,
        fetchUsers,
        createUser,
        updateUser,
        updateStatus,
        users
    }
}