export interface Project {
    id: number;
    nombre: string;
    descripcion: string;
    fecha_inicio: string;
    fecha_fin: string;
    estado: string;
    created_at: string;
    updated_at: string;
}

// Datos que se envían al backend
export type ProjectPayload = Omit<
    Project,
    "id" | "created_at" | "updated_at"
>;