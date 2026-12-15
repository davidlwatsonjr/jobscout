import { defaultPreferences, selectJobs } from "./jobPreferences";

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
