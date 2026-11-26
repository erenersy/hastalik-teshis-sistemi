export function Alert({ message, type = "error" }) {
  if (!message) return null;
  return (
    <div
      className={`alert ${type}`}
      role={type === "error" ? "alert" : "status"}
    >
      {message}
    </div>
  );
}
