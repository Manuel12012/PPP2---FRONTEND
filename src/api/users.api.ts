import api from "./axios";

export const fetchUsers = async () => {
    const { data } = await api.get("/users");
    return data;
}

export const createUser = async (user: any) => {
    const { data } = await api.post("/users", user);
    return data
}

export const updateUser = async (id: number, user: any) => {
    const { data } = await api.put(`/users/${id}`, user);
    return data;
}

export const updateStatus = async (id: number, user: any) => {
    const { data } = await api.patch(`/users/${id}/status`, user);
    return data;
}
