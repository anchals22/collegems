import { useQuery } from "@tanstack/react-query";
import { DEFAULT_ACADEMIC_LABELS } from "../constants/academicLabels";
import api from "../api/axios";

const fetchAcademicLabels = async () => {
    const { data } = await api.get("/settings");

    return {
        ...DEFAULT_ACADEMIC_LABELS,
        ...(data.data?.academicLabels || {}),
    };
};

export const useAcademicLabels = () => {
    return useQuery({
        queryKey: ["academic-labels"],
        queryFn: fetchAcademicLabels,
        staleTime: Infinity,
    });
};