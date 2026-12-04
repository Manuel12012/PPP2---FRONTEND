import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  FileText,
  Lightbulb,
  ListChecks,
  RefreshCw,
  Search,
  Sparkles,
  WandSparkles,
  XCircle,
  Eye,
  BrainCircuit,
} from "lucide-react";

import { fetchReport } from "../api/reports.api";
import {
  generateRecommendation,
  getRecommendations,
} from "../api/recommendations.api";

import type { Report } from "../modules/reports/report";
import type { Recommendation } from "../types/recommendations.types";

// =====================================================
// TIPOS
// =====================================================

// type Priority = "low" | "medium" | "high";

type ReportRow = Report & {
  id: number;
  project: {
    nombre: string;
  };
  user: {
    name: string;
  };
};

// =====================================================
// FUNCIONES AUXILIARES
// =====================================================

const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const getPriorityLabel = (priority: string) => {
  const priorities: Record<string, string> = {
    low: "Baja",
    medium: "Media",
    high: "Alta",
  };

  return priorities[priority] || priority;
};

const getPriorityStyle = (priority: string) => {
  switch (priority) {
    case "high":
      return "bg-rose-50 text-rose-700 ring-rose-200";

    case "medium":
      return "bg-amber-50 text-amber-700 ring-amber-200";

    default:
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  }
};

const getStatusLabel = (status: string) => {
  const statuses: Record<string, string> = {
    pending: "Pendiente",
    in_progress: "En progreso",
    implemented: "Implementada",
    discarded: "Descartada",
  };

  return statuses[status] || status;
};

const getStatusStyle = (status: string) => {
  switch (status) {
    case "implemented":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";

    case "in_progress":
      return "bg-blue-50 text-blue-700 ring-blue-200";

    case "discarded":
      return "bg-rose-50 text-rose-700 ring-rose-200";

    case "pending":
      return "bg-amber-50 text-amber-700 ring-amber-200";

    default:
      return "bg-slate-100 text-slate-700 ring-slate-200";
  }
};

// =====================================================
// COMPONENTE DE INDICADORES
// =====================================================

