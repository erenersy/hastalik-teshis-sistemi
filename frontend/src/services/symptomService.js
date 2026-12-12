import { apiClient } from "./apiClient";

function symptomPath(patientId, examinationId) {
  return `/patients/${patientId}/examinations/${examinationId}/symptoms`;
}

export const symptomService = {
  getSymptoms: (patientId, examinationId, signal) =>
    apiClient(symptomPath(patientId, examinationId), { signal }),

  saveSymptoms: (patientId, examinationId, selections, previousSelections) =>
    apiClient(symptomPath(patientId, examinationId), {
      method: "PUT",
      body: {
        selections,
        previous_selections: previousSelections,
      },
    }),
};