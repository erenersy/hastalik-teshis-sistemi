import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { patientService } from "../../services/patientService";
import { Alert } from "../../components/common/Alert";
import { formatDate, initials } from "../../utils/format";

export function PatientListPage() {
  const location = useLocation();
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError("");
    setData(null);
    patientService
      .listPatients(search, page, controller.signal)
      .then((result) => {
        if (active) setData(result);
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
  }, [search, page, retry]);
  function submit(event) {
    event.preventDefault();
    setSearch(query.trim());
    setPage(1);
    setRetry(retry + 1);
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">HASTA YÖNETİMİ</p>
          <h1>Hastalar</h1>
          <p className="muted">
            Hasta kayıtlarını bulun, bilgilerini görüntüleyin ve düzenleyin.
          </p>
        </div>
        <Link className="button primary" to="/hastalar/yeni">
          ＋ Yeni Hasta
        </Link>
      </div>
      <Alert message={location.state?.message} type="success" />
      <section className="card">
        <form className="search-form" onSubmit={submit} role="search">
          <div className="form-field">
            <label htmlFor="patient-search">Hasta ara</label>
            <input
              id="patient-search"
              value={query}
              maxLength={200}
              autoComplete="off"
              placeholder="Ad, soyad, hasta numarası veya T.C."
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button className="button primary" disabled={loading}>
            Ara
          </button>
          <button
            type="button"
            className="button secondary"
            disabled={loading}
            onClick={() => {
              setQuery("");
              setSearch("");
              setPage(1);
              setRetry(retry + 1);
            }}
          >
            Temizle
          </button>
        </form>
        <div className="section-heading">
          <h2>Hasta kayıtları</h2>
          <span className="muted">{data ? `${data.total} kayıt` : "—"}</span>
        </div>
        <Alert message={error} />
        {error && (
          <button
            className="button secondary"
            onClick={() => setRetry(retry + 1)}
          >
            Yeniden dene
          </button>
        )}
        {loading ? (
          <p className="empty-state" role="status">
            Hastalar yükleniyor…
          </p>
        ) : data?.items.length ? (
          <>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Hasta</th>
                    <th>Hasta numarası</th>
                    <th>Doğum tarihi</th>
                    <th>Muayene</th>
                    <th>İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((patient) => (
                    <tr key={patient.id}>
                      <td>
                        <div className="patient-name">
                          <span className="avatar" aria-hidden="true">
                            {initials(patient.first_name, patient.last_name)}
                          </span>
                          <strong>
                            {patient.first_name} {patient.last_name}
                          </strong>
                        </div>
                      </td>
                      <td>
                        <span className="mono">{patient.patient_number}</span>
                      </td>
                      <td>{formatDate(patient.birth_date)}</td>
                      <td>{patient.examination_count}</td>
                      <td>
                        <div className="row-actions">
                          <Link to={`/hastalar/${patient.id}`}>Ayrıntı</Link>
                          <Link to={`/hastalar/${patient.id}/duzenle`}>
                            Düzenle
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pagination">
              <span className="muted">
                Sayfa {page} / {Math.max(1, Math.ceil(data.total / 20))} · Sayfa
                başına 20 kayıt
              </span>
              <div className="actions">
                <button
                  className="button secondary compact"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  Önceki
                </button>
                <button
                  className="button secondary compact"
                  disabled={page * 20 >= data.total}
                  onClick={() => setPage(page + 1)}
                >
                  Sonraki
                </button>
              </div>
            </div>
          </>
        ) : (
          data && (
            <div className="empty-state">
              <h3>
                {search
                  ? "Aramanıza uygun hasta bulunamadı."
                  : "Henüz hasta kaydı yok."}
              </h3>
              <p>
                {search
                  ? "Arama bilgilerini kontrol edin veya aramayı temizleyin."
                  : "Yeni Hasta düğmesiyle ilk kaydı oluşturabilirsiniz."}
              </p>
            </div>
          )
        )}
      </section>
    </>
  );
}
