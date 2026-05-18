export function formatCurrency(value) {
  return `฿${Math.round(value).toLocaleString("th-TH")}`;
}

export function formatPercent(value) {
  return `${value.toFixed(1)}%`;
}

export function formatDateTime(value) {
  return new Date(value).toLocaleString("th-TH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
