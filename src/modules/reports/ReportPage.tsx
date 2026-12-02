import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  FileText,
  FolderKanban,
  RefreshCw,
  Search,
  UsersRound,
  X,
} from "lucide-react";
import { useReport } from "./useReport";
import type { Report } from "./report";

type Relation = {
  id?: number;
  name?: string;
  nombre?: string;
  apellido?: string;
};

// Ajusta estos nombres si tu API utiliza otros campos o relaciones.
type ReportRow = Report & {
  id: number;
  actividad: string;
  horas: number | string | null;
  estado: string;
  comentarios?: string | null;
  fecha: string;
  user?: Relation | null;
  usuario?: Relation | null;
  project?: Relation | null;
  proyecto?: Relation | null;
  user_id?: number | null;
  usuario_id?: number | null;
  project_id?: number | null;
  proyecto_id?: number | null;
};

const PAGE_SIZE = 8;

const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const getUserName = (item: ReportRow) => {
  const user = item.user ?? item.usuario;
  const fullName = [user?.nombre, user?.apellido].filter(Boolean).join(" ");
  return user?.name || fullName || `Usuario #${item.user_id ?? item.usuario_id ?? "—"}`;
};

const getProjectName = (item: ReportRow) => {
  const project = item.project ?? item.proyecto;
  return project?.name || project?.nombre || `Proyecto #${item.project_id ?? item.proyecto_id ?? "—"}`;
};

const toHours = (hours: ReportRow["horas"]) => {
  const number = Number(hours ?? 0);
  return Number.isFinite(number) ? number : 0;
};

const formatHours = (hours: number) =>
  new Intl.NumberFormat("es-PE", { maximumFractionDigits: 1 }).format(hours);

// Evita desfases de zona horaria al mostrar fechas YYYY-MM-DD.
const formatDate = (date: string) => {
  const [year, month, day] = (date || "").slice(0, 10).split("-");
  return year && month && day ? `${day}/${month}/${year}` : "—";
};

const statusClass = (status: string) => {
  const value = normalize(status || "");
  if (/(complet|finaliz|aprob|terminad)/.test(value)) {
    return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  }
  if (/(bloque|rechaz|incidenc|atrasad)/.test(value)) {
    return "bg-rose-50 text-rose-700 ring-rose-200";
  }
  if (/(progreso|curso|ejecucion)/.test(value)) {
    return "bg-blue-50 text-blue-700 ring-blue-200";
  }
  if (/(pendiente|revision|espera)/.test(value)) {
    return "bg-amber-50 text-amber-700 ring-amber-200";
  }
  return "bg-slate-100 text-slate-700 ring-slate-200";
};

