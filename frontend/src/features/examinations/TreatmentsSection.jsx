import { useCallback, useEffect, useRef, useState } from "react";
import { Alert } from "../../components/common/Alert";
import { treatmentService } from "../../services/treatmentService";
import { TreatmentMedications } from "./TreatmentMedications";

export function TreatmentsSection({ patientId, examinationId, onDirtyChange }) {
  const [treatments, setTreatments] = useState(null);
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [notice, setNotice] = useState("");
  const [dirtyMedicationForms, setDirtyMedicationForms] = useState(
    () => new Set(),
  );
  const descriptionInput = useRef(null);

  const dirty = draft !== (editing?.description ?? "");
  const hasUnsavedChanges = dirty || dirtyMedicationForms.size > 0;

  const reportMedicationDirty = useCallback((treatmentId, changed) => {
    setDirtyMedicationForms((previous) => {
      if (previous.has(treatmentId) === changed) return previous;

      const next = new Set(previous);
      if (changed) next.add(treatmentId);
      else next.delete(treatmentId);

      return next;
    });
  }, []);

  useEffect(() => {
    onDirtyChange(hasUnsavedChanges);
    return () => onDirtyChange(false);
  }, [hasUnsavedChanges, onDirtyChange]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    treatmentService
      .getTreatments(patientId, examinationId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setTreatments(data);
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [patientId, examinationId, retry]);

  function selectTreatment(treatment) {
    setEditing(treatment);
    setDraft(treatment?.description ?? "");
    setError("");
    setFieldError("");
    setNotice("");
    descriptionInput.current?.focus();
  }

  function showDescriptionError(message) {
    setFieldError(message);
    requestAnimationFrame(() => descriptionInput.current?.focus());
  }

  async function save(event) {
    event.preventDefault();
    if (saving || !dirty) return;

    const description = draft.trim();
    if (!description) {
      showDescriptionError("Tedavi açıklaması boş bırakılamaz.");
      return;
    }

    setSaving(true);
    setError("");
    setFieldError("");
    setNotice("");

    try {
      if (editing) {
        const updated = await treatmentService.updateTreatment(
          patientId,
          examinationId,
          editing,
          description,
        );
        setTreatments((items) =>
          items.map((item) => (item.id === updated.id ? updated : item)),
        );
      } else {
        const created = await treatmentService.saveTreatment(
          patientId,
          examinationId,
          description,
        );
        setTreatments((items) => [...items, created]);
      }

      setEditing(null);
      setDraft("");
      setNotice(editing ? "Tedavi güncellendi." : "Tedavi kaydedildi.");
    } catch (err) {
      if (err.fields?.description) showDescriptionError(err.fields.description);
      else setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card" aria-labelledby="treatments-heading">
      <h2 id="treatments-heading">Tedaviler</h2>
      <Alert message={error} />
      <Alert message={notice} type="success" />

      {loading && <p role="status">Tedaviler yükleniyor…</p>}

      {!loading && treatments === null && (
        <button
          className="button"
          type="button"
          onClick={() => setRetry((attempt) => attempt + 1)}
        >
          Yeniden dene
        </button>
      )}

      {treatments !== null && (
        <>
          {treatments.length === 0 && (
            <p className="muted">Henüz tedavi kaydı yok.</p>
          )}

          {treatments.map((treatment) => (
            <article className="card" key={treatment.id}>
              <h3>Tedavi #{treatment.id}</h3>
              <p className="clinical-text">{treatment.description}</p>

              <button
                className="button"
                type="button"
                disabled={saving || dirty || editing?.id === treatment.id}
                onClick={() => selectTreatment(treatment)}
              >
                Tedaviyi düzenle
              </button>

              <TreatmentMedications
                patientId={patientId}
                examinationId={examinationId}
                treatmentId={treatment.id}
                onDirtyChange={reportMedicationDirty}
              />
            </article>
          ))}

          <form onSubmit={save} noValidate>
            <div className="form-field">
              <label htmlFor="treatment-description">
                {editing
                  ? `Tedavi #${editing.id} açıklaması *`
                  : "Yeni tedavi açıklaması *"}
              </label>
              <textarea
                id="treatment-description"
                ref={descriptionInput}
                rows={4}
                maxLength={10000}
                required
                disabled={saving}
                value={draft}
                aria-invalid={Boolean(fieldError)}
                aria-describedby={
                  fieldError ? "treatment-description-error" : undefined
                }
                onChange={(event) => {
                  setDraft(event.target.value);
                  setError("");
                  setFieldError("");
                  setNotice("");
                }}
              />
              {fieldError && (
                <span
                  id="treatment-description-error"
                  className="field-error"
                  role="alert"
                >
                  {fieldError}
                </span>
              )}
            </div>

            <div className="form-actions">
              {(editing || dirty) && (
                <button
                  className="button"
                  type="button"
                  disabled={saving}
                  onClick={() => selectTreatment(null)}
                >
                  Vazgeç
                </button>
              )}
              <button
                className="button primary"
                type="submit"
                disabled={saving || !dirty}
              >
                {saving
                  ? "Kaydediliyor…"
                  : editing
                    ? "Tedaviyi güncelle"
                    : "Tedaviyi kaydet"}
              </button>
            </div>
          </form>
        </>
      )}
    </section>
  );
}