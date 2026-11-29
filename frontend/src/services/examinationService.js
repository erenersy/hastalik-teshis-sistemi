import { apiClient } from "./apiClient";

export const examinationService = {
  createExamination: (patientId, data) =>
    apiClient(`/patients/${patientId}/examinations`, {
      method: "POST",
      body: data,
    }),

  getPatientHistory: (patientId, page = 1, signal) =>
    apiClient(`/patients/${patientId}/examinations?page=${page}`, {
      signal,
    }),

  getExamination: (patientId, examinationId, signal) =>
    apiClient(
      `/patients/${patientId}/examinations/${examinationId}`,
      { signal },
    ),
};