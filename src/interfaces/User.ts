export interface User {
    id: number;
    name: string;
    email: string;
    password?: string;
    telefono?: string;
    cargo?: string;
    estado: string;
    role?: string;
}

export type UserPayload = {
    name: string;
    email: string;
    password?: string;
    telefono: string;
    cargo: string;
    role: string;
};