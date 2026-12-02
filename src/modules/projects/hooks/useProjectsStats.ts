import { useEffect, useState } from "react";
import { getProjectStats } from "../../../api/projects.api";

export const useProjectStats = () => {
    const [stats, setStats] = useState({
        active: 0,
        in_progress: 0,
        completed: 0,
        total: 0,
    });

    useEffect(() => {
        getProjectStats().then(setStats);
    }, []);

    return { stats };
};