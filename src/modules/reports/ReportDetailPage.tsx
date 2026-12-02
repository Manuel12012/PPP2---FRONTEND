import { useNavigate, useParams } from "react-router-dom"
import { useReport } from "./useReport";
import { useEffect } from "react";


export const ReportDetailPage = () => {

    const { id } = useParams();
    const reportId = Number(id);
    const navigate = useNavigate();

    // llamada al hook
    const { fetchReportsById, report } = useReport();

    // useEffects
    useEffect(() => {
        fetchReportsById(reportId);
    }, [reportId])

    if (!report) return <p className="p-6">Cargando reporte...</p>;

    return (
        <>
            <div className="pl-60 pr-6 py-6 space-y-6">

                <button
                    onClick={() => navigate(-1)}
                    className="border px-4 py-2 cursor-pointer hover:bg-gray-400">
                    Atras
                </button>
                <h2>
                    Actividad: {report.actividad}
                </h2>

                <p>
                    Horas: {report.horas}
                </p>

                <p>
                    Estado: {report.estado}
                </p>

                <p>
                    Comentarios: {report.comentarios}
                </p>

                <p>
                    Fecha:  {report.fecha.toString()}
                </p>

                <p>
                    Usuario: {report.user?.name}
                </p>
            </div>
        </>
    )
}

