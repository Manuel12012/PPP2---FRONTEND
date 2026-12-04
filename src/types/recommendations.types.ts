
export interface Recommendation {
    id: number;
    report_id: number;
    created_by: number;

    problem: string;
    possible_causes: string[];
    recommendation: string;
    actions: string[];

    priority: "low" | "medium" | "high";

    validation: string;

    status:
        | "pending"
        | "in_progress"
        | "implemented"
        | "discarded";

    created_at: string;
    updated_at: string;
}

export interface GenerateRecommendationRequest {
    report_id: number;
}

export interface GenerateRecommendationResponse {
    message: string;
    data: Recommendation;
}
