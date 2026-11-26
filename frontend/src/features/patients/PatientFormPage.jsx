import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { patientService } from "../../services/patientService";
import { FormField } from "../../components/forms/FormField";
import { Alert } from "../../components/common/Alert";
import { useUnsavedChanges } from "../../hooks/useUnsavedChanges";
import { validatePatient } from "../../utils/validators";
import { localToday } from "../../utils/format";

const empty = {
  first_name: "",
  last_name: "",
  birth_date: "",
  national_id: "",
  contact: "",
};
export function PatientFormPage() {
  const { hastaId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [initial, setInitial] = useState(empty);
  const [loading, setLoading] = useState(Boolean(hastaId));
  const [busy, setBusy] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState({});
  const [saved, setSaved] = useState(null);
  const dirty = !saved && JSON.stringify(form) !== JSON.stringify(initial);
  useUnsavedChanges(Boolean(dirty));
  useEffect(() => {
    if (!hastaId) return;
    const controller = new AbortController();
    let active = true;
    patientService
      .getPatient(hastaId, controller.signal)
      .then((data) => {
        if (!active) return;
        const value = Object.fromEntries(
          Object.keys(empty).map((key) => [key, data[key] || ""]),
        );
        setForm(value);
        setInitial(value);
      })
      .catch((err) => {
        if (active && err.name !== "AbortError") {
          setError(err.message);
          setLoadFailed(true);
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
  useEffect(() => {
    if (saved)
      navigate(`/hastalar/${saved}`, {
        replace: true,
        state: {
          message: hastaId
            ? "Hasta bilgileri güncellendi."
            : "Hasta kaydedildi.",
        },
      });
  }, [saved, navigate, hastaId]);
  function change(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    setFields({ ...fields, [name]: "" });
  }
  function showFields(errors) {
    setFields(errors);
    requestAnimationFrame(() =>
      document.getElementById(Object.keys(errors)[0])?.focus(),
    );
  }
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const errors = validatePatient(form);
    if (Object.keys(errors).length) {
      showFields(errors);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const data = Object.fromEntries(
        Object.entries(form).map(([key, value]) => [key, value.trim()]),
      );
      const patient = await (hastaId
        ? patientService.updatePatient(hastaId, data)
        : patientService.createPatient(data));
      setSaved(patient.id);
    } catch (err) {
      setError(err.message);
      if (err.fields) showFields(err.fields);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Link
        className="back-link"
        to={hastaId ? `/hastalar/${hastaId}` : "/hastalar"}
      >
        ← {hastaId ? "Hasta ayrıntısına dön" : "Hasta listesine dön"}
      </Link>
      <div className="page-heading">
        <div>
          <p className="eyebrow">HASTA YÖNETİMİ</p>
          <h1>
            {hastaId ? "Hasta bilgilerini düzenle" : "Yeni hasta oluştur"}
          </h1>
          <p className="muted">
            Yıldız (*) işaretli alanlar zorunludur. Hasta numarası sistem
            tarafından verilir.
          </p>
        </div>
      </div>
      <section className="card form-card">
        <Alert message={error} />
        {loading ? (
          <p role="status">Hasta bilgileri yükleniyor…</p>
        ) : loadFailed ? (
          <p>Hasta bilgileri alınamadı. Listeye dönüp yeniden deneyin.</p>
        ) : (
          <form onSubmit={submit} noValidate>
            <h2>Temel bilgiler</h2>
            <div className="form-grid">
              <FormField
                label="Ad"
                name="first_name"
                value={form.first_name}
                required
                maxLength={80}
                error={fields.first_name}
                onChange={change}
              />
              <FormField
                label="Soyad"
                name="last_name"
                value={form.last_name}
                required
                maxLength={80}
                error={fields.last_name}
                onChange={change}
              />
              <FormField
                label="Doğum tarihi"
                name="birth_date"
                type="date"
                value={form.birth_date}
                max={localToday()}
                required
                error={fields.birth_date}
                onChange={change}
              />
              <FormField
                label="T.C. kimlik numarası"
                name="national_id"
                inputMode="numeric"
                autoComplete="off"
                value={form.national_id}
                maxLength={11}
                help="İsteğe bağlı · Girilirse 11 rakam olmalıdır."
                error={fields.national_id}
                onChange={change}
              />
              <FormField
                label="İletişim bilgisi"
                name="contact"
                value={form.contact}
                maxLength={200}
                help="İsteğe bağlı · Telefon veya diğer iletişim bilgisi."
                error={fields.contact}
                onChange={change}
              />
            </div>
            <div className="form-actions">
              <Link
                className="button secondary"
                to={hastaId ? `/hastalar/${hastaId}` : "/hastalar"}
              >
                Vazgeç
              </Link>
              <button className="button primary" disabled={busy}>
                {busy ? "Kaydediliyor…" : "Kaydet"}
              </button>
            </div>
          </form>
        )}
      </section>
    </>
  );
}
