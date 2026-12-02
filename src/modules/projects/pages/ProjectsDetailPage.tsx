
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronRight,
  ClipboardList,
  Clock3,
  FolderKanban,
  Search,
  UserPlus,
  UsersRound,
  X,
} from "lucide-react";
import { useProjects } from "../hooks/useProjects";
import { useDevelopers } from "../../developers/hooks/useDevelopers";

type AssignedUser = {
  id: number;
  name: string;
  cargo?: string | null;
};

type ProjectRow = {
  id: number;
  nombre: string;
  descripcion?: string | null;
  estado?: string | null;
  fecha_inicio?: string | null;
  fecha_fin?: string | null;
  users?: AssignedUser[] | null;
};

type ProjectReport = {
  id: number;
  actividad: string;
  horas: number | string | null;
  estado?: string | null;
  fecha?: string | null;
  user?: { name?: string | null } | null;
};

function formatDate(date?: string | null) {
  if (!date) return "Sin definir";
  const [year, month, day] = date.slice(0, 10).split("-");
  return year && month && day ? `${day}/${month}/${year}` : date;
}

function hoursValue(value: number | string | null) {
  const number = Number(value ?? 0);
  return Number.isFinite(number) ? number : 0;
}

function statusInfo(value?: string | null) {
  const normalized = (value || "").toLowerCase().replaceAll(" ", "_");
  if (["completado", "finalizado", "terminado"].includes(normalized)) {
    return { label: "Finalizado", styles: "bg-emerald-50 text-emerald-700 ring-emerald-200" };
  }
  if (["en_progreso", "en_curso"].includes(normalized)) {
    return { label: "En progreso", styles: "bg-sky-50 text-sky-700 ring-sky-200" };
  }
  if (normalized === "pendiente") {
    return { label: "Pendiente", styles: "bg-amber-50 text-amber-700 ring-amber-200" };
  }
  if (normalized === "bloqueado") {
    return { label: "Bloqueado", styles: "bg-rose-50 text-rose-700 ring-rose-200" };
  }
  return { label: value || "Sin estado", styles: "bg-slate-100 text-slate-700 ring-slate-200" };
}

