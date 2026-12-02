import type { User } from "../../interfaces/User";

export interface Report {
    id: number,
    user_id: number,
    project_id: number,
    actividad: string,
    horas: number,
    estado: string,
    comentarios: string | null,
    fecha: Date,
    user: User
}