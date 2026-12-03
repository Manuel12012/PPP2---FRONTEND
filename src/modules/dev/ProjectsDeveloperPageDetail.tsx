
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    Clock3,
    FolderKanban,
    Plus,
    Search,
    X,
} from "lucide-react";
import { useProjects } from "../projects/hooks/useProjects";
import { useReport } from "../reports/useReport";

type ProjectReport = {
    id: number;
    nombre?: string | null;
    actividad: string;
    horas: number | string | null;
    estado?: string | null;
    comentarios?: string | null;
    fecha?: Date | string | null;
    project_id?: number | string | null;
    proyecto_id?: number | string | null;
    project?: { id?: number | string } | null;
};

type ReportForm = {
    nombre: string;
    fecha: string;
    actividad: string;
    horas: string;
    estado: string;
    comentarios: string;
};

const EMPTY_FORM: ReportForm = {
    nombre: "",
    fecha: "",
    actividad: "",
    horas: "",
    estado: "",
    comentarios: "",
};

function formatDate(value?: Date | string | null) {
    if (!value) return "Sin definir";

    const date = value instanceof Date
        ? value
        : new Date(value);

    if (Number.isNaN(date.getTime())) return "Sin definir";

    return date.toLocaleDateString("es-PE");
}

function toHours(value: ProjectReport["horas"]) {
    const number = Number(value ?? 0);
    return Number.isFinite(number) ? number : 0;
}

function statusInfo(value?: string | null) {
    const key = (value || "").toLowerCase().replaceAll(" ", "_");
    if (["finalizado", "completado", "terminado"].includes(key)) {
        return { label: "Finalizado", className: "bg-emerald-50 text-emerald-700 ring-emerald-200" };
    }
    if (["en_progreso", "en_curso"].includes(key)) {
        return { label: "En progreso", className: "bg-sky-50 text-sky-700 ring-sky-200" };
    }
    if (key === "pendiente") {
        return { label: "Pendiente", className: "bg-amber-50 text-amber-700 ring-amber-200" };
    }
    if (key === "bloqueado") {
        return { label: "Bloqueado", className: "bg-rose-50 text-rose-700 ring-rose-200" };
    }
    return { label: value || "Sin estado", className: "bg-slate-100 text-slate-700 ring-slate-200" };
}

