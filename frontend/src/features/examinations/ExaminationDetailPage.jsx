import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { patientService } from "../../services/patientService";
import { examinationService } from "../../services/examinationService";
import { Alert } from "../../components/common/Alert";
import { SymptomsSection } from "./SymptomsSection";
import { useUnsavedChanges } from "../../hooks/useUnsavedChanges";
import { DiagnosisSection } from "./DiagnosisSection";
import { TreatmentsSection } from "./TreatmentsSection";

function formatDateTime(value) {
  return new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Istanbul",
  }).format(new Date(value));
}

export function ExaminationDetailPage() {
  const { hastaId, muayeneId } = useParams();
  const location = useLocation();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [symptomsDirty, setSymptomsDirty] = useState(false);
  const [diagnosisDirty, setDiagnosisDirty] = useState(false);
  const [treatmentsDirty, setTreatmentsDirty] = useState(false);

  useUnsavedChanges(symptomsDirty || diagnosisDirty || treatmentsDirty);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setData(null);
    setLoading(true);
    setError("");

    Promise.all([
      patientService.getPatient(hastaId, controller.signal),
      examinationService.getExamination(
        hastaId,
        muayeneId,
        controller.signal,
      ),
    ])
      .then(([patient, examination]) => {
        if (active) setData({ patient, examination });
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
  }, [hastaId, muayeneId]);

  return (
    <>
      <Link className="back-link" to={`/hastalar/${hastaId}`}>
        ← Hasta ayrıntısına ve muayene geçmişine dön
      </Link>

      <Alert message={error} />
      <Alert message={location.state?.message} type="success" />

      {loading ? (
        <p role="status">Muayene bilgileri yükleniyor…</p>
      ) : (
        data && (
          <>
            <div className="page-heading">
              <div>
                <p className="eyebrow">
                  {data.patient.patient_number}
                </p>
                <h1>Muayene detayı</h1>
                <p className="muted">
                  {data.patient.first_name} {data.patient.last_name}
                </p>
              </div>

              <Link
                className="button primary"
                to={`/hastalar/${hastaId}/muayeneler/yeni`}
              >
                Yeni muayene
              </Link>
            </div>

            <section className="card">
              <h2>Muayene bilgileri</h2>

              <dl className="detail-grid">
                <div>
                  <dt>Muayene numarası</dt>
                  <dd>#{data.examination.id}</dd>
                </div>

                <div>
                  <dt>Tarih ve saat</dt>
                  <dd>
                    {formatDateTime(data.examination.examined_at)}
                  </dd>
                </div>

                <div>
                  <dt>Hasta</dt>
                  <dd>
                    <Link to={`/hastalar/${hastaId}`}>
                      {data.patient.first_name}{" "}
                      {data.patient.last_name}
                    </Link>
                  </dd>
                </div>

                <div>
                  <dt>Hasta numarası</dt>
                  <dd className="mono">
                    {data.patient.patient_number}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="card">
              <h2>Başvuru şikâyeti</h2>
              <p className="clinical-text">
                {data.examination.complaint || "Belirtilmedi."}
              </p>
            </section>

            <section className="card">
              <h2>Doktor notu</h2>
              <p className="clinical-text">
                {data.examination.notes || "Not eklenmedi."}
              </p>
            </section>
            <SymptomsSection
              key={`${hastaId}/${muayeneId}`}
              patientId={hastaId}
              examinationId={muayeneId}
              onDirtyChange={setSymptomsDirty}
            />
            <DiagnosisSection
              key={`diagnosis-${hastaId}/${muayeneId}`}
              patientId={hastaId}
              examinationId={muayeneId}
              onDirtyChange={setDiagnosisDirty}
            />
            <TreatmentsSection
              key={`treatments-${hastaId}/${muayeneId}`}
              patientId={hastaId}
              examinationId={muayeneId}
              onDirtyChange={setTreatmentsDirty}
            />
          </>
        )
      )}
    </>
  );
}