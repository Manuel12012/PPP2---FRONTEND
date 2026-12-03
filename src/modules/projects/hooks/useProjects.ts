import { useState } from "react"
import {
    getProjects, createProject as createProjectService,
    updateProject as updateProjectService, deleteProject as deleteProjectService,
    getProjectsWithUsers,
    assignUsersToProject,
    getProjectById,
    getProjectReports
} from "../../../api/projects.api";
import type { Project, ProjectPayload } from "../types/project";


export const useProjects = () => {

    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [project, setProject] = useState<Project | null>(null);
    const [report, setReports] = useState([])

    const fetchProjects = async (search?: string) => {
        try {
            setLoading(true);
            setError(null);

            const data = await getProjects(search ? { search } : undefined);

            setProjects(data);
        } catch (error: unknown) {
            setError(error instanceof Error ? error.message : "Ocurrio un error inesperado");
        } finally {
            setLoading(false);
        }
    }

    const fetchProjectById = async (id: number) => {
        try {
            setLoading(true);
            const data = await getProjectById(id);
            setProject(data);
        } finally {
            setLoading(false);
        }
    };
    const createProject = async (project: ProjectPayload) => {
        try {
            setLoading(true);
            setError(null);

            const data = await createProjectService(project);
            return data;
        } catch (error: unknown) {
            setError(error instanceof Error ? error.message : "Ocurrio un error inesperado");

        } finally {
            setLoading(false);
        }
    }

    const updateProject = async (id: number, project: ProjectPayload) => {
        try {
            setLoading(true);
            setError(null);

            const data = await updateProjectService(id, project)
            return data;
        } catch (error: unknown) {
            setError(error instanceof Error ? error.message : "Ocurrio un error inesperado");
        } finally {
            setLoading(false);
        }
    }

    const deleteProject = async (id: number) => {
        try {
            setLoading(true);
            setError(null);

            const data = await deleteProjectService(id)
            return data;
        } catch (error: unknown) {
            setError(error instanceof Error ? error.message : "Ocurrio un error inesperado");
        } finally {
            setLoading(false);
        }
    }

    const fetchProjectsWithUsers = async () => {
        try {
            setLoading(true);
            setError(null);

            const data = await getProjectsWithUsers();

            setProjects(data);
        } catch (error: unknown) {
            setError(error instanceof Error ? error.message : "Ocurrio un error inesperado");
        } finally {
            setLoading(false);
        }
    }

    const assignUsers = async (projectId: number, users: number[]) => {
        try {
            const data = await assignUsersToProject(projectId, users);
            return data;
        } catch (error: unknown) {
            setError(error instanceof Error ? error.message : "Ocurrio un error inesperado");
        }
    };

    const fetchProjectReports = async (projectId: number) => {
        try {
            setLoading(true);
            setError(null);

            const data = await getProjectReports(projectId);
            setReports(data);
        } catch (error: unknown) {
            setError(error instanceof Error ? error.message : "Ocurrio un error inesperado");
        } finally {
            setLoading(false);
        }
    }

    return {
        fetchProjects,
        createProject,
        updateProject,
        deleteProject,
        assignUsers,
        fetchProjectById,
        fetchProjectsWithUsers,
        fetchProjectReports,
        projects,
        project,
        report,
        loading,
        error
    }
}