function initials(name: string) {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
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

export const ProjectDetailPage = () => {
  const { id } = useParams();
  const projectId = Number(id);
  const navigate = useNavigate();

  const {
    projects,
    fetchProjectsWithUsers,
    assignUsers,
    fetchProjectById,
    fetchProjectReports,
    report,
  } = useProjects();
  const { developers, fetchDevelopers } = useDevelopers();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [reportSearch, setReportSearch] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [assignError, setAssignError] = useState("");

  const validId = Number.isInteger(projectId) && projectId > 0;

  useEffect(() => {
    if (!validId) {
      setLoading(false);
      return;
    }

    let mounted = true;
    setLoading(true);
    setLoadError("");

    Promise.allSettled([
      fetchProjectsWithUsers(),
      fetchDevelopers(),
      fetchProjectById(projectId),
      fetchProjectReports(projectId),
    ]).then((results) => {
      if (!mounted) return;
      if (results.some((result) => result.status === "rejected")) {
        setLoadError("No se pudo cargar toda la información del proyecto.");
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
    };
    // Estas funciones vienen de hooks existentes y podrían cambiar de identidad en cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, validId]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !assigning) setModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, assigning]);

  const project = ((projects ?? []) as ProjectRow[]).find((item) => Number(item.id) === projectId);
  const assignedUsers = project?.users ?? [];
  const projectReports = (report ?? []) as ProjectReport[];

  const totalHours = projectReports.reduce((sum, item) => sum + hoursValue(item.horas), 0);
  const formattedHours = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 1 }).format(totalHours);

  const visibleReports = useMemo(() => {
    const term = reportSearch.trim().toLocaleLowerCase("es-PE");
    return projectReports
      .filter((item) =>
        !term ||
        [item.actividad, item.estado ?? "", item.user?.name ?? "", item.fecha ?? ""]
          .join(" ")
          .toLocaleLowerCase("es-PE")
          .includes(term),
      )
      .sort((a, b) => (b.fecha ?? "").localeCompare(a.fecha ?? ""));
  }, [report, reportSearch]);

  const candidateUsers = useMemo(() => {
    // También muestra usuarios ya asignados aunque no vengan en la lista de developers.
    const unique = new Map<number, AssignedUser>();
    for (const developer of developers ?? []) {
      const user = developer as AssignedUser;
      unique.set(Number(user.id), user);
    }
    for (const user of assignedUsers) {
      if (!unique.has(Number(user.id))) unique.set(Number(user.id), user);
    }
    return [...unique.values()].sort((a, b) => a.name.localeCompare(b.name, "es"));
  }, [developers, project?.users]);

  const filteredCandidates = candidateUsers.filter((user) =>
    `${user.name} ${user.cargo ?? ""}`
      .toLocaleLowerCase("es-PE")
      .includes(userSearch.trim().toLocaleLowerCase("es-PE")),
  );

  const openAssignModal = () => {
    setSelectedUsers(assignedUsers.map((user) => Number(user.id)));
    setUserSearch("");
    setAssignError("");
    setModalOpen(true);
  };

  const toggleUser = (userId: number) => {
    setSelectedUsers((previous) =>
      previous.includes(userId)
        ? previous.filter((id) => id !== userId)
        : [...previous, userId],
    );
  };

  const handleAssign = async () => {
    if (assigning || !validId) return;
    if (selectedUsers.length === 0 && assignedUsers.length > 0) {
      const confirmed = window.confirm(
        "No hay desarrolladores seleccionados. ¿Deseas quitar todas las asignaciones del proyecto?",
      );
      if (!confirmed) return;
    }
    setAssigning(true);
    setAssignError("");

    try {
      await assignUsers(projectId, selectedUsers);
      await fetchProjectsWithUsers();
      setModalOpen(false);
    } catch (caught) {
      console.error("Error al asignar desarrolladores:", caught);
      setAssignError("No se pudieron guardar las asignaciones. Inténtalo nuevamente.");
    } finally {
      setAssigning(false);
    }
  };

  if (!validId) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-10 lg:pl-64">
        <p className="font-semibold text-rose-700">El identificador del proyecto no es válido.</p>
        <button onClick={() => navigate("/projects")} className="mt-4 text-sm font-semibold text-emerald-700 underline">Volver a proyectos</button>
      </main>
    );
  }

  if (loading) {
    return <main className="min-h-screen bg-slate-50 p-8 text-sm text-slate-500 lg:pl-64">Cargando información del proyecto...</main>;
  }

  if (!project) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-10 lg:pl-64">
        <p className="font-semibold text-slate-900">No se encontró el proyecto.</p>
        {loadError && <p className="mt-2 text-sm text-rose-700">{loadError}</p>}
        <button onClick={() => navigate("/projects")} className="mt-4 text-sm font-semibold text-emerald-700 underline">Volver a proyectos</button>
      </main>
    );
  }

  const projectStatus = statusInfo(project.estado);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-7 sm:px-6 lg:pl-64 lg:pr-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <button
          type="button"
          onClick={() => navigate("/projects")}
          className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
        >
          <ArrowLeft size={17} /> Volver a proyectos
        </button>

        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Administración · Detalle del proyecto
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{project.nombre}</h1>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${projectStatus.styles}`}>
                {projectStatus.label}
              </span>
            </div>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-500">
              {project.descripcion || "Este proyecto todavía no tiene una descripción registrada."}
            </p>
            {(project.fecha_inicio || project.fecha_fin) && (
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5"><CalendarDays size={14} /> Inicio: {formatDate(project.fecha_inicio)}</span>
                <span className="inline-flex items-center gap-1.5"><CalendarDays size={14} /> Fin: {formatDate(project.fecha_fin)}</span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={openAssignModal}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-sm shadow-emerald-100 transition hover:bg-emerald-700"
          >
            <UserPlus size={18} /> Administrar equipo
          </button>
        </header>

        {loadError && (
          <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">{loadError}</p>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard label="Desarrolladores asignados" value={assignedUsers.length} icon={UsersRound} />
          <StatCard label="Reportes registrados" value={projectReports.length} icon={ClipboardList} />
          <StatCard label="Horas reportadas" value={`${formattedHours} h`} icon={Clock3} />
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Equipo asignado</h2>
              <p className="mt-1 text-sm text-slate-500">Colaboradores vinculados a este proyecto.</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              {assignedUsers.length} integrantes
            </span>
          </div>

          {assignedUsers.length > 0 ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {assignedUsers.map((user) => (
                <div key={user.id} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-sm font-bold text-emerald-700">
                    {initials(user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.cargo || "Colaborador"}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
              <UsersRound size={28} className="mx-auto text-slate-300" />
              <p className="mt-2 text-sm font-semibold text-slate-700">Sin desarrolladores asignados</p>
              <p className="mt-1 text-xs text-slate-500">Utiliza «Administrar equipo» para agregar colaboradores.</p>
            </div>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-5 py-5 md:flex-row md:items-center sm:px-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Reportes del proyecto</h2>
              <p className="mt-1 text-sm text-slate-500">Historial de actividades registradas por el equipo.</p>
            </div>
            <label className="relative block w-full md:max-w-xs">
              <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={reportSearch}
                onChange={(event) => setReportSearch(event.target.value)}
                placeholder="Buscar en los reportes..."
                aria-label="Buscar reportes del proyecto"
                className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </label>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-4">Fecha</th>
                  <th className="px-6 py-4">Actividad</th>
                  <th className="px-6 py-4">Colaborador</th>
                  <th className="px-6 py-4">Horas</th>
                  <th className="px-6 py-4">Estado</th>
                  <th className="px-6 py-4 text-right">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {visibleReports.map((item) => {
                  const state = statusInfo(item.estado);
                  return (
                    <tr key={item.id} className="transition hover:bg-slate-50/80">
                      <td className="whitespace-nowrap px-6 py-4">{formatDate(item.fecha)}</td>
                      <td className="max-w-[330px] px-6 py-4">
                        <span className="block truncate font-semibold text-slate-900" title={item.actividad}>{item.actividad}</span>
                      </td>
                      <td className="px-6 py-4">{item.user?.name || "Sin especificar"}</td>
                      <td className="whitespace-nowrap px-6 py-4 font-semibold">{hoursValue(item.horas)} h</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${state.styles}`}>
                          {state.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => navigate(`/projects/${projectId}/report/${item.id}`)}
                          className="inline-flex items-center gap-1 rounded-lg px-3 py-2 font-semibold text-emerald-700 transition hover:bg-emerald-50"
                        >
                          Ver <ChevronRight size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {visibleReports.length === 0 && (
              <div className="px-6 py-14 text-center">
                <FolderKanban size={30} className="mx-auto text-slate-300" />
                <p className="mt-3 font-semibold text-slate-700">
                  {projectReports.length === 0 ? "Aún no hay reportes registrados" : "No se encontraron reportes"}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {projectReports.length === 0
                    ? "Los reportes del equipo aparecerán aquí."
                    : "Prueba con otra palabra de búsqueda."}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !assigning) setModalOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="assign-title"
            className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Equipo del proyecto</p>
                <h2 id="assign-title" className="mt-1 text-xl font-bold text-slate-900">Asignar desarrolladores</h2>
                <p className="mt-1 text-sm text-slate-500">Selecciona los colaboradores que participarán en el proyecto.</p>
              </div>
              <button
                type="button"
                onClick={() => !assigning && setModalOpen(false)}
                disabled={assigning}
                aria-label="Cerrar asignaciones"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
              >
                <X size={20} />
              </button>
            </div>

            <div className="px-6 py-5">
              <label className="relative block">
                <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={userSearch}
                  onChange={(event) => setUserSearch(event.target.value)}
                  placeholder="Buscar desarrollador..."
                  aria-label="Buscar desarrollador para asignar"
                  className="h-11 w-full rounded-xl border border-slate-200 pl-10 pr-3 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </label>

              <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                <span>{candidateUsers.length} colaboradores disponibles</span>
                <span className="font-semibold text-emerald-700">{selectedUsers.length} seleccionados</span>
              </div>

              <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
                {filteredCandidates.map((user) => {
                  const checked = selectedUsers.includes(Number(user.id));
                  return (
                    <label
                      key={user.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                        checked ? "border-emerald-200 bg-emerald-50/70" : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleUser(Number(user.id))}
                        disabled={assigning}
                        className="h-4 w-4 accent-emerald-600"
                      />
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-bold text-emerald-700 ring-1 ring-slate-200">
                        {initials(user.name)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-slate-800">{user.name}</span>
                        <span className="block truncate text-xs text-slate-500">{user.cargo || "Desarrollador"}</span>
                      </span>
                      {checked && <Check size={17} className="text-emerald-600" />}
                    </label>
                  );
                })}
                {filteredCandidates.length === 0 && (
                  <p className="py-10 text-center text-sm text-slate-500">No se encontraron colaboradores.</p>
                )}
              </div>

              {assignError && (
                <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{assignError}</p>
              )}

              <div className="mt-6 flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={assigning}
                  className="h-11 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => void handleAssign()}
                  disabled={assigning}
                  className="h-11 rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  {assigning ? "Guardando..." : "Guardar asignaciones"}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
};



