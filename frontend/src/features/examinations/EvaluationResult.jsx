import { Alert } from "../../components/common/Alert";

const statusMessages = {
  no_match: "Seçilen semptomlarla eşleşen kural bulunamadı.",
  insufficient: "Bazı kurallar için daha fazla bulgu gerekiyor.",
  out_of_scope: "Bu muayene, kural kümesinin yaş kapsamı dışında.",
};

const dateFormat = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Europe/Istanbul",
});

export function EvaluationResult({ evaluation, outdatedMessage, error }) {
  const items = evaluation?.result.items ?? [];
  const matches = items.filter((item) => item.status === "matched");
  const incomplete = items.filter((item) => item.status === "insufficient");

  return (
    <section className="evaluation-section" aria-labelledby="evaluation-heading">
      <h3 id="evaluation-heading">Sistem Değerlendirmesi</h3>
      <p className="muted">
        Eğitim amaçlı karar desteği. Kesin teşhisi doktor kaydeder.
      </p>
      <Alert message={error} />

      {evaluation === null && <p>Henüz değerlendirme yapılmadı.</p>}

      {evaluation && (
        <>
          <Alert message={outdatedMessage} />
          <p className="muted">
            {outdatedMessage ? "Önceki değerlendirme" : "Değerlendirme"} ·{" "}
            {dateFormat.format(new Date(evaluation.created_at))} · Kural sürümü{" "}
            {evaluation.rule_version}
          </p>

          {statusMessages[evaluation.result.status] && (
            <p role="status">{statusMessages[evaluation.result.status]}</p>
          )}

          {matches.map((item) => (
            <article key={item.code} className="evaluation-match">
              <h4>{item.title}</h4>
              <ul>
                {item.evidence.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
              <p>{item.note}</p>
              <a href={item.source.url} target="_blank" rel="noreferrer">
                {item.source.name}
              </a>
              <span className="muted"> · {item.source.type}</span>
            </article>
          ))}

          {incomplete.length > 0 && (
            <details>
              <summary>Eksik bilgi bulunan kurallar ({incomplete.length})</summary>
              <ul>
                {incomplete.map((item) => (
                  <li key={item.code}>
                    <strong>{item.title}</strong>
                    <div>{item.missing.join(", ")}</div>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </section>
  );
}