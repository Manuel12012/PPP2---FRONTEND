// hooks/useDeveloperProjects.ts
import { useState, useEffect } from "react";
import { getDeveloperById } from "../../../api/developers.api";
import { useAuth } from "../../auth/context/AuthContext";

export const useDeveloperProjects = () => {
    const { user } = useAuth();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        console.log("user:", user);        // ¿tiene id?
        console.log("user.id:", user?.id); // ¿es undefined?
        
        if (!user?.id) return;

        setLoading(true);
        getDeveloperById(user.id)
            .then(data => {
                console.log("data:", data);          // ¿qué devuelve el endpoint?
                console.log("projects:", data.projects); // ¿viene el array?
                setProjects(data.projects);
            })
            .catch(err => console.error("error:", err))
            .finally(() => setLoading(false));
    }, [user]);

    return { projects, loading };
};