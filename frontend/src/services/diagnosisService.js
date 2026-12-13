import { apiClient } from "./apiClient";

function diagnosisPath(patientId, examinationId) {
  return `/patients/${patientId}/examinations/${examinationId}/diagnosis`;
}

export const diagnosisService = {
  getDiagnosis: (patientId, examinationId, signal) =>
    apiClient(diagnosisPath(patientId, examinationId), { signal }),

  saveDiagnosis: (patientId, examinationId, description, previousDescription) =>
    apiClient(diagnosisPath(patientId, examinationId), {
      method: "PUT",
      body: {
        description,
        previous_description: previousDescription,
      },
    }),
};