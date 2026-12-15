import { defaultPreferences, savedJobSections, selectJobs } from "./jobPreferences";

const jobs = [
  { title: "Designer", source: "Himalayas", createdDate: "2025-01-03" },
  { title: "Engineering Manager", source: "Himalayas", createdDate: "2025-01-01" },
  { title: "Developer", source: "NoDesk", createdDate: "2025-01-02", applied: true },
];

test("defaults to the existing relevance terms and applies source queries", () => {
  expect(selectJobs(jobs, defaultPreferences)).toEqual([jobs[1], jobs[2]]);
});

test("clearing a source query broadens the list, and Newest changes the order", () => {
  expect(selectJobs(jobs, { ...defaultPreferences, himalayas: "", sort: "newest" }))
    .toEqual([jobs[0], jobs[2], jobs[1]]);
});

test("saved sections bypass searches and source filters until unmarked", () => {
  const listing = { title: "Designer", source: "Himalayas", location: "Europe" };
  const priority = { ...listing, isHighPriority: true };
  const applied = { ...listing, applied: true };
  const uninterested = { ...listing, isHighPriority: true, applied: true, interested: false };
  const prefs = { ...defaultPreferences, search: "engineering" };
  const matching = { ...priority, title: "Engineering Manager", location: "USA" };
  const matchingApplied = { ...applied, title: "Engineering Manager", location: "USA" };
  const candidates = [listing, priority, applied, uninterested, matching, matchingApplied];
  const selected = selectJobs(candidates, prefs, { includeSaved: true });

  expect(selectJobs(candidates, prefs)).toEqual([matching, matchingApplied]);
  expect(savedJobSections.map(({ matches }) => selected.filter(matches)))
    .toEqual([[matching, priority], [matchingApplied, applied], [uninterested]]);
  expect(selectJobs([{ ...applied, applied: false }], prefs)).toEqual([]);
});