const StatCard = ({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof FileText;
}) => (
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

export const ReportPage = () => {
  const { reports, loading, error, fetchReport } = useReport();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("todos");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<ReportRow | null>(null);

  useEffect(() => {
    void fetchReport();
  }, [fetchReport]);

  // El hook utiliza Report[]. Las relaciones son opcionales según lo que
  // devuelva tu endpoint GET /api/reports.
  const rows = reports as ReportRow[];

  const statuses = useMemo(
    () => [...new Set(rows.map((item) => item.estado).filter(Boolean))].sort(),
    [reports],
  );

  const filtered = useMemo(() => {
    const term = normalize(search.trim());
    return rows.filter((item) => {
      const matchesText =
        !term ||
        normalize(
          [
            item.actividad,
            item.comentarios || "",
            getUserName(item),
            getProjectName(item),
          ].join(" "),
        ).includes(term);

      const matchesStatus =
        statusFilter === "todos" || item.estado === statusFilter;
      const matchesDate = !dateFilter || item.fecha?.slice(0, 10) === dateFilter;

      return matchesText && matchesStatus && matchesDate;
    });
  }, [reports, search, statusFilter, dateFilter]);

  const stats = useMemo(() => {
    const projects = new Set(
      filtered.map((item) => item.project_id ?? item.proyecto_id ?? getProjectName(item)),
    );
    const users = new Set(
      filtered.map((item) => item.user_id ?? item.usuario_id ?? getUserName(item)),
    );
    return {
      count: filtered.length,
      hours: filtered.reduce((sum, item) => sum + toHours(item.horas), 0),
      projects: projects.size,
      users: users.size,
    };
  }, [filtered]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, dateFilter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-7 sm:px-6 lg:pl-64 lg:pr-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Administración · Seguimiento
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Reportes de actividades
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Consulta el trabajo registrado por los colaboradores en cada proyecto.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void fetchReport()}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            {loading ? "Actualizando..." : "Actualizar"}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Reportes encontrados" value={String(stats.count)} icon={FileText} />
          <StatCard label="Horas registradas" value={`${formatHours(stats.hours)} h`} icon={Clock3} />
          <StatCard label="Proyectos reportados" value={String(stats.projects)} icon={FolderKanban} />
          <StatCard label="Colaboradores" value={String(stats.users)} icon={UsersRound} />
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
            <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Historial de reportes</h2>
                <p className="text-sm text-slate-500">Los indicadores se actualizan según los filtros.</p>
              </div>
              <span className="text-xs font-medium text-slate-400">{filtered.length} registros</span>
            </div>
            <div className="mt-5 grid gap-3 md:grid-cols-[minmax(0,1fr)_190px_180px]">
              <label className="relative block">
                <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar actividad, proyecto o colaborador..."
                  aria-label="Buscar reportes"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </label>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filtrar por estado"
                className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              >
                <option value="todos">Todos los estados</option>
                {statuses.map((status) => (
                  <option value={status} key={status}>{status}</option>
                ))}
              </select>
              <label className="relative">
                <CalendarDays size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(event) => setDateFilter(event.target.value)}
                  aria-label="Filtrar por fecha"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </label>
            </div>
          </div>

          {error && (
            <div role="alert" className="mx-5 mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              No se pudieron cargar los reportes: {error}
              <button type="button" onClick={() => void fetchReport()} className="ml-2 font-bold underline">Reintentar</button>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] table-auto text-left">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-4">Fecha</th>
                  <th className="px-6 py-4">Proyecto</th>
                  <th className="px-6 py-4">Colaborador</th>
                  <th className="px-6 py-4">Actividad realizada</th>
                  <th className="px-6 py-4">Horas</th>
                  <th className="px-6 py-4">Estado</th>
                  <th className="px-6 py-4 text-right">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {pageRows.map((item) => (
                  <tr key={item.id} className="transition-colors hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-700">{formatDate(item.fecha)}</td>
                    <td className="px-6 py-4 font-medium text-slate-900">{getProjectName(item)}</td>
                    <td className="px-6 py-4">{getUserName(item)}</td>
                    <td className="max-w-[320px] px-6 py-4">
                      <p className="truncate font-medium text-slate-800" title={item.actividad}>{item.actividad}</p>
                      <p className="mt-1 truncate text-xs text-slate-400" title={item.comentarios || ""}>
                        {item.comentarios || "Sin observaciones"}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 font-semibold text-slate-900">{formatHours(toHours(item.horas))} h</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${statusClass(item.estado)}`}>
                        {item.estado || "Sin estado"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelected(item)}
                        aria-label={`Ver detalle del reporte ${item.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-semibold text-emerald-700 hover:bg-emerald-50"
                      >
                        <Eye size={16} /> Ver
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {loading && rows.length === 0 && (
              <div className="p-14 text-center text-sm text-slate-500">Cargando reportes...</div>
            )}
            {!loading && filtered.length === 0 && (
              <div className="p-14 text-center">
                <FileText size={30} className="mx-auto mb-3 text-slate-300" />
                <p className="font-semibold text-slate-700">
                  {rows.length === 0 ? "Aún no hay reportes registrados" : "No se encontraron reportes"}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {rows.length === 0 ? "Los reportes aparecerán cuando el equipo registre actividades." : "Prueba otra fecha, estado o palabra de búsqueda."}
                </p>
              </div>
            )}
          </div>

          {filtered.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 text-sm text-slate-500 sm:flex-row sm:px-6">
              <p>
                Mostrando {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} de {filtered.length}
              </p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setPage((prev) => Math.max(1, prev - 1))} disabled={currentPage === 1} className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50 disabled:opacity-40" aria-label="Página anterior">
                  <ChevronLeft size={17} />
                </button>
                <span className="px-2 font-semibold text-slate-700">{currentPage} / {pageCount}</span>
                <button type="button" onClick={() => setPage((prev) => Math.min(pageCount, prev + 1))} disabled={currentPage === pageCount} className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50 disabled:opacity-40" aria-label="Página siguiente">
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" onClick={() => setSelected(null)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-detail-title"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Reporte #{selected.id}</p>
                <h2 id="report-detail-title" className="mt-1 text-xl font-bold text-slate-900">Detalle de actividad</h2>
              </div>
              <button type="button" onClick={() => setSelected(null)} aria-label="Cerrar detalle" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={20} /></button>
            </div>
            <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
              <div><p className="text-slate-500">Proyecto</p><p className="mt-1 font-semibold text-slate-900">{getProjectName(selected)}</p></div>
              <div><p className="text-slate-500">Colaborador</p><p className="mt-1 font-semibold text-slate-900">{getUserName(selected)}</p></div>
              <div><p className="text-slate-500">Fecha</p><p className="mt-1 font-semibold text-slate-900">{formatDate(selected.fecha)}</p></div>
              <div><p className="text-slate-500">Tiempo registrado</p><p className="mt-1 font-semibold text-slate-900">{formatHours(toHours(selected.horas))} horas</p></div>
              <div className="sm:col-span-2"><p className="text-slate-500">Estado</p><span className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusClass(selected.estado)}`}>{selected.estado || "Sin estado"}</span></div>
              <div className="sm:col-span-2"><p className="text-slate-500">Actividad realizada</p><p className="mt-1 whitespace-pre-wrap font-medium text-slate-900">{selected.actividad}</p></div>
              <div className="sm:col-span-2"><p className="text-slate-500">Comentarios / observaciones</p><p className="mt-1 whitespace-pre-wrap text-slate-800">{selected.comentarios || "Sin observaciones"}</p></div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
};
