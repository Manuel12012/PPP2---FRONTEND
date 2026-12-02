import api from "./axios";

export const loginRequest = async (data: any) => {
    const res = await api.post("/login", data);
    localStorage.setItem("token", res.data.token); // ← guarda el token
    return res;
};

export const getMe = async () => {
    return await api.get("/me");
};

export const logoutRequest = async () => {
    const res = await api.post("/logout");
    localStorage.removeItem("token"); // ← limpia el token
    return res;
};