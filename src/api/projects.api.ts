import api from "./axios";

export const getProjects = async (params?: {
    search?: string;
    estado?: string;
    fecha_inicio?: string;
    fecha_fin?: string;
}) => {
    const { data } = await api.get("/projects", {
        params,
    });

    return data;
};

export const getProjectById = async (id: number) => {
    const { data } = await api.get(`/projects/${id}`);
    return data;
};

export const createProject = async (project: any) => {
    const { data } = await api.post("/projects", project);
    return data;
};

export const updateProject = async (id: number, project: any) => {
    const { data } = await api.put(`/projects/${id}`, project);
    return data;
};

export const deleteProject = async (id: number) => {
    const { data } = await api.delete(`/projects/${id}`);
    return data;
};

export const getProjectStats = async () => {
    const { data } = await api.get("/projects/stats");
    return data;
};

export const getProjectsWithUsers = async () => {
    const { data } = await api.get("/projects-with-users");
    return data
}

export const assignUsersToProject = async (
    projectId: number,
    users: number[]
) => {
    const { data } = await api.post(
        `/projects/${projectId}/assign-users`,
        {
            users,
        }
    );

    return data;
};

export const getProjectReports = async (projectId: number) => {
    const { data } = await api.get(`/projects/${projectId}/reports`);
    return data;
};