const StatCard = ({
  label,
  value,
  description,
  icon: Icon,
  iconStyle,
}: {
  label: string;
  value: string;
  description: string;
  icon: typeof FileText;
  iconStyle: string;
}) => (
  <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-slate-500">{label}</p>

        <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          {value}
        </p>

        <p className="mt-1 text-xs text-slate-400">{description}</p>
      </div>

      <span className={`rounded-xl p-3 ${iconStyle}`}>
        <Icon size={21} strokeWidth={1.8} aria-hidden="true" />
      </span>
    </div>
  </article>
);

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export default function RecommendationsPage() {
  // Datos
  const [reports, setReports] = useState<Report[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);

  // Selecciones
  const [selectedReport, setSelectedReport] = useState<number | "">("");
  const [selectedRecommendation, setSelectedRecommendation] =
    useState<Recommendation | null>(null);

  // Estados
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Filtros
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("todos");

  // =====================================================
  // CARGAR INFORMACIÓN
  // =====================================================

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [reportsData, recommendationsData] = await Promise.all([
        fetchReport(),
        getRecommendations(),
      ]);

      setReports(reportsData);
      setRecommendations(recommendationsData);
    } catch (err) {
      console.error(err);
      setError("No se pudieron cargar los datos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  // =====================================================
  // ACTUALIZAR HISTORIAL
  // =====================================================

  const loadRecommendations = async () => {
    try {
      setRefreshing(true);

      const data = await getRecommendations();

      setRecommendations(data);
    } catch (err) {
      console.error(err);
      setError("No se pudo actualizar el historial.");
    } finally {
      setRefreshing(false);
    }
  };

  // =====================================================
  // GENERAR RECOMENDACIÓN
  // =====================================================

  const handleGenerate = async () => {
    if (!selectedReport) return;

    try {
      setGenerating(true);
      setError("");

      const response = await generateRecommendation({
        report_id: selectedReport,
      });

      // Mostrar inmediatamente la recomendación generada
      setSelectedRecommendation(response.data);

      // Actualizar historial
      const updatedRecommendations = await getRecommendations();

      setRecommendations(updatedRecommendations);
    } catch (err: any) {
      console.error(err);

      setError(
        err.response?.data?.message || "No se pudo generar la recomendación.",
      );
    } finally {
      setGenerating(false);
    }
  };

  // =====================================================
  // REPORTE SELECCIONADO
  // =====================================================

  const currentReport = useMemo(() => {
    return reports.find((report) => report.id === selectedReport) as
      | ReportRow
      | undefined;
  }, [reports, selectedReport]);

  // =====================================================
  // INDICADORES
  // =====================================================

  const stats = useMemo(() => {
    return {
      total: recommendations.length,

      high: recommendations.filter((item) => item.priority === "high").length,

      pending: recommendations.filter((item) => item.status === "pending")
        .length,

      implemented: recommendations.filter(
        (item) => item.status === "implemented",
      ).length,
    };
  }, [recommendations]);

  // =====================================================
  // FILTRAR HISTORIAL
  // =====================================================

  const filteredRecommendations = useMemo(() => {
    const term = normalize(search.trim());

    return recommendations.filter((item) => {
      const matchesSearch =
        !term ||
        normalize(
          [item.id, item.report_id, item.problem, item.recommendation].join(
            " ",
          ),
        ).includes(term);

      const matchesPriority =
        priorityFilter === "todos" || item.priority === priorityFilter;

      return matchesSearch && matchesPriority;
    });
  }, [recommendations, search, priorityFilter]);

  // =====================================================
  // CARGANDO
  // =====================================================

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-7 sm:px-6 lg:pl-64 lg:pr-8">
        <div className="mx-auto flex min-h-64 max-w-7xl items-center justify-center">
          <RefreshCw size={25} className="animate-spin text-emerald-600" />

          <span className="ml-3 text-sm font-medium text-slate-500">
            Cargando recomendaciones...
          </span>
        </div>
      </main>
    );
  }

  // =====================================================
  // INTERFAZ
  // =====================================================

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-7 sm:px-6 lg:pl-64 lg:pr-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* ============================================= */}
        {/* ENCABEZADO */}
        {/* ============================================= */}

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Inteligencia artificial · Análisis
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Recomendaciones IA
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Analiza los reportes y genera recomendaciones inteligentes para
              mejorar la gestión de tus proyectos.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Actualizar
          </button>
        </div>

        {/* ============================================= */}
        {/* INDICADORES */}
        {/* ============================================= */}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total de recomendaciones"
            value={String(stats.total)}
            description="Recomendaciones generadas"
            icon={Sparkles}
            iconStyle="bg-emerald-50 text-emerald-700"
          />

          <StatCard
            label="Prioridad alta"
            value={String(stats.high)}
            description="Requieren mayor atención"
            icon={AlertTriangle}
            iconStyle="bg-rose-50 text-rose-700"
          />

          <StatCard
            label="Pendientes"
            value={String(stats.pending)}
            description="Esperando evaluación"
            icon={Clock3}
            iconStyle="bg-amber-50 text-amber-700"
          />

          <StatCard
            label="Implementadas"
            value={String(stats.implemented)}
            description="Acciones completadas"
            icon={CheckCircle2}
            iconStyle="bg-emerald-50 text-emerald-700"
          />
        </div>

        {/* ============================================= */}
        {/* GENERAR RECOMENDACIÓN */}
        {/* ============================================= */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                <BrainCircuit size={23} strokeWidth={1.8} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Generar recomendación
                </h2>

                <p className="text-sm text-slate-500">
                  Selecciona un reporte para analizarlo mediante inteligencia
                  artificial.
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <div className="max-w-3xl">
              <label
                htmlFor="report-select"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Seleccionar reporte
              </label>

              <select
                id="report-select"
                value={selectedReport}
                onChange={(e) =>
                  setSelectedReport(
                    e.target.value ? Number(e.target.value) : "",
                  )
                }
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              >
                <option value="">Selecciona un reporte...</option>

                {reports.map((report) => {
                  const item = report as ReportRow;

                  return (
                    <option key={item.id} value={item.id}>
                      #{item.id} - {item.project?.nombre || "Proyecto"} /{" "}
                      {item.actividad} - {item.user?.name || "Usuario"}
                    </option>
                  );
                })}
              </select>

              <p className="mt-2 text-xs text-slate-400">
                El análisis se realizará utilizando la información del reporte
                seleccionado.
              </p>
            </div>

            {/* INFORMACIÓN DEL REPORTE */}

            {currentReport && (
              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-5">
                <div className="mb-4 flex items-center gap-2">
                  <FileText size={17} className="text-emerald-700" />

                  <h3 className="text-sm font-bold text-slate-800">
                    Información del reporte seleccionado
                  </h3>

                  <span className="ml-auto rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-500 ring-1 ring-slate-200">
                    #{currentReport.id}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <p className="text-xs font-medium text-slate-400">
                      Proyecto
                    </p>

                    <p className="mt-1 font-semibold text-slate-800">
                      {currentReport.project?.nombre || "No disponible"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-400">
                      Desarrollador
                    </p>

                    <p className="mt-1 font-semibold text-slate-800">
                      {currentReport.user?.name || "No disponible"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-400">
                      Horas registradas
                    </p>

                    <p className="mt-1 font-semibold text-slate-800">
                      {currentReport.horas ?? 0} horas
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-400">
                      Actividad
                    </p>

                    <p className="mt-1 font-semibold text-slate-800">
                      {currentReport.actividad}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-400">Estado</p>

                    <p className="mt-1 font-semibold text-slate-800">
                      {currentReport.estado}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-400">Fecha</p>

                    <p className="mt-1 font-semibold text-slate-800">
                      {currentReport.fecha
                        ? new Date(currentReport.fecha).toLocaleDateString(
                            "es-PE",
                            {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            },
                          )
                        : "No disponible"}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ERROR */}

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
              >
                <AlertTriangle size={18} className="mt-0.5 shrink-0" />

                <p>{error}</p>
              </div>
            )}

            {/* BOTÓN GENERAR */}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void handleGenerate()}
                disabled={!selectedReport || generating}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {generating ? (
                  <>
                    <RefreshCw size={17} className="animate-spin" />
                    Generando análisis...
                  </>
                ) : (
                  <>
                    <WandSparkles size={17} />
                    Generar recomendación
                  </>
                )}
              </button>

              {generating && (
                <span className="text-xs text-slate-400">
                  La inteligencia artificial está analizando el reporte.
                </span>
              )}
            </div>
          </div>
        </section>

        {/* ============================================= */}
        {/* RESULTADO DEL ANÁLISIS */}
        {/* ============================================= */}

        {selectedRecommendation && (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* ENCABEZADO DEL RESULTADO */}

            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                  <Sparkles size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Resultado del análisis
                  </h2>

                  <p className="text-sm text-slate-500">
                    Recomendación #{selectedRecommendation.id}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${getPriorityStyle(
                    selectedRecommendation.priority,
                  )}`}
                >
                  Prioridad {getPriorityLabel(selectedRecommendation.priority)}
                </span>

                <span
                  className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(
                    selectedRecommendation.status,
                  )}`}
                >
                  {getStatusLabel(selectedRecommendation.status)}
                </span>

                <button
                  type="button"
                  onClick={() => setSelectedRecommendation(null)}
                  aria-label="Cerrar resultado"
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <XCircle size={19} />
                </button>
              </div>
            </div>

            <div className="space-y-6 p-5 sm:p-6">
              {/* PROBLEMA DETECTADO */}

              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
                  <span className="rounded-lg bg-rose-50 p-2 text-rose-600">
                    <AlertTriangle size={18} />
                  </span>
                  Problema detectado
                </h3>

                <div className="rounded-xl border border-rose-100 bg-rose-50/50 p-4">
                  <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                    {selectedRecommendation.problem}
                  </p>
                </div>
              </div>

              {/* POSIBLES CAUSAS */}

              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
                  <span className="rounded-lg bg-amber-50 p-2 text-amber-600">
                    <AlertTriangle size={18} />
                  </span>
                  Posibles causas
                </h3>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  {selectedRecommendation.possible_causes.length > 0 ? (
                    <ul className="space-y-3">
                      {selectedRecommendation.possible_causes.map(
                        (cause, index) => (
                          <li
                            key={index}
                            className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                          >
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />

                            {cause}
                          </li>
                        ),
                      )}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-400">
                      No se identificaron causas específicas.
                    </p>
                  )}
                </div>
              </div>

              {/* RECOMENDACIÓN DE IA */}

              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
                  <span className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
                    <Lightbulb size={18} />
                  </span>
                  Recomendación de IA
                </h3>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5">
                  <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                    {selectedRecommendation.recommendation}
                  </p>
                </div>
              </div>

              {/* ACCIONES PROPUESTAS */}

              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
                  <span className="rounded-lg bg-blue-50 p-2 text-blue-700">
                    <ListChecks size={18} />
                  </span>
                  Acciones propuestas
                </h3>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  {selectedRecommendation.actions.length > 0 ? (
                    <ol className="space-y-3">
                      {selectedRecommendation.actions.map((action, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-700">
                            {index + 1}
                          </span>

                          {action}
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="text-sm text-slate-400">
                      No se han definido acciones propuestas.
                    </p>
                  )}
                </div>
              </div>

              {/* VALIDACIÓN */}

              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
                  <span className="rounded-lg bg-violet-50 p-2 text-violet-700">
                    <CheckCircle2 size={18} />
                  </span>
                  Validación
                </h3>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
                    {selectedRecommendation.validation}
                  </p>
                </div>
              </div>

              {/* INFORMACIÓN FINAL */}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Clock3 size={16} />
                  Estado de la recomendación:
                  <span className="font-semibold text-slate-700">
                    {getStatusLabel(selectedRecommendation.status)}
                  </span>
                </div>

                <span className="text-xs font-medium text-slate-400">
                  ID de recomendación: #{selectedRecommendation.id}
                </span>
              </div>
            </div>
          </section>
        )}

        {/* ============================================= */}
        {/* HISTORIAL DE RECOMENDACIONES */}
        {/* ============================================= */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* ENCABEZADO */}

          <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Historial de recomendaciones
                </h2>

                <p className="text-sm text-slate-500">
                  Consulta las recomendaciones generadas anteriormente.
                </p>
              </div>

              <button
                type="button"
                onClick={() => void loadRecommendations()}
                disabled={refreshing}
                title="Actualizar historial"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? "animate-spin" : ""}
                />
                Actualizar
              </button>
            </div>

            {/* BÚSQUEDA Y FILTROS */}

            <div className="mt-5 grid gap-3 md:grid-cols-[minmax(0,1fr)_200px]">
              <label className="relative block">
                <Search
                  size={17}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar por problema, recomendación o ID..."
                  aria-label="Buscar recomendaciones"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </label>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                aria-label="Filtrar por prioridad"
                className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              >
                <option value="todos">Todas las prioridades</option>

                <option value="high">Prioridad alta</option>

                <option value="medium">Prioridad media</option>

                <option value="low">Prioridad baja</option>
              </select>
            </div>
          </div>

          {/* TABLA */}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] table-auto text-left">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-4">ID</th>

                  <th className="px-6 py-4">Reporte</th>

                  <th className="px-6 py-4">Problema detectado</th>

                  <th className="px-6 py-4">Prioridad</th>

                  <th className="px-6 py-4">Estado</th>

                  <th className="px-6 py-4 text-right">Detalle</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {filteredRecommendations.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="whitespace-nowrap px-6 py-4 font-semibold text-slate-900">
                      #{item.id}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-700">
                      #{item.report_id}
                    </td>

                    <td className="max-w-[320px] px-6 py-4">
                      <p
                        className="truncate font-medium text-slate-800"
                        title={item.problem}
                      >
                        {item.problem}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${getPriorityStyle(
                          item.priority,
                        )}`}
                      >
                        {getPriorityLabel(item.priority)}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(
                          item.status,
                        )}`}
                      >
                        {getStatusLabel(item.status)}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRecommendation(item);

                          window.scrollTo({
                            top: 0,
                            behavior: "smooth",
                          });
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-semibold text-emerald-700 transition hover:bg-emerald-50"
                      >
                        <Eye size={16} />
                        Ver detalle
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* ESTADOS VACÍOS */}

            {filteredRecommendations.length === 0 && (
              <div className="p-14 text-center">
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <FileText size={27} />
                </div>

                <p className="font-semibold text-slate-700">
                  {recommendations.length === 0
                    ? "Aún no hay recomendaciones generadas"
                    : "No se encontraron recomendaciones"}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {recommendations.length === 0
                    ? "Las recomendaciones aparecerán aquí cuando generes tu primer análisis."
                    : "Prueba con otra palabra o cambia el filtro de prioridad."}
                </p>
              </div>
            )}
          </div>

          {/* PIE DE TABLA */}

          {filteredRecommendations.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-100 px-5 py-4 text-sm text-slate-500 sm:flex-row sm:px-6">
              <p>
                Mostrando {filteredRecommendations.length} de{" "}
                {recommendations.length} recomendaciones
              </p>

              <span className="font-medium text-slate-400">
                Historial de análisis IA
              </span>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
