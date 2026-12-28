// Export the supplied display order rather than independently ranking jobs.
export function exportRows(jobs, mode, count) {
  if (mode === "all") return jobs;
  if (mode !== "first" || !/^\d+$/.test(count)) return [];
  const n = Number(count);
  return Number.isSafeInteger(n) && n >= 1 && n <= jobs.length
    ? jobs.slice(0, n) : [];
}

export function jobSource(job) {
  if (job.source) return job.source;
  try {
    return new URL(job.fullLink).hostname;
  } catch {
    return "";
  }
}

const columns = [
  ["Rank", (_, index) => index + 1],
  ["Title", job => job.title],
  ["Company", job => job.company],
  ["Location", job => job.location],
  ["Source", jobSource],
  ["Posted", job => job.publishedAt || (job.createdDate === "Invalid Date" ? "" : job.createdDate)],
  ["Employment type", job => job.employmentType],
  ["Seniority", job => job.seniority],
  ["Category", job => job.category],
  ["Salary min", job => job.salaryMin],
  ["Salary max", job => job.salaryMax],
  ["Salary currency", job => job.salaryCurrency],
  ["Salary period", job => job.salaryPeriod],
  ["URL", job => job.fullLink],
  ["Description", job => job.description],
  ["High priority", job => job.isHighPriority ? "Yes" : "No"],
  ["Applied", job => job.applied ? "Yes" : "No"],
];

function csvCell(value) {
  let text = value == null ? "" : String(value);
  // Feed text is untrusted. Quoting alone doesn't prevent spreadsheet formulas.
  if (typeof value !== "number" && (/^[\s\uFEFF]*[=+\-@＝＋－＠]/u.test(text) || /^[\t\r\n]/.test(text))) {
    text = "'" + text;
  }
  return '"' + text.replace(/"/g, '""') + '"';
}

export function jobsToCsv(jobs) {
  return "\uFEFF" + [
    columns.map(([label]) => csvCell(label)).join(","),
    ...jobs.map((job, index) => columns.map(([, value]) => csvCell(value(job, index))).join(",")),
  ].join("\r\n") + "\r\n";
}

export function downloadJobCsv(jobs, list) {
  const blob = new Blob([jobsToCsv(jobs)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "jobscout-" + list + "-" + new Date().toISOString().slice(0, 10) + ".csv";
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
