import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { patientService } from "../../services/patientService";
import { examinationService } from "../../services/examinationService";
import { FormField } from "../../components/forms/FormField";
import { Alert } from "../../components/common/Alert";
import { useUnsavedChanges } from "../../hooks/useUnsavedChanges";

function localDateTime() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 16);
}

export function ExaminationFormPage() {
  const { hastaId } = useParams();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setPatient(null);
    setLoading(true);
    setError("");

    patientService
      .getPatient(hastaId, controller.signal)
      .then((data) => {
        if (active) setPatient(data);
      })
      .catch((err) => {
        if (active && err.name !== "AbortError") {
          setError(err.message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [hastaId]);

  return (
    <>
      <Link className="back-link" to={`/hastalar/${hastaId}`}>
        ← Hasta ayrıntısına dön
      </Link>

      <Alert message={error} />

      {loading ? (
        <p role="status">Hasta bilgileri yükleniyor…</p>
      ) : (
        patient && <ExaminationForm key={patient.id} patient={patient} />
      )}
    </>
  );
}

function ExaminationForm({ patient }) {
  const navigate = useNavigate();

  const [initial] = useState(() => ({
    examined_at: localDateTime(),
    complaint: "",
    notes: "",
  }));

  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(null);
  const [error, setError] = useState("");
  const [fields, setFields] = useState({});

  const dirty = !saved && JSON.stringify(form) !== JSON.stringify(initial);
  useUnsavedChanges(Boolean(dirty));

  useEffect(() => {
    if (saved) {
      navigate(`/hastalar/${patient.id}/muayeneler/${saved}`, {
        replace: true,
        state: { message: "Muayene kaydedildi." },
      });
    }
  }, [saved, navigate, patient.id]);

  function change(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFields((current) => ({ ...current, [name]: "" }));
  }

  function showFields(errors) {
    setFields(errors);
    requestAnimationFrame(() => {
      document.getElementById(Object.keys(errors)[0])?.focus();
    });
  }

  async function submit(event) {
    event.preventDefault();
    if (busy || saved) return;

    const date = new Date(form.examined_at);

    if (!form.examined_at || Number.isNaN(date.getTime())) {
      showFields({
        examined_at: "Geçerli bir muayene tarihi ve saati girin.",
      });
      return;
    }

    setBusy(true);
    setError("");
    setFields({});

    try {
      const examination = await examinationService.createExamination(
        patient.id,
        {
          examined_at: date.toISOString(),
          complaint: form.complaint.trim() || null,
          notes: form.notes.trim() || null,
        },
      );

      setSaved(examination.id);
    } catch (err) {
      setError(err.message);
      if (err.fields) showFields(err.fields);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">MUAYENE KAYDI</p>
          <h1>Yeni muayene oluştur</h1>
          <p className="muted">
            {patient.first_name} {patient.last_name}
            {" · "}
            {patient.patient_number}
          </p>
        </div>
      </div>

      <section className="card form-card">
        <h2>Muayene bilgileri</h2>
        <p className="muted">Yıldız (*) işaretli alanlar zorunludur.</p>

        <Alert message={error} />

        <form onSubmit={submit} noValidate>
          <div className="form-grid">
            <FormField
              label="Muayene tarihi ve saati"
              name="examined_at"
              type="datetime-local"
              value={form.examined_at}
              required
              disabled={busy || Boolean(saved)}
              error={fields.examined_at}
              onChange={change}
            />
          </div>

          <div className="form-field">
            <label htmlFor="complaint">Başvuru şikâyeti</label>
            <textarea
              id="complaint"
              name="complaint"
              rows={4}
              maxLength={5000}
              value={form.complaint}
              onChange={change}
              disabled={busy || Boolean(saved)}
              aria-invalid={Boolean(fields.complaint)}
              aria-describedby={
                fields.complaint ? "complaint-error" : undefined
              }
            />
            {fields.complaint && (
              <span className="field-error" id="complaint-error">
                {fields.complaint}
              </span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="notes">Doktor notu</label>
            <textarea
              id="notes"
              name="notes"
              rows={5}
              maxLength={10000}
              value={form.notes}
              onChange={change}
              disabled={busy || Boolean(saved)}
              aria-invalid={Boolean(fields.notes)}
              aria-describedby={fields.notes ? "notes-error" : undefined}
            />
            {fields.notes && (
              <span className="field-error" id="notes-error">
                {fields.notes}
              </span>
            )}
          </div>

          <div className="form-actions">
            <Link
              className="button secondary"
              to={`/hastalar/${patient.id}`}
            >
              Vazgeç
            </Link>

            <button
              type="submit"
              className="button primary"
              disabled={busy || Boolean(saved)}
            >
              {saved
                ? "Kaydedildi"
                : busy
                  ? "Kaydediliyor…"
                  : "Muayeneyi kaydet"}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}