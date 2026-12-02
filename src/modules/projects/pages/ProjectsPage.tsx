import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  FolderKanban,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

import { useProjects } from "../hooks/useProjects";
import { useProjectStats } from "../hooks/useProjectsStats";
import { deleteProject } from "../../../api/projects.api";
import { useDebounce } from "../../../utilities/useDebounce";

type ProjectForm = {
  nombre: string;
  descripcion: string;
  fecha_inicio: string;
  fecha_fin: string;
  estado: string;
};

const EMPTY_FORM: ProjectForm = {
  nombre: "",
  descripcion: "",
  fecha_inicio: "",
  fecha_fin: "",
  estado: "",
};

const PAGE_SIZE = 8;

function formatDate(value?: string | null) {
  if (!value) return "Sin definir";
  const [year, month, day] = value.slice(0, 10).split("-");
  return year && month && day ? `${day}/${month}/${year}` : value;
}

function statusInfo(value?: string | null) {
  const normalized = (value || "").toLowerCase().replaceAll(" ", "_");
  switch (normalized) {
    case "finalizado":
    case "completado":
      return { label: "Finalizado", className: "bg-emerald-50 text-emerald-700 ring-emerald-200" };
    case "en_progreso":
      return { label: "En progreso", className: "bg-sky-50 text-sky-700 ring-sky-200" };
    case "pendiente":
      return { label: "Pendiente", className: "bg-amber-50 text-amber-700 ring-amber-200" };
    default:
      return { label: value || "Sin estado", className: "bg-slate-100 text-slate-700 ring-slate-200" };
  }
}

function StatCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: number;
  icon: typeof FolderKanban;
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

