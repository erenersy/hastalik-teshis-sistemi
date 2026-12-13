import { apiClient } from "./apiClient";

function treatmentPath(patientId, examinationId) {
  return `/patients/${patientId}/examinations/${examinationId}/treatments`;
}

export const treatmentService = {
  getTreatments: (patientId, examinationId, signal) =>
    apiClient(treatmentPath(patientId, examinationId), { signal }),

  saveTreatment: (patientId, examinationId, description) =>
    apiClient(treatmentPath(patientId, examinationId), {
      method: "POST",
      body: { description },
    }),

  updateTreatment: (patientId, examinationId, treatment, description) =>
    apiClient(`${treatmentPath(patientId, examinationId)}/${treatment.id}`, {
      method: "PUT",
      body: { description, previous_description: treatment.description },
    }),
};