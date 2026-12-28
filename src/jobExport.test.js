import { exportRows, jobsToCsv } from "./jobExport";

test("exports all jobs or an exact prefix without changing display order", () => {
  const jobs = [{ title: "Top" }, { title: "Second" }, { title: "Third" }];
  expect(exportRows(jobs, "all", "")).toEqual(jobs);
  expect(exportRows(jobs, "first", "2")).toEqual(jobs.slice(0, 2));
  for (const invalid of ["", "0", "-1", "1.5", "4", "1e0"]) {
    expect(exportRows(jobs, "first", invalid)).toEqual([]);
  }
  expect(exportRows([], "all", "")).toEqual([]);
});

test("CSV preserves rank, pay units, links and multiline Unicode while neutralizing formulas", () => {
  const csv = jobsToCsv([{
    title: 'Lead, "AI" — café', company: " =HYPERLINK(\"bad\")",
    description: "Line 1\nLine 2", fullLink: "https://example.com/1",
    salaryMin: 100, salaryCurrency: "USD", salaryPeriod: "hourly",
    isHighPriority: true, applied: false, userUUID: "private-identifier",
  }, { title: "+SUM(1,2)", description: "\t-1", interested: true }]);
  expect(csv.startsWith("\uFEFF")).toBe(true);
  expect(csv).toContain('"Rank","Title","Company"');
  expect(csv).toContain('"1","Lead, ""AI"" — café","\' =HYPERLINK(""bad"")"');
  expect(csv).toContain('"100","","USD","hourly"');
  expect(csv).toContain('"Line 1\nLine 2"');
  expect(csv).toContain('"https://example.com/1"');
  expect(csv).toContain('"2","\'+SUM(1,2)"');
  expect(csv).toContain('"\'\t-1"');
  expect(csv).not.toContain("private-identifier");
});