function StatCard({
    label,
    value,
    icon: Icon,
}: {
    label: string;
    value: string | number;
    icon: typeof ClipboardList;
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

const ProjectsDeveloperPageDetail = () => {
    const { id } = useParams();
    const projectId = Number(id);
    const validId = Number.isInteger(projectId) && projectId > 0;
    const navigate = useNavigate();

    const { project, fetchProjectById } = useProjects();
    const { reports, createReport, fetchReport } = useReport();

    const [modalOpen, setModalOpen] = useState(false);
    const [formData, setFormData] = useState<ReportForm>({ ...EMPTY_FORM });
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!validId) {
            setLoading(false);
            return;
        }

        let mounted = true;
        setLoading(true);
        setLoadError("");

        Promise.all([fetchProjectById(projectId), fetchReport()])
            .catch((caught) => {
                console.error("Error al cargar el proyecto:", caught);
                if (mounted) setLoadError("No se pudo cargar toda la información del proyecto.");
            })
            .finally(() => {
                if (mounted) setLoading(false);
            });

        return () => {
            mounted = false;
        };
        // Se respetan las funciones proporcionadas por los hooks actuales.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [projectId, validId]);

    useEffect(() => {
        if (!modalOpen) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape" && !submitting) setModalOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [modalOpen, submitting]);

    const projectReports = useMemo(() => {
        const rows = (reports ?? []) as ProjectReport[];
        return rows.filter((item) => {
            const relatedId = item.project_id ?? item.proyecto_id ?? item.project?.id;
            return relatedId !== null && relatedId !== undefined && Number(relatedId) === projectId;
        });
    }, [reports, projectId]);

    const visibleReports = useMemo(() => {
        const term = search.trim().toLocaleLowerCase("es-PE");
        return projectReports
            .filter((item) =>
                !term ||
                [item.nombre ?? "", item.actividad, item.estado ?? "", item.comentarios ?? "", item.fecha ?? ""]
                    .join(" ")
                    .toLocaleLowerCase("es-PE")
                    .includes(term),
            )
            .sort((a, b) =>
                new Date(b.fecha ?? 0).getTime() -
                new Date(a.fecha ?? 0).getTime()
            );
    }, [projectReports, search]);

    const totalHours = projectReports.reduce((sum, item) => sum + toHours(item.horas), 0);
    const completed = projectReports.filter((item) =>
        ["finalizado", "completado", "terminado"].includes((item.estado || "").toLowerCase()),
    ).length;
    const formattedHours = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 1 }).format(totalHours);

    const openCreateModal = () => {
        setFormData({ ...EMPTY_FORM });
        setFormError("");
        setModalOpen(true);
    };

    const closeModal = () => {
        if (!submitting) setModalOpen(false);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (submitting || !validId) return;

        const hours = Number(formData.horas);
        if (!Number.isFinite(hours) || hours <= 0) {
            setFormError("Ingresa una cantidad de horas mayor que cero.");
            return;
        }

        setSubmitting(true);
        setFormError("");
        try {
            const created = await createReport({
                ...formData,
                horas: hours,
                project_id: projectId,
            });

            // El useReport original devuelve undefined cuando captura un error.
            if (created === undefined) {
                throw new Error("El servicio no confirmó la creación del reporte.");
            }

            await fetchReport();
            setModalOpen(false);
            setFormData({ ...EMPTY_FORM });
        } catch (caught) {
            console.error("Error al crear reporte:", caught);
            setFormError("No se pudo registrar el reporte. Verifica los datos e inténtalo nuevamente.");
        } finally {
            setSubmitting(false);
        }
    };

    if (!validId) {
        return (
            <main className="min-h-screen bg-slate-50 px-6 py-10 lg:pl-64">
                <p className="font-semibold text-rose-700">El identificador del proyecto no es válido.</p>
                <button onClick={() => navigate("/projectsDeveloper")} className="mt-4 text-sm font-semibold text-emerald-700 underline">Volver a mis proyectos</button>
            </main>
        );
    }

    if (loading) {
        return (
            <main className="min-h-screen bg-slate-50 px-6 py-10 text-sm text-slate-500 lg:pl-64">
                Cargando información del proyecto...
            </main>
        );
    }

    if (!project) {
        return (
            <main className="min-h-screen bg-slate-50 px-6 py-10 lg:pl-64">
                <p className="font-semibold text-slate-900">No se encontró el proyecto.</p>
                {loadError && <p className="mt-2 text-sm text-rose-700">{loadError}</p>}
                <button onClick={() => navigate("/projectsDeveloper")} className="mt-4 text-sm font-semibold text-emerald-700 underline">Volver a mis proyectos</button>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-slate-50 px-4 py-7 sm:px-6 lg:pl-64 lg:pr-8">
            <div className="mx-auto max-w-7xl space-y-6">
                <button
                    type="button"
                    onClick={() => navigate("/projectsDeveloper")}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
                >
                    <ArrowLeft size={17} /> Volver a mis proyectos
                </button>

                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-700">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            Espacio de trabajo · Detalle del proyecto
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            {project.nombre}
                        </h1>
                        <p className="mt-2 max-w-3xl text-sm text-slate-500">
                            Registra tus actividades y consulta los reportes vinculados a este proyecto.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-sm shadow-emerald-100 transition hover:bg-emerald-700"
                    >
                        <Plus size={18} /> Nuevo reporte
                    </button>
                </header>

                {loadError && (
                    <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">{loadError}</p>
                )}

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <StatCard label="Reportes del proyecto" value={projectReports.length} icon={ClipboardList} />
                    <StatCard label="Horas registradas" value={`${formattedHours} h`} icon={Clock3} />
                    <StatCard label="Actividades finalizadas" value={completed} icon={CheckCircle2} />
                </div>

                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Reportes del proyecto</h2>
                            <p className="mt-1 text-sm text-slate-500">{visibleReports.length} registros encontrados</p>
                        </div>
                        <label className="relative block w-full md:max-w-sm">
                            <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Buscar actividad o comentario..."
                                aria-label="Buscar reportes del proyecto"
                                className="h-11 w-full rounded-xl border border-slate-200 pl-11 pr-4 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                            />
                        </label>
                    </div>

                    {visibleReports.length === 0 ? (
                        <div className="py-16 text-center">
                            <FolderKanban size={32} strokeWidth={1.6} className="mx-auto text-slate-300" />
                            <p className="mt-3 font-semibold text-slate-800">
                                {projectReports.length === 0 ? "Aún no hay reportes en este proyecto" : "No se encontraron reportes"}
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                {projectReports.length === 0
                                    ? "Registra la primera actividad para comenzar el seguimiento."
                                    : "Prueba con otra palabra de búsqueda."}
                            </p>
                        </div>
                    ) : (
                        <div className="mt-6 grid gap-4 md:grid-cols-2">
                            {visibleReports.map((item) => {
                                const badge = statusInfo(item.estado);
                                return (
                                    <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-200 hover:shadow-sm">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                {item.nombre && <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-emerald-700">{item.nombre}</p>}
                                                <h3 className="text-base font-bold leading-snug text-slate-900">{item.actividad}</h3>
                                            </div>
                                            <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${badge.className}`}>
                                                {badge.label}
                                            </span>
                                        </div>
                                        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                                            <span className="inline-flex items-center gap-1.5"><CalendarDays size={15} /> {formatDate(item.fecha)}</span>
                                            <span className="inline-flex items-center gap-1.5"><Clock3 size={15} /> {toHours(item.horas)} horas</span>
                                        </div>
                                        <div className="mt-4 rounded-xl bg-slate-50 p-3">
                                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Observaciones</p>
                                            <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                                                {item.comentarios || "Sin observaciones registradas."}
                                            </p>
                                        </div>
                                    </article>
                                );
                            })}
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
                        aria-labelledby="report-form-title"
                        className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
                    >
                        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Registro de actividades</p>
                                <h2 id="report-form-title" className="mt-1 text-xl font-bold text-slate-900">Nuevo reporte</h2>
                                <p className="mt-1 text-sm text-slate-500">Registra el trabajo realizado en el proyecto.</p>
                            </div>
                            <button type="button" onClick={closeModal} disabled={submitting} aria-label="Cerrar formulario" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-40">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="max-h-[75vh] space-y-4 overflow-y-auto px-6 py-6">
                            <div>
                                <label htmlFor="report-name" className="mb-1.5 block text-sm font-semibold text-slate-700">Nombre del reporte</label>
                                <input id="report-name" value={formData.nombre} onChange={(event) => setFormData((prev) => ({ ...prev, nombre: event.target.value }))} placeholder="Ej. Avance del módulo de usuarios" className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="report-date" className="mb-1.5 block text-sm font-semibold text-slate-700">Fecha <span className="text-rose-500">*</span></label>
                                    <input id="report-date" type="date" required value={formData.fecha} onChange={(event) => setFormData((prev) => ({ ...prev, fecha: event.target.value }))} className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
                                </div>
                                <div>
                                    <label htmlFor="report-hours" className="mb-1.5 block text-sm font-semibold text-slate-700">Horas trabajadas <span className="text-rose-500">*</span></label>
                                    <input id="report-hours" type="number" min="0.01" step="any" required value={formData.horas} onChange={(event) => setFormData((prev) => ({ ...prev, horas: event.target.value }))} placeholder="Ej. 4" className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="report-activity" className="mb-1.5 block text-sm font-semibold text-slate-700">Actividad realizada <span className="text-rose-500">*</span></label>
                                <textarea id="report-activity" rows={3} required value={formData.actividad} onChange={(event) => setFormData((prev) => ({ ...prev, actividad: event.target.value }))} placeholder="Describe brevemente la actividad realizada..." className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
                            </div>

                            <div>
                                <label htmlFor="report-status" className="mb-1.5 block text-sm font-semibold text-slate-700">Estado <span className="text-rose-500">*</span></label>
                                <select id="report-status" required value={formData.estado} onChange={(event) => setFormData((prev) => ({ ...prev, estado: event.target.value }))} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100">
                                    <option value="">Selecciona un estado</option>
                                    <option value="pendiente">Pendiente</option>
                                    <option value="en_progreso">En progreso</option>
                                    <option value="finalizado">Finalizado</option>
                                </select>
                            </div>

                            <div>
                                <label htmlFor="report-comments" className="mb-1.5 block text-sm font-semibold text-slate-700">Comentarios y observaciones</label>
                                <textarea id="report-comments" rows={3} value={formData.comentarios} onChange={(event) => setFormData((prev) => ({ ...prev, comentarios: event.target.value }))} placeholder="Pendientes, bloqueos u observaciones..." className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
                            </div>

                            {formError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{formError}</p>}

                            <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                                <button type="button" onClick={closeModal} disabled={submitting} className="h-11 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Cancelar</button>
                                <button type="submit" disabled={submitting} className="h-11 rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
                                    {submitting ? "Guardando..." : "Registrar reporte"}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
        </main>
    );
};

export default ProjectsDeveloperPageDetail;



