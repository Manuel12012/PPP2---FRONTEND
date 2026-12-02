import { useState } from "react"
import { getDevelopers, getStatsDeveloper } from "../../../api/developers.api";


export const useDevelopers = () => {

    const [developers, setDevelopers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [statsDeveloper, setStatsDeveloper] = useState();

    const fetchDevelopers = async () => {
        try {
            setLoading(true);
            setError(null);

            const data = await getDevelopers();
            setDevelopers(data);
            console.log(data);
        } catch (error) {
            setError(error)
        } finally {
            setLoading(false)
        }
    }

    const fetchStats = async () => {
        try {
            setLoading(true);
            setError(null);

            const data = await getStatsDeveloper();
            setStatsDeveloper(data);
        } catch (error) {
            setError(error)
        } finally {
            setLoading(false)
        }
    }

    return {
        developers,
        loading,
        error,
        fetchStats,
        statsDeveloper,
        fetchDevelopers
    }
}