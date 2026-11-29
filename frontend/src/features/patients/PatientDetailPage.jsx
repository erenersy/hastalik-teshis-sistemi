import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { patientService } from "../../services/patientService";
import { Alert } from "../../components/common/Alert";
import { ConfirmDialog } from "../../components/common/ConfirmDialog";
import { formatDate, initials } from "../../utils/format";
import { examinationService } from "../../services/examinationService";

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
            <PatientHistory key={hastaId} patientId={hastaId} />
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
function PatientHistory({ patientId }) {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setLoading(true);
    setError("");
    setData(null);

    examinationService
      .getPatientHistory(patientId, page, controller.signal)
      .then((result) => {
        if (active) setData(result);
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
  }, [patientId, page, retry]);

  const dateFormatter = new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Istanbul",
  });

  const totalPages = data
    ? Math.max(1, Math.ceil(data.total / data.page_size))
    : 1;

  return (
    <section className="card">
      <div className="history-heading">
        <div>
          <h2>Muayene geçmişi</h2>
          <p className="muted">
            Hastanın önceki başvuruları, en yeni muayeneden başlayarak
            listelenir.
          </p>
        </div>

        <Link
          className="button primary"
          to={`/hastalar/${patientId}/muayeneler/yeni`}
        >
          + Yeni muayene
        </Link>
      </div>

      <Alert message={error} />

      {error && (
        <button
          type="button"
          className="button secondary"
          onClick={() => setRetry((value) => value + 1)}
          disabled={loading}
        >
          Yeniden dene
        </button>
      )}

      {loading ? (
        <p role="status">Muayene geçmişi yükleniyor…</p>
      ) : (
        data && (
          <>
            {data.total === 0 ? (
              <div className="empty-state">
                <h3>Henüz muayene kaydı yok</h3>
                <p>
                  Yeni muayene düğmesiyle hastanın ilk başvurusunu
                  kaydedebilirsiniz.
                </p>
              </div>
            ) : (
              <>
                <div className="table-scroll">
                  <table>
                    <caption className="sr-only">
                      Hastanın muayene geçmişi
                    </caption>

                    <thead>
                      <tr>
                        <th scope="col">Muayene no</th>
                        <th scope="col">Tarih ve saat</th>
                        <th scope="col">Başvuru şikâyeti</th>
                        <th scope="col">İşlem</th>
                      </tr>
                    </thead>

                    <tbody>
                      {data.items.map((examination) => (
                        <tr key={examination.id}>
                          <td className="mono">#{examination.id}</td>
                          <td>
                            {dateFormatter.format(
                              new Date(examination.examined_at),
                            )}
                          </td>
                          <td className="history-complaint">
                            {examination.complaint
                              ? examination.complaint.slice(0, 110) +
                                (examination.complaint.length > 110
                                  ? "…"
                                  : "")
                              : "Şikâyet girilmedi"}
                          </td>
                          <td>
                            <Link
                              className="button secondary compact"
                              to={`/hastalar/${patientId}/muayeneler/${examination.id}`}
                              aria-label={`${examination.id} numaralı muayeneyi görüntüle`}
                            >
                              Görüntüle
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <nav
                  className="pagination"
                  aria-label="Muayene geçmişi sayfaları"
                >
                  <span className="muted">
                    Toplam {data.total} muayene · Sayfa {page} /{" "}
                    {totalPages}
                  </span>

                  <div className="actions">
                    <button
                      type="button"
                      className="button secondary compact"
                      disabled={page === 1}
                      onClick={() => setPage((value) => value - 1)}
                    >
                      Önceki
                    </button>

                    <button
                      type="button"
                      className="button secondary compact"
                      disabled={page >= totalPages}
                      onClick={() => setPage((value) => value + 1)}
                    >
                      Sonraki
                    </button>
                  </div>
                </nav>
              </>
            )}
          </>
        )
      )}
    </section>
  );
}
