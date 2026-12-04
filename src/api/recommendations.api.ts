import api from "./axios";

import type {
  Recommendation,
  GenerateRecommendationRequest,
  GenerateRecommendationResponse,
} from "../types/recommendations.types";

// Generar recomendación mediante IA
export const generateRecommendation = async (
  data: GenerateRecommendationRequest,
): Promise<GenerateRecommendationResponse> => {
  const response = await api.post("/recommendations/generate", data);

  return response.data;
};

// Consultar todas las recomendaciones
export const getRecommendations = async (): Promise<Recommendation[]> => {
  const response = await api.get("/recommendations");

  return response.data?.data ?? response.data ?? [];
};

export const getRecommendationsByReport = async (
  reportId: number,
): Promise<Recommendation[]> => {
  const response = await api.get(`/reports/${reportId}/recommendations`);

  return response.data?.data ?? response.data ?? [];
};
