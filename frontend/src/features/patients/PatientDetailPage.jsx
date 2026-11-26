import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { patientService } from "../../services/patientService";
import { Alert } from "../../components/common/Alert";
import { ConfirmDialog } from "../../components/common/ConfirmDialog";
import { formatDate, initials } from "../../utils/format";

export function PatientDetailPage() {
  const { hastaId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    patientService
      .getPatient(hastaId, controller.signal)
      .then((value) => {
        if (active) setPatient(value);
      })
      .catch((err) => {
        if (active && err.name !== "AbortError") setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [hastaId]);
  async function remove() {
    if (busy) return;
    setBusy(true);
    try {
      await patientService.deletePatient(hastaId);
      navigate("/hastalar", {
        replace: true,
        state: { message: "Hasta kaydı silindi." },
      });
    } catch (err) {
      setError(err.message);
      setConfirm(false);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Link className="back-link" to="/hastalar">
        ← Hasta listesine dön
      </Link>
      <Alert message={error} />
      <Alert message={location.state?.message} type="success" />
      {loading ? (
        <p role="status">Hasta bilgileri yükleniyor…</p>
      ) : (
        patient && (
          <>
            <div className="page-heading">
              <div className="patient-title">
                <span className="avatar large" aria-hidden="true">
                  {initials(patient.first_name, patient.last_name)}
                </span>
                <div>
                  <p className="eyebrow">{patient.patient_number}</p>
                  <h1>
                    {patient.first_name} {patient.last_name}
                  </h1>
                  <p className="muted">Hasta ayrıntısı</p>
                </div>
              </div>
              <Link
                className="button secondary"
                to={`/hastalar/${hastaId}/duzenle`}
              >
                Bilgileri düzenle
              </Link>
            </div>
            <section className="card">
              <h2>Hasta bilgileri</h2>
              <dl className="detail-grid">
                <div>
                  <dt>Hasta numarası</dt>
                  <dd className="mono">{patient.patient_number}</dd>
                </div>
                <div>
                  <dt>Doğum tarihi</dt>
                  <dd>{formatDate(patient.birth_date)}</dd>
                </div>
                <div>
                  <dt>T.C. kimlik numarası</dt>
                  <dd>{patient.national_id || "Belirtilmedi"}</dd>
                </div>
                <div>
                  <dt>İletişim</dt>
                  <dd>{patient.contact || "Belirtilmedi"}</dd>
                </div>
              </dl>
            </section>
            <section className="card development-note">
              <h2>Muayene geçmişi</h2>
              <p>Muayene modülü bir sonraki geliştirme aşamasında eklenecek.</p>
              <p className="muted">
                Bu ilk aşamada hasta kaydı ve oturum işlemleri kullanılabilir.
              </p>
            </section>
            <section className="card delete-section">
              <div>
                <h2>Hasta kaydını sil</h2>
                <p className="muted">
                  Yalnız muayene geçmişi olmayan hatalı kayıtlar silinebilir.
                </p>
                {patient.examination_count > 0 && (
                  <p className="field-error">
                    Bu hastanın muayene geçmişi bulunduğu için kayıt silinemez.
                  </p>
                )}
              </div>
              <button
                className="button danger-outline"
                disabled={patient.examination_count > 0}
                onClick={() => setConfirm(true)}
              >
                Hasta kaydını sil
              </button>
            </section>
            <ConfirmDialog
              open={confirm}
              title="Hasta kaydı silinsin mi?"
              busy={busy}
              onCancel={() => setConfirm(false)}
              onConfirm={remove}
            >
              <p>
                <strong>
                  {patient.first_name} {patient.last_name}
                </strong>{" "}
                ({patient.patient_number}) kaydı kalıcı olarak silinecek. Bu
                işlem geri alınamaz.
              </p>
            </ConfirmDialog>
          </>
        )
      )}
    </>
  );
}
