import { apiClient } from "./apiClient";

function evaluationPath(patientId, examinationId) {
  return `/patients/${patientId}/examinations/${examinationId}/evaluation`;
}

export const evaluationService = {
  getEvaluation: (patientId, examinationId, signal) =>
    apiClient(evaluationPath(patientId, examinationId), { signal }),

  evaluateSymptoms: (patientId, examinationId, selections) =>
    apiClient(evaluationPath(patientId, examinationId), {
      method: "POST",
      body: { selections },
    }),
};