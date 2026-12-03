
import { useState, useEffect } from "react";
import { getDeveloperById } from "../../../api/developers.api";
import { useAuth } from "../../auth/context/AuthContext";

type DeveloperProject = {
    id: number | string;
    nombre: string;
};

export const useDeveloperProjects = () => {
    const { user } = useAuth();

    const [projects, setProjects] = useState<DeveloperProject[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const userId = Number(user?.id);

        if (!user?.id || !Number.isInteger(userId) || userId <= 0) {
            setProjects([]);
            setLoading(false);
            return;
        }

        let mounted = true;

        setLoading(true);

        getDeveloperById(userId)
            .then((data) => {
                if (mounted) {
                    setProjects(data.projects ?? []);
                }
            })
            .catch((err) => {
                console.error("Error al obtener proyectos:", err);

                if (mounted) {
                    setProjects([]);
                }
            })
            .finally(() => {
                if (mounted) {
                    setLoading(false);
                }
            });

        return () => {
            mounted = false;
        };
    }, [user?.id]);

    return { projects, loading };
};
