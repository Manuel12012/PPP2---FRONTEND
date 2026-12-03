
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Download,
    Pencil,
    Plus,
    RefreshCw,
    Search,
    ShieldCheck,
    UserRound,
    UserRoundCheck,
    UserRoundX,
    UsersRound,
    X,
} from "lucide-react";
import { useUser } from "../../hooks/admin/useUser";

type UserRole = { name: string };

type UserRow = {
    id: number;
    name: string;
    email: string;
    telefono?: string | null;
    cargo?: string | null;
    estado?: string | boolean | number | null;
    roles?: UserRole[] | null;
};

type UserForm = {
    name: string;
    email: string;
    password: string;
    telefono: string;
    cargo: string;
    role: string;
};

const EMPTY_FORM: UserForm = {
    name: "",
    email: "",
    password: "",
    telefono: "",
    cargo: "",
    role: "",
};

const PAGE_SIZE = 8;

const normalize = (value: unknown) => String(value ?? "").trim().toLowerCase();

function isActive(value: UserRow["estado"]) {
    return ["activo", "active", "habilitado", "1", "true"].includes(normalize(value));
}

function isInactive(value: UserRow["estado"]) {
    return ["inactivo", "inactive", "deshabilitado", "0", "false"].includes(normalize(value));
}

function statusInfo(value: UserRow["estado"]) {
    if (isActive(value)) {
        return { label: "Activo", className: "bg-emerald-50 text-emerald-700 ring-emerald-200" };
    }
    if (isInactive(value)) {
        return { label: "Inactivo", className: "bg-slate-100 text-slate-600 ring-slate-200" };
    }
    return {
        label: value === null || value === undefined || value === "" ? "Sin estado" : String(value),
        className: "bg-amber-50 text-amber-700 ring-amber-200",
    };
}

