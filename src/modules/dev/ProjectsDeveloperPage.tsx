
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FolderKanban,
  ListTodo,
  Search,
} from "lucide-react";
import { useDeveloperProjects } from "../developers/hooks/useDeveloperProjects";

type DeveloperProject = {
  id: number | string;
  nombre: string;
  descripcion?: string | null;
  estado: string;
  fecha_inicio?: string | null;
  fecha_fin?: string | null;
};

type StatusDisplay = { label: string; className: string };

const STATUS: Record<string, StatusDisplay> = {
  pendiente: {
    label: "Pendiente",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  en_progreso: {
    label: "En progreso",
    className: "bg-sky-50 text-sky-700 ring-sky-200",
  },
  finalizado: {
    label: "Finalizado",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
};

function getBadge(estado?: string | null): StatusDisplay {
  const key = (estado || "").toLowerCase().replaceAll(" ", "_");
  return STATUS[key] ?? {
    label: estado || "Sin estado",
    className: "bg-slate-100 text-slate-700 ring-slate-200",
  };
}

function formatDate(value?: string | null) {
  if (!value) return "Sin definir";
  const [year, month, day] = value.slice(0, 10).split("-");
  return year && month && day ? `${day}/${month}/${year}` : value;
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: typeof FolderKanban;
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

export default function ProjectsDeveloperPage() {
  const { projects, loading } = useDeveloperProjects();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("todos");

  const items = useMemo<DeveloperProject[]>(
    () => (projects ?? []) as DeveloperProject[],
    [projects],
  );

  const stats = useMemo(
    () => ({
      total: items.length,
      inProgress: items.filter((project) => project.estado === "en_progreso").length,
      finished: items.filter((project) => project.estado === "finalizado").length,
      pending: items.filter((project) => project.estado === "pendiente").length,
    }),
    [items],
  );

  const filteredProjects = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("es-PE");
    return items.filter((project) => {
      const matchesText =
        !term ||
        `${project.nombre} ${project.descripcion ?? ""}`
          .toLocaleLowerCase("es-PE")
          .includes(term);
      const matchesStatus = statusFilter === "todos" || project.estado === statusFilter;
      return matchesText && matchesStatus;
    });
  }, [items, search, statusFilter]);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("todos");
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-7 sm:px-6 lg:pl-64 lg:pr-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Espacio de trabajo · Desarrollo
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Mis proyectos
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Consulta tus proyectos asignados y accede al seguimiento de sus actividades.
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total asignados" value={stats.total} icon={FolderKanban} />
          <StatCard label="En progreso" value={stats.inProgress} icon={Clock3} />
          <StatCard label="Finalizados" value={stats.finished} icon={CheckCircle2} />
          <StatCard label="Pendientes" value={stats.pending} icon={ListTodo} />
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Proyectos asignados</h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredProjects.length} proyectos encontrados
              </p>
            </div>
            <div className="grid w-full gap-3 sm:grid-cols-[minmax(0,1fr)_180px] md:max-w-2xl">
              <label className="relative block">
                <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar mis proyectos..."
                  aria-label="Buscar proyectos asignados"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-3 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </label>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filtrar proyectos por estado"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              >
                <option value="todos">Todos los estados</option>
                <option value="pendiente">Pendientes</option>
                <option value="en_progreso">En progreso</option>
                <option value="finalizado">Finalizados</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center text-sm text-slate-500">Cargando proyectos asignados...</div>
          ) : filteredProjects.length === 0 ? (
            <div className="py-16 text-center">
              <FolderKanban size={32} strokeWidth={1.6} className="mx-auto text-slate-300" />
              <p className="mt-3 font-semibold text-slate-800">
                {items.length === 0 ? "Aún no tienes proyectos asignados" : "No se encontraron proyectos"}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {items.length === 0
                  ? "Los proyectos aparecerán cuando un administrador te asigne uno."
                  : "Prueba con otra búsqueda o estado."}
              </p>
              {items.length > 0 && (
                <button type="button" onClick={clearFilters} className="mt-4 text-sm font-semibold text-emerald-700 hover:underline">
                  Limpiar filtros
                </button>
              )}
            </div>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {filteredProjects.map((project) => {
                const badge = getBadge(project.estado);
                return (
                  <article
                    key={project.id}
                    className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-200 hover:shadow-md sm:p-6"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                        <FolderKanban size={20} strokeWidth={1.8} />
                      </span>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${badge.className}`}>
                        {badge.label}
                      </span>
                    </div>

                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => navigate(`/projectsDeveloper/${project.id}`)}
                        className="group inline-flex max-w-full items-center gap-1.5 text-left text-lg font-bold text-slate-900 transition hover:text-emerald-700"
                      >
                        <span className="truncate">{project.nombre}</span>
                        <ArrowUpRight size={16} className="shrink-0 opacity-0 transition group-hover:opacity-100" />
                      </button>
                      <p className="mt-1 text-xs font-medium text-slate-400">Proyecto #{project.id}</p>
                      {project.descripcion && (
                        <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-relaxed text-slate-500">
                          {project.descripcion}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
                      <div>
                        <p className="flex items-center gap-1.5 text-xs text-slate-400">
                          <CalendarDays size={14} /> Inicio
                        </p>
                        <p className="mt-1 font-medium text-slate-700">{formatDate(project.fecha_inicio)}</p>
                      </div>
                      <div>
                        <p className="flex items-center gap-1.5 text-xs text-slate-400">
                          <CalendarDays size={14} /> Fecha de fin
                        </p>
                        <p className="mt-1 font-medium text-slate-700">{formatDate(project.fecha_fin)}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate(`/projectsDeveloper/${project.id}`)}
                      className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                    >
                      Ver proyecto <ChevronRight size={17} />
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}



