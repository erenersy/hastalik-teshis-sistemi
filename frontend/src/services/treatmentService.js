import { apiClient } from "./apiClient";

function treatmentPath(patientId, examinationId) {
  return `/patients/${patientId}/examinations/${examinationId}/treatments`;
}

function medicationPath(patientId, examinationId, treatmentId) {
  return `${treatmentPath(patientId, examinationId)}/${treatmentId}/medications`;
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

  getTreatmentMedications: (patientId, examinationId, treatmentId, signal) =>
    apiClient(medicationPath(patientId, examinationId, treatmentId), { signal }),

  saveTreatmentMedication: (
    patientId,
    examinationId,
    treatmentId,
    values,
    previous,
  ) => {
    const path = medicationPath(patientId, examinationId, treatmentId);

    if (previous) {
      return apiClient(`${path}/${previous.id}`, {
        method: "PUT",
        body: { ...values, previous },
      });
    }

    return apiClient(path, { method: "POST", body: values });
  },

  deleteTreatmentMedication: (patientId, examinationId, treatmentId, medication) =>
    apiClient(`${medicationPath(patientId, examinationId, treatmentId)}/${medication.id}`, {
      method: "DELETE",
      body: medication,
    }),
};