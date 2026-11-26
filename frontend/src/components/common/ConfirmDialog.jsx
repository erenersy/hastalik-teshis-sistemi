import { useEffect, useRef } from "react";

export function ConfirmDialog({
  open,
  title,
  children,
  busy,
  onConfirm,
  onCancel,
}) {
  const ref = useRef(null);
  useEffect(() => {
    if (open && !ref.current.open) ref.current.showModal();
    else if (!open && ref.current.open) ref.current.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="confirm-dialog"
      aria-labelledby="confirm-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
    >
      <h2 id="confirm-title">{title}</h2>
      {children}
      <div className="actions">
        <button
          className="button secondary"
          autoFocus
          disabled={busy}
          onClick={onCancel}
        >
          Vazgeç
        </button>
        <button className="button danger" disabled={busy} onClick={onConfirm}>
          {busy ? "Siliniyor…" : "Kaydı sil"}
        </button>
      </div>
    </dialog>
  );
}
