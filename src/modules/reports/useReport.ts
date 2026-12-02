import { useCallback, useState } from "react";
import {
  createReport as createReportService,
  fetchReport as fetchReportService,
  fetchReportsById as fetchReportsByIdService,
} from "../../api/reports.api";
import type { Report } from "./report";

const messageFromError = (error: unknown) =>
  error instanceof Error ? error.message : "Ocurrió un error inesperado";

export const useReport = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // useCallback mantiene estable la función usada por useEffect en ReportPage.
  const fetchReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Se espera que el servicio ya devuelva un arreglo (response.data).
      const data = await fetchReportService();
      if (!Array.isArray(data)) {
        throw new Error("El servicio de reportes debe devolver un arreglo");
      }
      setReports(data);
      return data;
    } catch (caught: unknown) {
      setError(messageFromError(caught));
      return undefined;
    } finally {
      setLoading(false);
    }
  }, []);

  const createReport = async (payload: Parameters<typeof createReportService>[0]) => {
    setLoading(true);
    setError(null);
    try {
      return await createReportService(payload);
    } catch (caught: unknown) {
      setError(messageFromError(caught));
      return undefined;
    } finally {
      setLoading(false);
    }
  };

  const fetchReportsById = async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = (await fetchReportsByIdService(id)) as Report;
      setReport(data);
      return data;
    } catch (caught: unknown) {
      setError(messageFromError(caught));
      return undefined;
    } finally {
      setLoading(false);
    }
  };

  return { reports, report, loading, error, createReport, fetchReport, fetchReportsById };
};
