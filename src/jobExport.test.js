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

test("full and compact exports preserve rank, context and available metadata across formats", () => {
  const { createJobExport, serializeJobExport } = require("./jobExport");
  const { defaultPreferences, jobRanking } = require("./jobPreferences");
  const job = { title: "Engineering Manager", employer: { name: "Example" },
    locations: [{ location: "Remote US" }], description: "<p>Lead &amp; coach.</p><ul><li>Build teams</li></ul><script>private</script>" + "x".repeat(600),
    sourceId: "123", hourly_budget_minimum_usd: 100, skills: [{ name: "React" }],
    fullLink: "https://example.com/job", updatedAt: "2026-12-28", userUUID: "secret",
    notified: "private", isHighPriority: true };
  const options = { list: "high-priority", listCount: 4, fetchedCount: 10, preferences: { ...defaultPreferences, search: "manager" } };
  const full = createJobExport([job], options);
  expect(full.context).toMatchObject({ listCount: 4, exportedCount: 1, filters: { search: "manager" } });
  expect(full.jobs[0]).toMatchObject({ rank: 1, company: "Example", location: "Remote US", salaryMin: 100, salaryCurrency: "USD",
    salaryPeriod: "hourly", score: jobRanking(job, options.preferences).score, skills: ["React"], sourceId: "123" });
  expect(full.jobs[0].description).toContain("Lead & coach.\n\n• Build teams");
  expect(full.jobs[0].description).not.toContain("private");
  expect(JSON.parse(serializeJobExport(full, "json"))).toEqual(full);
  for (const format of ["markdown", "csv", "json"]) {
    const output = serializeJobExport(full, format);
    expect(output).toContain("Engineering Manager");
    expect(output).toContain("manager");
    expect(output).not.toContain("secret");
    expect(output).not.toContain("notified");
    expect(output).toContain("x".repeat(600));
  }
  const compact = createJobExport([job], { ...options, detail: "compact" });
  expect(compact.jobs[0].description.length).toBeLessThanOrEqual(501);
  expect(compact.jobs[0].descriptionStatus).toMatch(/Compact excerpt/);
  expect(compact.jobs[0]).not.toHaveProperty("sourceId");
  expect(createJobExport([{ title: "Unknown" }]).jobs[0].descriptionStatus).toBe("Not supplied");
});

test("description HTML is decoded and non-content elements are ignored", () => {
  const { readableDescription } = require("./jobExport");
  expect(readableDescription("<p>First &amp; second<br>Next</p><style>body{}</style><img src=x onerror=alert(1)><script>bad</script>")).toBe("First & second\nNext");
  expect(readableDescription("Pay < 100 &gt; 50")).toBe("Pay < 100 > 50");
});
