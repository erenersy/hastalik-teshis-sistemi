import { useEffect, useState } from "react";
import { Alert } from "../../components/common/Alert";
import { symptomService } from "../../services/symptomService";
import { evaluationService } from "../../services/evaluationService";
import { EvaluationResult } from "./EvaluationResult";

const statusLabels = {
  mevcut: "Mevcut",
  yok: "Yok",
  bilinmiyor: "Bilinmiyor",
};

function searchText(value) {
  return value
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replaceAll("ı", "i");
}

function SymptomField({ field, value, onChange }) {
  const id = `symptom-${field.code}`;

  return (
    <div className="form-field">
      <label htmlFor={id}>{field.name}</label>
      {field.numeric_max === null ? (
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(field.code, event.target.value)}
        >
          <option value="">Seçilmedi</option>
          {Object.entries(statusLabels).map(([status, label]) => (
            <option key={status} value={status}>
              {label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          type="number"
          min="0"
          max={field.numeric_max}
          step="1"
          value={value}
          onChange={(event) =>
            onChange(
              field.code,
              event.target.value === "" ? "" : event.target.valueAsNumber,
            )
          }
        />
      )}
    </div>
  );
}

function sameSelections(first, second) {
  return (
    Object.keys(first).length === Object.keys(second).length &&
    Object.entries(first).every(([code, value]) => second[code] === value)
  );
}

export function SymptomsSection({ patientId, examinationId, onDirtyChange }) {
  const [catalog, setCatalog] = useState(null);
  const [saved, setSaved] = useState({});
  const [draft, setDraft] = useState({});
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [evaluation, setEvaluation] = useState(undefined);
  const [evaluationError, setEvaluationError] = useState("");

  const dirty = !sameSelections(draft, saved);
  const canEvaluate = Object.values(draft).some(
    (value) => value === "mevcut" || value === "yok",
  );

  let outdatedMessage = "";
  if (evaluation && !sameSelections(draft, evaluation.findings)) {
    outdatedMessage = "Semptomlar değişti. Yeniden değerlendirin.";
  } else if (evaluation && !evaluation.current) {
    outdatedMessage = "Önceki değerlendirme güncel değil. Yeniden değerlendirin.";
  }
  useEffect(() => {
    onDirtyChange(dirty);
    return () => onDirtyChange(false);
  }, [dirty, onDirtyChange]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    symptomService
      .getSymptoms(patientId, examinationId, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setCatalog(data.catalog);
        setSaved(data.selections);
        setDraft(data.selections);
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    setEvaluationError("");
    evaluationService
      .getEvaluation(patientId, examinationId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setEvaluation(data);
      })
      .catch((err) => {
        if (!controller.signal.aborted) setEvaluationError(err.message);
      });

    return () => controller.abort();
  }, [patientId, examinationId, retry]);

  const search = searchText(query.trim());
  const fields = catalog ?? [];
  const groups = Object.groupBy(fields, (field) => field.category);
  const selected = fields.filter((field) => Object.hasOwn(draft, field.code));
  const results = search
    ? fields.filter((field) => searchText(field.name).includes(search))
    : [];

  function changeSelection(code, value) {
    setNotice("");
    setError("");
    setDraft((previous) => {
      const next = { ...previous };
      if (value === "") delete next[code];
      else next[code] = value;
      return next;
    });
  }

  async function save(event) {
    event.preventDefault();
    const evaluate = event.nativeEvent.submitter?.value === "evaluate";
    if (saving || (evaluate ? !canEvaluate : !dirty)) return;

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const data = await symptomService.saveSymptoms(
        patientId,
        examinationId,
        draft,
        saved,
      );
      setSaved(data.selections);
      setDraft(data.selections);
      setNotice("Belirtiler kaydedildi.");

      if (evaluate) {
        setEvaluationError("");
        try {
          const result = await evaluationService.evaluateSymptoms(
            patientId,
            examinationId,
            data.selections,
          );
          setEvaluation(result);
          setNotice("Değerlendirme kaydedildi.");
        } catch (err) {
          setEvaluationError(err.message);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card symptoms-card" aria-labelledby="symptoms-heading">
      <h2 id="symptoms-heading">Belirtiler ve bulgular</h2>
      <Alert message={error} />
      <Alert message={notice} type="success" />

      {loading && <p role="status">Belirti listesi yükleniyor…</p>}

      {!loading && !catalog && (
        <button
          className="button"
          type="button"
          onClick={() => setRetry(retry + 1)}
        >
          Yeniden dene
        </button>
      )}

      {catalog && (
        <form onSubmit={save}>
          <fieldset className="symptoms-fields" disabled={saving}>
            <div className="form-field">
              <label htmlFor="symptom-search">Belirti veya bulgu ara</label>
              <input
                id="symptom-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>

            <div className="symptoms-overview">
              <div>
                <h3>Seçilen bulgular ({selected.length})</h3>
                {selected.length > 0 && (
                  <ul className="symptoms-selection">
                    {selected.map((field) => (
                      <li key={field.code}>
                        {field.name}{" "}
                        <strong>
                          {statusLabels[draft[field.code]] ?? draft[field.code]}
                        </strong>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="muted">
                  Boş bırakılan alanlar bilinmiyor olarak ele alınır.
                </p>
              </div>

              <div className="symptoms-actions">
                <button
                  className="button"
                  type="submit"
                  disabled={!dirty || saving}
                >
                  {saving ? "İşleniyor…" : "Belirtileri kaydet"}
                </button>
                <button
                  className="button primary"
                  type="submit"
                  value="evaluate"
                  disabled={!canEvaluate || saving}
                >
                  Değerlendir
                </button>
              </div>
            </div>

            {search ? (
              results.length > 0 ? (
                <div className="form-grid" aria-label="Arama sonuçları">
                  {results.map((field) => (
                    <SymptomField
                      key={field.code}
                      field={field}
                      value={draft[field.code] ?? ""}
                      onChange={changeSelection}
                    />
                  ))}
                </div>
              ) : (
                <p role="status">
                  Aramaya uygun belirti veya bulgu bulunamadı.
                </p>
              )
            ) : (
              Object.entries(groups).map(([category, fields]) => (
                <details key={category} name="symptom-category">
                  <summary>{category}</summary>
                  <div className="form-grid">
                    {fields.map((field) => (
                      <SymptomField
                        key={field.code}
                        field={field}
                        value={draft[field.code] ?? ""}
                        onChange={changeSelection}
                      />
                    ))}
                  </div>
                </details>
              ))
            )}
          </fieldset>
        </form>
      )}

      <EvaluationResult
        evaluation={evaluation}
        outdatedMessage={outdatedMessage}
        error={evaluationError}
      />
    </section>
  );
}