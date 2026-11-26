import { apiClient } from "./apiClient";
export const patientService = {
  listPatients: (query = "", page = 1, signal) =>
    apiClient("/patients/search", {
      method: "POST",
      body: { query, page },
      signal,
    }),
  createPatient: (data) =>
    apiClient("/patients", { method: "POST", body: data }),
  getPatient: (id, signal) => apiClient(`/patients/${id}`, { signal }),
  updatePatient: (id, data) =>
    apiClient(`/patients/${id}`, { method: "PUT", body: data }),
  deletePatient: (id) =>
    apiClient(`/patients/${id}`, {
      method: "DELETE",
      body: { confirmed: true },
    }),
};
