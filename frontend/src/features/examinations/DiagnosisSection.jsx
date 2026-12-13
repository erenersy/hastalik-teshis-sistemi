import { useEffect, useRef, useState } from "react";
import { Alert } from "../../components/common/Alert";
import { diagnosisService } from "../../services/diagnosisService";

export function DiagnosisSection({ patientId, examinationId, onDirtyChange }) {
  const [saved, setSaved] = useState(undefined);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [notice, setNotice] = useState("");
  const descriptionInput = useRef(null);

  const dirty = draft !== (saved ?? "");

  useEffect(() => {
    onDirtyChange(dirty);
    return () => onDirtyChange(false);
  }, [dirty, onDirtyChange]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    diagnosisService
      .getDiagnosis(patientId, examinationId, controller.signal)
      .then(({ description }) => {
        if (controller.signal.aborted) return;
        setSaved(description);
        setDraft(description ?? "");
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [patientId, examinationId, retry]);

  function showDescriptionError(message) {
    setFieldError(message);
    requestAnimationFrame(() => descriptionInput.current?.focus());
  }

  async function save(event) {
    event.preventDefault();
    const description = draft.trim();
    if (saving || !dirty) return;

    if (!description) {
      showDescriptionError("Teşhis metni boş bırakılamaz.");
      return;
    }

    setSaving(true);
    setError("");
    setFieldError("");
    setNotice("");

    try {
      const data = await diagnosisService.saveDiagnosis(
        patientId,
        examinationId,
        description,
        saved,
      );
      setSaved(data.description);
      setDraft(data.description);
      setNotice("Doktor teşhisi kaydedildi.");
    } catch (err) {
      if (err.fields?.description) showDescriptionError(err.fields.description);
      else setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card" aria-labelledby="diagnosis-heading">
      <h2 id="diagnosis-heading">Doktor Teşhisi</h2>
      <Alert message={error} />
      <Alert message={notice} type="success" />

      {loading && <p role="status">Doktor teşhisi yükleniyor…</p>}

      {!loading && saved === undefined && (
        <button
          className="button"
          type="button"
          onClick={() => setRetry((attempt) => attempt + 1)}
        >
          Yeniden dene
        </button>
      )}

      {saved !== undefined && (
        <form onSubmit={save} noValidate>
          <div className="form-field">
            <label htmlFor="diagnosis-description">Teşhis metni *</label>
            <textarea
              id="diagnosis-description"
              ref={descriptionInput}
              rows={4}
              maxLength={10000}
              required
              disabled={saving}
              value={draft}
              aria-invalid={Boolean(fieldError)}
              aria-describedby={
                fieldError ? "diagnosis-description-error" : undefined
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
                id="diagnosis-description-error"
                className="field-error"
                role="alert"
              >
                {fieldError}
              </span>
            )}
          </div>
          <div className="form-actions">
            <button
              className="button primary"
              disabled={saving || !dirty}
              type="submit"
            >
              {saving
                ? "Kaydediliyor…"
                : saved === null
                  ? "Teşhisi kaydet"
                  : "Teşhisi güncelle"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}