import { useEffect, useState } from "react";
import { Alert } from "../../components/common/Alert";
import { FormField } from "../../components/forms/FormField";
import { treatmentService } from "../../services/treatmentService";

const fields = [
  { key: "name", label: "İlaç adı" },
  { key: "dose", label: "Doz", help: "Örnek biçim: 5 mg" },
  { key: "frequency", label: "Kullanım sıklığı", help: "Örnek biçim: günde 1 kez" },
  { key: "duration", label: "Süre", help: "Örnek biçim: 7 gün" },
];
const emptyDraft = { name: "", dose: "", frequency: "", duration: "" };

export function TreatmentMedications({
  patientId,
  examinationId,
  treatmentId,
  onDirtyChange,
}) {
  const [medications, setMedications] = useState(null);
  const [draft, setDraft] = useState(null);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [notice, setNotice] = useState("");

  const dirty =
    draft !== null &&
    fields.some(({ key }) => draft[key] !== (editing ?? emptyDraft)[key]);

  useEffect(() => {
    onDirtyChange(treatmentId, dirty);
    return () => onDirtyChange(treatmentId, false);
  }, [dirty, onDirtyChange, treatmentId]);

  useEffect(() => {
    const controller = new AbortController();
    setError("");

    treatmentService
      .getTreatmentMedications(patientId, examinationId, treatmentId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setMedications(data);
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      });

    return () => controller.abort();
  }, [patientId, examinationId, treatmentId, retry]);

  function openEditor(medication) {
    setEditing(medication);
    setDraft(medication ?? emptyDraft);
    setError("");
    setFieldErrors({});
    setNotice("");
  }

  function showFieldErrors(errors, form) {
    setFieldErrors(errors);
    const first = fields.find(({ key }) => errors[key]);

    if (first) {
      form.elements.namedItem(`medication-${treatmentId}-${first.key}`)?.focus();
    }
  }

  async function save(event) {
    event.preventDefault();
    if (busy) return;

    const form = event.currentTarget;
    const values = Object.fromEntries(
      fields.map(({ key }) => [key, draft[key].trim()]),
    );
    const errors = Object.fromEntries(
      fields
        .filter(({ key }) => !values[key])
        .map(({ key }) => [key, "Bu alan zorunludur."]),
    );

    if (Object.keys(errors).length) {
      showFieldErrors(errors, form);
      return;
    }

    setBusy(true);
    setError("");
    setFieldErrors({});
    setNotice("");

    try {
      const saved = await treatmentService.saveTreatmentMedication(
        patientId,
        examinationId,
        treatmentId,
        values,
        editing,
      );

      setMedications((items) =>
        editing
          ? items.map((item) => (item.id === saved.id ? saved : item))
          : [...items, saved],
      );
      setDraft(null);
      setEditing(null);
      setNotice(editing ? "İlaç güncellendi." : "İlaç eklendi.");
    } catch (err) {
      if (Object.keys(err.fields ?? {}).length) {
        showFieldErrors(err.fields, form);
      } else {
        setError(err.message);
      }
    } finally {
      setBusy(false);
    }
  }

  async function remove(medication) {
    if (busy || !window.confirm(`“${medication.name}” ilaç kaydı kaldırılsın mı?`)) {
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");

    try {
      await treatmentService.deleteTreatmentMedication(
        patientId,
        examinationId,
        treatmentId,
        medication,
      );
      setMedications((items) => items.filter((item) => item.id !== medication.id));
      setNotice("İlaç kaldırıldı.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label={`Tedavi #${treatmentId} ilaçları`}>
      <h4>İlaçlar</h4>
      <Alert message={error} />
      <Alert message={notice} type="success" />

      {medications === null && !error && (
        <p role="status">İlaçlar yükleniyor…</p>
      )}

      {medications === null && error && (
        <button
          className="button"
          type="button"
          onClick={() => setRetry((attempt) => attempt + 1)}
        >
          Yeniden dene
        </button>
      )}

      {medications?.length === 0 && (
        <p className="muted">Bu tedaviye ilaç eklenmemiş.</p>
      )}

      {medications?.map((medication) => (
        <article className="card" key={medication.id}>
          <h5>{medication.name}</h5>
          <dl className="detail-grid">
            {fields.slice(1).map(({ key, label }) => (
              <div key={key}>
                <dt>{label}</dt>
                <dd>{medication[key]}</dd>
              </div>
            ))}
          </dl>
          <div className="form-actions">
            <button
              className="button"
              type="button"
              disabled={busy || draft !== null}
              onClick={() => openEditor(medication)}
            >
              İlacı düzenle
            </button>
            <button
              className="button"
              type="button"
              disabled={busy || draft !== null}
              onClick={() => remove(medication)}
            >
              İlacı kaldır
            </button>
          </div>
        </article>
      ))}

      {medications !== null && draft === null && (
        <button
          className="button"
          type="button"
          disabled={busy}
          onClick={() => openEditor(null)}
        >
          İlaç ekle
        </button>
      )}

      {draft !== null && (
        <form onSubmit={save} noValidate>
          <div className="form-grid">
            {fields.map(({ key, label, help }) => (
              <FormField
                key={key}
                name={`medication-${treatmentId}-${key}`}
                label={label}
                help={help}
                error={fieldErrors[key]}
                required
                maxLength={120}
                readOnly={busy}
                value={draft[key]}
                onChange={(event) => {
                  setDraft({ ...draft, [key]: event.target.value });
                  setFieldErrors({ ...fieldErrors, [key]: "" });
                  setError("");
                }}
              />
            ))}
          </div>
          <div className="form-actions">
            <button
              className="button"
              type="button"
              disabled={busy}
              onClick={() => {
                setDraft(null);
                setError("");
              }}
            >
              Vazgeç
            </button>
            <button
              className="button primary"
              type="submit"
              disabled={busy || (editing !== null && !dirty)}
            >
              {editing ? "İlacı güncelle" : "İlacı kaydet"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}