import api from "./axios";

export const createReport = async (report: any) => {
    const { data } = await api.post("/reports", report);
    return data;
}

export const fetchReport = async ()=>{
    const {data} = await api.get("/reports");
    return data;
}

export const fetchReportsById = async(id: number)=>{
    const{data} = await api.get(`/reports/${id}`);
    return data;
}