function initials(name: string) {
    const parts = (name || "").trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "U";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function getRole(user: UserRow) {
    return user.roles?.[0]?.name ?? "Sin rol";
}

function csvCell(value: unknown) {
    const original = String(value ?? "");
    // Evita que Excel interprete datos proporcionados por usuarios como fórmulas.
    const safe = /^[\s]*[=+\-@]/.test(original) ? `'${original}` : original;
    return `"${safe.replace(/"/g, '""')}"`;
}

function StatCard({
    label,
    value,
    icon: Icon,
}: {
    label: string;
    value: number;
    icon: typeof UsersRound;
}) {
    return (
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-slate-500">{label}</p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
                </div>
                <span className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                    <Icon size={21} strokeWidth={1.8} aria-hidden="true" />
                </span>
            </div>
        </article>
    );
}

export const AdminControlPage = () => {
    const {
        fetchUsers,
        users,
        createUser,
        updateUser,
        error,
        loading,
        updateStatus,
    } = useUser();

    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [formData, setFormData] = useState<UserForm>({ ...EMPTY_FORM });
    const [submitting, setSubmitting] = useState(false);
    const [statusUpdatingId, setStatusUpdatingId] = useState<number | null>(null);
    const [formError, setFormError] = useState("");
    const [actionError, setActionError] = useState("");
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("todos");
    const [page, setPage] = useState(1);

    useEffect(() => {
        void fetchUsers();
        // Se conserva la carga inicial del hook actual.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        setPage(1);
    }, [search, roleFilter]);

    useEffect(() => {
        if (!modalOpen) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape" && !submitting) setModalOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [modalOpen, submitting]);

    const items = useMemo<UserRow[]>(() => (users ?? []) as UserRow[], [users]);
    const roleOptions = useMemo(
        () => [...new Set(["admin", "developer", ...items.flatMap((user) => (user.roles ?? []).map((role) => normalize(role.name)))])],
        [items],
    );

    const filteredUsers = useMemo(() => {
        const term = normalize(search);
        return items.filter((user) => {
            const matchesText =
                !term ||
                [user.name, user.email, user.cargo ?? "", getRole(user)].join(" ").toLowerCase().includes(term);
            const matchesRole =
                roleFilter === "todos" || (user.roles ?? []).some((role) => normalize(role.name) === normalize(roleFilter));
            return matchesText && matchesRole;
        });
    }, [items, search, roleFilter]);

    const pageCount = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
    const currentPage = Math.min(page, pageCount);
    const visibleUsers = filteredUsers.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    const administrators = items.filter((user) => (user.roles ?? []).some((role) => normalize(role.name) === "admin")).length;
    const developers = items.filter((user) => (user.roles ?? []).some((role) => normalize(role.name) === "developer")).length;

    const openCreateModal = () => {
        setEditingId(null);
        setFormData({ ...EMPTY_FORM });
        setFormError("");
        setModalOpen(true);
    };

    const openEditModal = (user: UserRow) => {
        setEditingId(user.id);
        setFormData({
            name: user.name ?? "",
            email: user.email ?? "",
            password: "", // Nunca se recupera la contraseña existente.
            telefono: user.telefono ?? "",
            cargo: user.cargo ?? "",
            role: normalize(user.roles?.[0]?.name),
        });
        setFormError("");
        setModalOpen(true);
    };

    const closeModal = () => {
        if (!submitting) setModalOpen(false);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (submitting) return;

        setSubmitting(true);
        setFormError("");
        try {
            if (editingId === null) {
                await createUser(formData);
            } else {
                const payload: Record<string, string> = { ...formData };
                if (!payload.password) delete payload.password;
                // Convención asumida: updateUser(id, datos). Verifica su firma en useUser.
                const saveUpdate = updateUser as unknown as (
                    id: number,
                    data: Record<string, string>,
                ) => Promise<unknown>;
                await saveUpdate(editingId, payload);
            }

            await fetchUsers();
            setModalOpen(false);
            setEditingId(null);
            setFormData({ ...EMPTY_FORM });
        } catch (caught) {
            console.error("Error al guardar usuario:", caught);
            setFormError("No se pudo guardar el usuario. Verifica los datos e inténtalo nuevamente.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleChangeStatus = async (user: UserRow) => {
        if (statusUpdatingId !== null) return;
        if (!isActive(user.estado) && !isInactive(user.estado)) {
            setActionError("El estado actual de este usuario no admite el cambio automático.");
            return;
        }
        const active = isActive(user.estado);
        const nextStatus = active ? "inactivo" : "activo";
        const verb = active ? "desactivar" : "activar";
        if (!window.confirm(`¿Deseas ${verb} la cuenta de ${user.name}?`)) return;

        setStatusUpdatingId(user.id);
        setActionError("");
        try {
            // Convención asumida: updateStatus(id, nuevoEstado).
            // Si tu hook alterna el estado con solo el id, adapta esta llamada.
            const saveStatus = updateStatus as unknown as (
                id: number,
                next: string,
            ) => Promise<unknown>;
            await saveStatus(user.id, nextStatus);
            await fetchUsers();
        } catch (caught) {
            console.error("Error al cambiar estado:", caught);
            setActionError("No se pudo actualizar el estado del usuario.");
        } finally {
            setStatusUpdatingId(null);
        }
    };

    const exportCsv = () => {
        if (filteredUsers.length === 0) return;
        const header = ["ID", "Nombre", "Correo", "Teléfono", "Cargo", "Rol", "Estado"];
        const rows = filteredUsers.map((user) => [
            user.id,
            user.name,
            user.email,
            user.telefono ?? "",
            user.cargo ?? "",
            getRole(user),
            statusInfo(user.estado).label,
        ]);
        const content = [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
        const blob = new Blob(["\uFEFF", content], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "usuarios_devinsight.csv";
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    const hookError = typeof error === "string" ? error : error ? String(error) : "";

    return (
        <main className="min-h-screen bg-slate-50 px-4 py-7 sm:px-6 lg:pl-64 lg:pr-8">
            <div className="mx-auto max-w-7xl space-y-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-700">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            Administración · Accesos
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            Centro de administración
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Gestiona las cuentas, los roles y el acceso de los colaboradores al sistema.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-sm shadow-emerald-100 transition hover:bg-emerald-700"
                    >
                        <Plus size={18} /> Nuevo usuario
                    </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <StatCard label="Usuarios registrados" value={items.length} icon={UsersRound} />
                    <StatCard label="Administradores" value={administrators} icon={ShieldCheck} />
                    <StatCard label="Desarrolladores" value={developers} icon={UserRoundCheck} />
                </div>

                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">Gestión de usuarios</h2>
                                <p className="mt-1 text-sm text-slate-500">Consulta y administra los accesos del equipo.</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => void fetchUsers()}
                                    disabled={loading}
                                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                                >
                                    <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Actualizar
                                </button>
                                <button
                                    type="button"
                                    onClick={exportCsv}
                                    disabled={filteredUsers.length === 0}
                                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                                >
                                    <Download size={16} /> Exportar CSV
                                </button>
                            </div>
                        </div>

                        <div className="mt-5 grid gap-3 md:grid-cols-[minmax(0,1fr)_200px]">
                            <label className="relative block">
                                <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Buscar por nombre, correo o cargo..."
                                    aria-label="Buscar usuarios"
                                    className="h-11 w-full rounded-xl border border-slate-200 pl-11 pr-3 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                                />
                            </label>
                            <select
                                value={roleFilter}
                                onChange={(event) => setRoleFilter(event.target.value)}
                                aria-label="Filtrar usuarios por rol"
                                className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                            >
                                <option value="todos">Todos los roles</option>
                                {roleOptions.map((role) => <option key={role} value={role}>{role}</option>)}
                            </select>
                        </div>
                    </div>

                    {(hookError || actionError) && (
                        <p role="alert" className="mx-5 mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                            {actionError || hookError}
                        </p>
                    )}

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-212.5 text-left">
                            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-6 py-4">Usuario</th>
                                    <th className="px-6 py-4">Cargo</th>
                                    <th className="px-6 py-4">Rol</th>
                                    <th className="px-6 py-4">Estado</th>
                                    <th className="px-6 py-4 text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                                {visibleUsers.map((user) => {
                                    const state = statusInfo(user.estado);
                                    return (
                                        <tr key={user.id} className="transition hover:bg-slate-50/80">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xs font-bold text-emerald-700">
                                                        {initials(user.name)}
                                                    </span>
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-slate-900">{user.name}</p>
                                                        <p className="mt-0.5 text-xs text-slate-500">{user.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">{user.cargo || "Sin especificar"}</td>
                                            <td className="px-6 py-4">
                                                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold capitalize text-slate-700">
                                                    {getRole(user)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${state.className}`}>
                                                    {state.label}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-end gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(user)}
                                                        title="Editar usuario"
                                                        aria-label={`Editar ${user.name}`}
                                                        className="rounded-lg p-2 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => void handleChangeStatus(user)}
                                                        disabled={statusUpdatingId !== null || (!isActive(user.estado) && !isInactive(user.estado))}
                                                        title={!isActive(user.estado) && !isInactive(user.estado) ? "Estado no reconocido" : isActive(user.estado) ? "Desactivar usuario" : "Activar usuario"}
                                                        aria-label={`${isActive(user.estado) ? "Desactivar" : "Activar"} ${user.name}`}
                                                        className={`rounded-lg p-2 disabled:opacity-40 ${isActive(user.estado)
                                                                ? "text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                                                                : "text-slate-500 hover:bg-emerald-50 hover:text-emerald-700"
                                                            }`}
                                                    >
                                                        {isActive(user.estado) ? <UserRoundX size={17} /> : <CheckCircle2 size={17} />}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>

                        {loading && items.length === 0 && (
                            <div className="p-14 text-center text-sm text-slate-500">Cargando usuarios...</div>
                        )}
                        {!loading && filteredUsers.length === 0 && (
                            <div className="px-6 py-14 text-center">
                                <UserRound size={30} className="mx-auto text-slate-300" />
                                <p className="mt-3 font-semibold text-slate-800">
                                    {items.length === 0 ? "No hay usuarios registrados" : "No se encontraron resultados"}
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                    {items.length === 0 ? "Agrega el primer usuario para empezar." : "Prueba otra búsqueda o filtro."}
                                </p>
                            </div>
                        )}
                    </div>

                    {filteredUsers.length > 0 && (
                        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 text-sm text-slate-500 sm:flex-row sm:px-6">
                            <p>Mostrando {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filteredUsers.length)} de {filteredUsers.length}</p>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setPage((previous) => Math.max(1, previous - 1))}
                                    disabled={currentPage === 1}
                                    aria-label="Página anterior"
                                    className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50 disabled:opacity-40"
                                ><ChevronLeft size={17} /></button>
                                <span className="px-2 font-semibold text-slate-700">{currentPage} / {pageCount}</span>
                                <button
                                    type="button"
                                    onClick={() => setPage((previous) => Math.min(pageCount, previous + 1))}
                                    disabled={currentPage === pageCount}
                                    aria-label="Página siguiente"
                                    className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50 disabled:opacity-40"
                                ><ChevronRight size={17} /></button>
                            </div>
                        </div>
                    )}
                </section>
            </div>

            {modalOpen && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) closeModal();
                    }}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="user-form-title"
                        className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
                    >
                        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Gestión de accesos</p>
                                <h2 id="user-form-title" className="mt-1 text-xl font-bold text-slate-900">
                                    {editingId !== null ? "Editar usuario" : "Nuevo usuario"}
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    {editingId !== null ? "Actualiza la información de la cuenta." : "Registra una nueva cuenta en el sistema."}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={submitting}
                                aria-label="Cerrar formulario"
                                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
                            ><X size={20} /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="max-h-[75vh] space-y-4 overflow-y-auto px-6 py-6">
                            <div>
                                <label htmlFor="user-name" className="mb-1.5 block text-sm font-semibold text-slate-700">Nombre completo <span className="text-rose-500">*</span></label>
                                <input id="user-name" required value={formData.name} onChange={(event) => setFormData((prev) => ({ ...prev, name: event.target.value }))} placeholder="Nombre y apellidos" className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
                            </div>
                            <div>
                                <label htmlFor="user-email" className="mb-1.5 block text-sm font-semibold text-slate-700">Correo electrónico <span className="text-rose-500">*</span></label>
                                <input id="user-email" type="email" required value={formData.email} onChange={(event) => setFormData((prev) => ({ ...prev, email: event.target.value }))} placeholder="usuario@empresa.com" className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
                            </div>
                            <div>
                                <label htmlFor="user-password" className="mb-1.5 block text-sm font-semibold text-slate-700">
                                    Contraseña {editingId === null && <span className="text-rose-500">*</span>}
                                </label>
                                <input
                                    id="user-password"
                                    type="password"
                                    autoComplete="new-password"
                                    minLength={8}
                                    required={editingId === null}
                                    value={formData.password}
                                    onChange={(event) => setFormData((prev) => ({ ...prev, password: event.target.value }))}
                                    placeholder={editingId === null ? "Mínimo 8 caracteres" : "Dejar vacío para conservarla"}
                                    className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                                />
                                {editingId !== null && <p className="mt-1 text-xs text-slate-500">Deja este campo vacío si no deseas cambiar la contraseña.</p>}
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="user-phone" className="mb-1.5 block text-sm font-semibold text-slate-700">Teléfono</label>
                                    <input id="user-phone" type="tel" value={formData.telefono} onChange={(event) => setFormData((prev) => ({ ...prev, telefono: event.target.value }))} placeholder="Número de contacto" className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
                                </div>
                                <div>
                                    <label htmlFor="user-position" className="mb-1.5 block text-sm font-semibold text-slate-700">Cargo</label>
                                    <input id="user-position" value={formData.cargo} onChange={(event) => setFormData((prev) => ({ ...prev, cargo: event.target.value }))} placeholder="Ej. Desarrollador Full Stack" className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
                                </div>
                            </div>
                            <div>
                                <label htmlFor="user-role" className="mb-1.5 block text-sm font-semibold text-slate-700">Rol <span className="text-rose-500">*</span></label>
                                <select id="user-role" required value={formData.role} onChange={(event) => setFormData((prev) => ({ ...prev, role: event.target.value }))} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100">
                                    <option value="">Selecciona un rol</option>
                                    {roleOptions.map((role) => <option key={role} value={role}>{role}</option>)}
                                </select>
                            </div>

                            {formError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{formError}</p>}

                            <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                                <button type="button" onClick={closeModal} disabled={submitting} className="h-11 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Cancelar</button>
                                <button type="submit" disabled={submitting} className="h-11 rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
                                    {submitting ? "Guardando..." : editingId !== null ? "Guardar cambios" : "Crear usuario"}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
        </main>
    );
};