export default function ProjectsPage() {
  const { fetchProjects, projects, createProject, updateProject } = useProjects();
  const { stats } = useProjectStats();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<ProjectForm>(EMPTY_FORM);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("todos");
  const [page, setPage] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formError, setFormError] = useState("");

  const debouncedSearch = useDebounce(search, 500);

  // Se conserva el patrón de consulta de tu hook actual.
  // Si fetchProjects se memoriza con useCallback en useProjects, inclúyelo en las dependencias.
  useEffect(() => {
    void fetchProjects(debouncedSearch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submitting) setModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, submitting]);

  const items = projects ?? [];
  const filteredProjects = useMemo(
    () =>
      items.filter((project) => statusFilter === "todos" || project.estado === statusFilter),
    [projects, statusFilter],
  );
  const pageCount = Math.max(1, Math.ceil(filteredProjects.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleProjects = filteredProjects.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const openCreateModal = () => {
    setActiveId(null);
    setFormData({ ...EMPTY_FORM });
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (id: number) => {
    const project = items.find((item) => item.id === id);
    if (!project) return;

    setActiveId(id);
    setFormData({
      nombre: project.nombre ?? "",
      descripcion: project.descripcion ?? "",
      fecha_inicio: project.fecha_inicio?.slice(0, 10) ?? "",
      fecha_fin: project.fecha_fin?.slice(0, 10) ?? "",
      estado: project.estado ?? "",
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

    if (formData.fecha_fin && formData.fecha_fin < formData.fecha_inicio) {
      setFormError("La fecha de fin no puede ser anterior a la fecha de inicio.");
      return;
    }

    setSubmitting(true);
    setFormError("");

    try {
      if (activeId !== null) {
        await updateProject(activeId, formData);
      } else {
        await createProject(formData);
      }

      await fetchProjects(debouncedSearch);
      setModalOpen(false);
      setActiveId(null);
      setFormData({ ...EMPTY_FORM });
    } catch (error) {
      console.error("Error al guardar proyecto:", error);
      setFormError("No se pudo guardar el proyecto. Revisa los campos e inténtalo nuevamente.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (deletingId !== null) return;
    const confirmed = window.confirm(`¿Seguro que deseas eliminar el proyecto «${name}»?`);
    if (!confirmed) return;

    setDeletingId(id);
    try {
      await deleteProject(id);
      await fetchProjects(debouncedSearch);
    } catch (error) {
      console.error("Error al eliminar proyecto:", error);
      window.alert("No se pudo eliminar el proyecto. Inténtalo nuevamente.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-7 sm:px-6 lg:pl-64 lg:pr-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Administración · Proyectos
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Gestión de proyectos
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Administra los proyectos, consulta su avance y mantén actualizada su información.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-sm shadow-emerald-100 transition hover:bg-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <Plus size={18} /> Nuevo proyecto
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard title="Proyectos totales" value={stats?.total ?? 0} icon={FolderKanban} />
          <StatCard title="En progreso" value={stats?.in_progress ?? 0} icon={Clock3} />
          <StatCard title="Finalizados" value={stats?.completed ?? 0} icon={CheckCircle2} />
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Listado de proyectos</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Selecciona un proyecto para consultar sus detalles.
                </p>
              </div>
              <span className="text-xs font-medium text-slate-400">
                {filteredProjects.length} proyectos encontrados
              </span>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-[minmax(0,1fr)_200px]">
              <label className="relative block">
                <Search
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar proyectos por nombre..."
                  aria-label="Buscar proyectos"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </label>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filtrar proyectos por estado"
                className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              >
                <option value="todos">Todos los estados</option>
                <option value="pendiente">Pendiente</option>
                <option value="en_progreso">En progreso</option>
                <option value="finalizado">Finalizado</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-4">Proyecto</th>
                  <th className="px-6 py-4">Fecha de inicio</th>
                  <th className="px-6 py-4">Fecha de fin</th>
                  <th className="px-6 py-4">Estado</th>
                  <th className="px-6 py-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {visibleProjects.map((project) => {
                  const state = statusInfo(project.estado);
                  return (
                    <tr key={project.id} className="transition hover:bg-slate-50/80">
                      <td className="max-w-[350px] px-6 py-4">
                        <button
                          type="button"
                          onClick={() => navigate(`/projects/${project.id}`)}
                          className="group text-left"
                        >
                          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 transition group-hover:text-emerald-700">
                            {project.nombre}
                            <ExternalLink size={14} className="opacity-0 transition group-hover:opacity-100" />
                          </span>
                          <span className="mt-1 block max-w-[320px] truncate text-xs font-normal text-slate-500" title={project.descripcion ?? ""}>
                            {project.descripcion || "Sin descripción"}
                          </span>
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">{formatDate(project.fecha_inicio)}</td>
                      <td className="whitespace-nowrap px-6 py-4">{formatDate(project.fecha_fin)}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${state.className}`}>
                          {state.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(project.id)}
                            aria-label={`Editar ${project.nombre}`}
                            title="Editar proyecto"
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700"
                          >
                            <Pencil size={17} />
                          </button>
                          <button
                            type="button"
                            disabled={deletingId !== null}
                            onClick={() => void handleDelete(project.id, project.nombre)}
                            aria-label={`Eliminar ${project.nombre}`}
                            title="Eliminar proyecto"
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {filteredProjects.length === 0 && (
              <div className="px-6 py-16 text-center">
                <FolderKanban size={32} strokeWidth={1.6} className="mx-auto text-slate-300" />
                <p className="mt-3 font-semibold text-slate-800">
                  {items.length === 0 ? "No hay proyectos registrados" : "No se encontraron proyectos"}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {items.length === 0
                    ? "Crea tu primer proyecto para empezar a gestionarlo."
                    : "Prueba con otra búsqueda o estado."}
                </p>
              </div>
            )}
          </div>

          {filteredProjects.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 text-sm text-slate-500 sm:flex-row sm:px-6">
              <span>
                Mostrando {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filteredProjects.length)} de {filteredProjects.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Página anterior"
                  onClick={() => setPage((previous) => Math.max(1, previous - 1))}
                  disabled={currentPage === 1}
                  className="rounded-lg border border-slate-200 p-2 transition hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft size={17} />
                </button>
                <span className="px-2 font-semibold text-slate-700">{currentPage} / {pageCount}</span>
                <button
                  type="button"
                  aria-label="Página siguiente"
                  onClick={() => setPage((previous) => Math.min(pageCount, previous + 1))}
                  disabled={currentPage === pageCount}
                  className="rounded-lg border border-slate-200 p-2 transition hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronRight size={17} />
                </button>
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
            aria-labelledby="project-form-title"
            className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  Gestión de proyectos
                </p>
                <h2 id="project-form-title" className="mt-1 text-xl font-bold text-slate-900">
                  {activeId !== null ? "Editar proyecto" : "Nuevo proyecto"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Completa la información para {activeId !== null ? "actualizar" : "registrar"} el proyecto.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={submitting}
                aria-label="Cerrar formulario"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="max-h-[75vh] space-y-5 overflow-y-auto px-6 py-6">
              <div>
                <label htmlFor="project-name" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Nombre del proyecto <span className="text-rose-500">*</span>
                </label>
                <input
                  id="project-name"
                  autoFocus
                  required
                  value={formData.nombre}
                  onChange={(event) => setFormData((prev) => ({ ...prev, nombre: event.target.value }))}
                  placeholder="Ej. Sistema web de gestión"
                  className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label htmlFor="project-description" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Descripción
                </label>
                <textarea
                  id="project-description"
                  rows={3}
                  value={formData.descripcion}
                  onChange={(event) => setFormData((prev) => ({ ...prev, descripcion: event.target.value }))}
                  placeholder="Describe brevemente el objetivo del proyecto..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-3 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="project-start" className="mb-1.5 block text-sm font-semibold text-slate-700">
                    <CalendarDays size={15} className="mr-1 inline" /> Fecha de inicio <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="project-start"
                    type="date"
                    required
                    value={formData.fecha_inicio}
                    onChange={(event) => setFormData((prev) => ({ ...prev, fecha_inicio: event.target.value }))}
                    className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
                <div>
                  <label htmlFor="project-end" className="mb-1.5 block text-sm font-semibold text-slate-700">
                    <CalendarDays size={15} className="mr-1 inline" /> Fecha de fin
                  </label>
                  <input
                    id="project-end"
                    type="date"
                    min={formData.fecha_inicio || undefined}
                    value={formData.fecha_fin}
                    onChange={(event) => setFormData((prev) => ({ ...prev, fecha_fin: event.target.value }))}
                    className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="project-status" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Estado <span className="text-rose-500">*</span>
                </label>
                <select
                  id="project-status"
                  required
                  value={formData.estado}
                  onChange={(event) => setFormData((prev) => ({ ...prev, estado: event.target.value }))}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                >
                  <option value="">Selecciona un estado</option>
                  <option value="pendiente">Pendiente</option>
                  <option value="en_progreso">En progreso</option>
                  <option value="finalizado">Finalizado</option>
                </select>
              </div>

              {formError && (
                <p role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" /> {formError}
                </p>
              )}

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={submitting}
                  className="h-11 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-11 rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Guardando..." : activeId !== null ? "Guardar cambios" : "Crear proyecto"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
