import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    BriefcaseBusiness,
    ChevronRight,
    FolderKanban,
    RefreshCw,
    Search,
    UserRound,
    UsersRound,
    X,
} from "lucide-react";
import { useDevelopers } from "../hooks/useDevelopers";

type DeveloperProject = {
    id: number | string;
    nombre: string;
};

type DeveloperRow = {
    id: number | string;
    name: string;
    cargo?: string | null;
    projects?: DeveloperProject[] | null;
    estado: DeveloperStatus;
};

type DeveloperStatus = "activo" | "inactivo";

function initials(name: string) {
    const parts = (name || "").trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "D";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function StatCard({
    title,
    value,
    icon: Icon,
}: {
    title: string;
    value: number;
    icon: typeof UsersRound;
}) {
    return (
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-slate-500">{title}</p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
                </div>
                <span className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                    <Icon size={21} strokeWidth={1.8} aria-hidden="true" />
                </span>
            </div>
        </article>
    );
}

export const DevelopersPage = () => {
    const { fetchDevelopers, developers, fetchStats, statsDeveloper } = useDevelopers();
    const navigate = useNavigate();
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [selected, setSelected] = useState<DeveloperRow | null>(null);

    useEffect(() => {
        let mounted = true;

        Promise.all([fetchDevelopers(), fetchStats()])
            .catch((caught) => {
                console.error("Error al cargar desarrolladores:", caught);
                if (mounted) setError("No se pudieron cargar todos los datos. Intenta actualizar.");
            })
            .finally(() => {
                if (mounted) setLoading(false);
            });

        return () => {
            mounted = false;
        };
        // Se mantienen las llamadas iniciales tal como funciona el hook actual.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (!selected) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setSelected(null);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [selected]);

    const refresh = async () => {
        if (refreshing) return;
        setRefreshing(true);
        setError("");
        try {
            await Promise.all([fetchDevelopers(), fetchStats()]);
        } catch (caught) {
            console.error("Error al actualizar desarrolladores:", caught);
            setError("No se pudieron actualizar los datos. Intenta nuevamente.");
        } finally {
            setRefreshing(false);
        }
    };

    const items = useMemo<DeveloperRow[]>(
        () => (developers ?? []) as DeveloperRow[],
        [developers],
    );
    const filteredDevelopers = useMemo(() => {
        const term = search.trim().toLocaleLowerCase("es-PE");
        if (!term) return items;

        return items.filter((developer) =>
            [
                developer.name,
                developer.cargo ?? "",
                ...(developer.projects ?? []).map((project) => project.nombre),
            ]
                .join(" ")
                .toLocaleLowerCase("es-PE")
                .includes(term),
        );
    }, [items, search]);

    const safeStatsDeveloper = statsDeveloper ?? { total: 0 };

    const total = Number(safeStatsDeveloper.total ?? items.length) || 0;
    const assignedDevelopers = items.filter((developer) => (developer.projects?.length ?? 0) > 0).length;
    const totalAssignments = items.reduce(
        (count, developer) => count + (developer.projects?.length ?? 0),
        0,
    );

    return (
        <main className="min-h-screen bg-slate-50 px-4 py-7 sm:px-6 lg:pl-64 lg:pr-8">
            <div className="mx-auto max-w-7xl space-y-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-700">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            Administración · Equipo
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            Desarrolladores
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Consulta los integrantes del equipo y los proyectos que tienen asignados.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => void refresh()}
                        disabled={loading || refreshing}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-50"
                    >
                        <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
                        {refreshing ? "Actualizando..." : "Actualizar"}
                    </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <StatCard title="Total de desarrolladores" value={total} icon={UsersRound} />
                    <StatCard title="Con proyectos asignados" value={assignedDevelopers} icon={UserRound} />
                    <StatCard title="Asignaciones de proyectos" value={totalAssignments} icon={BriefcaseBusiness} />
                </div>

                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Directorio del equipo</h2>
                            <p className="mt-1 text-sm text-slate-500">
                                {filteredDevelopers.length} colaboradores encontrados
                            </p>
                        </div>
                        <label className="relative block w-full md:max-w-sm">
                            <Search
                                size={18}
                                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Buscar por nombre, cargo o proyecto..."
                                aria-label="Buscar desarrolladores"
                                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                            />
                        </label>
                    </div>

                    {error && (
                        <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                            {error}
                        </p>
                    )}

                    {loading ? (
                        <div className="py-16 text-center text-sm text-slate-500">Cargando desarrolladores...</div>
                    ) : filteredDevelopers.length === 0 ? (
                        <div className="py-16 text-center">
                            <UsersRound size={32} strokeWidth={1.6} className="mx-auto text-slate-300" />
                            <p className="mt-3 font-semibold text-slate-800">
                                {items.length === 0 ? "Todavía no hay desarrolladores registrados" : "No se encontraron resultados"}
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                {items.length === 0
                                    ? "Los colaboradores aparecerán aquí cuando estén registrados."
                                    : "Prueba con otro nombre, cargo o proyecto."}
                            </p>
                        </div>
                    ) : (
                        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {filteredDevelopers.map((developer) => {
                                const assignedProjects = developer.projects ?? [];
                                return (
                                    <article
                                        key={developer.id}
                                        className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-200 hover:shadow-md"
                                    >
                                        <div className="flex items-start gap-3.5">
                                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-lg font-bold text-emerald-700">
                                                {initials(developer.name)}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <h3 className="truncate text-base font-bold text-slate-900" title={developer.name}>
                                                    {developer.name}
                                                </h3>
                                                <p className="mt-1 truncate text-sm text-slate-500" title={developer.cargo ?? ""}>
                                                    {developer.cargo || "Cargo no especificado"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-5 border-t border-slate-100 pt-4">
                                            <div className="mb-3 flex items-center justify-between">
                                                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                                                    <FolderKanban size={15} /> Proyectos
                                                </span>
                                                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                                                    {assignedProjects.length}
                                                </span>
                                            </div>

                                            {assignedProjects.length > 0 ? (
                                                <div className="flex min-h-16 flex-wrap content-start gap-2">
                                                    {assignedProjects.slice(0, 3).map((project) => (
                                                        <button
                                                            key={project.id}
                                                            type="button"
                                                            onClick={() => navigate(`/projects/${project.id}`)}
                                                            className="max-w-full truncate rounded-lg bg-emerald-50 px-2.5 py-1.5 text-left text-xs font-medium text-emerald-700 transition hover:bg-emerald-100"
                                                            title={`Abrir ${project.nombre}`}
                                                        >
                                                            {project.nombre}
                                                        </button>
                                                    ))}
                                                    {assignedProjects.length > 3 && (
                                                        <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-500">
                                                            +{assignedProjects.length - 3} más
                                                        </span>
                                                    )}
                                                </div>
                                            ) : (
                                                <p className="min-h-16 text-sm text-slate-400">Sin proyectos asignados</p>
                                            )}
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setSelected(developer)}
                                            className="mt-auto flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                                        >
                                            Ver detalles <ChevronRight size={16} />
                                        </button>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>

            {selected && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) setSelected(null);
                    }}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="developer-detail-title"
                        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 font-bold text-emerald-700">
                                    {initials(selected.name)}
                                </div>
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Colaborador</p>
                                    <h2 id="developer-detail-title" className="text-lg font-bold text-slate-900">
                                        {selected.name}
                                    </h2>
                                    <p className="text-sm text-slate-500">{selected.cargo || "Cargo no especificado"}</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelected(null)}
                                aria-label="Cerrar detalles"
                                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="mt-6 border-t border-slate-100 pt-5">
                            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                                <FolderKanban size={17} className="text-emerald-700" /> Proyectos asignados
                            </h3>
                            {(selected.projects?.length ?? 0) === 0 ? (
                                <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">Sin proyectos asignados.</p>
                            ) : (
                                <div className="max-h-64 space-y-2 overflow-y-auto">
                                    {selected.projects?.map((project) => (
                                        <button
                                            key={project.id}
                                            type="button"
                                            onClick={() => navigate(`/projects/${project.id}`)}
                                            className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                                        >
                                            {project.nombre} <ChevronRight size={16} />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            )}
        </main>
    );
};
