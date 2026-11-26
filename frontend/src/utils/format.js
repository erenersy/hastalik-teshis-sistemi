export function formatDate(value) {
  return new Intl.DateTimeFormat("tr-TR").format(new Date(`${value}T12:00:00`));
}
export function localToday() {
  const date = new Date();
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
export function initials(first, last) {
  return `${first?.[0] || ""}${last?.[0] || ""}`.toLocaleUpperCase("tr-TR");
}
