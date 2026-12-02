import api from "./axios";


export const getDevelopers = async (params?: {
    cargo?: string;
}) => {

    const { data } = await api.get("/developers", {
        params
    })
    return data
};

export const getDeveloperById = async (id: number) => {
    const { data } = await api.get(`/developers/${id}`);
    return data;
};

export const getStatsDeveloper = async () => {
    const { data } = await api.get(`/developers/stats`);
    return data;
}