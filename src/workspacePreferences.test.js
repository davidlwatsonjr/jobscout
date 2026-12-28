import { readWorkspace, WORKSPACE_KEY, clampWidth } from "./workspacePreferences";

afterEach(() => localStorage.removeItem(WORKSPACE_KEY));

test("restores valid preferences and safely defaults corrupt or out-of-range values", () => {
  expect(readWorkspace()).toEqual({
    savedOpen: false, filtersOpen: false, savedWidth: 344, savedTab: "priority",
  });
  localStorage.setItem(WORKSPACE_KEY, JSON.stringify({
    savedOpen: false, filtersOpen: false, savedWidth: 1000, savedTab: "uninterested",
  }));
  expect(readWorkspace()).toEqual({
    savedOpen: false, filtersOpen: false, savedWidth: 560, savedTab: "uninterested",
  });
  localStorage.setItem(WORKSPACE_KEY, JSON.stringify({
    savedOpen: "false", filtersOpen: null, savedWidth: "100", savedTab: "unknown",
  }));
  expect(readWorkspace()).toEqual({
    savedOpen: false, filtersOpen: false, savedWidth: 344, savedTab: "priority",
  });
  localStorage.setItem(WORKSPACE_KEY, "not json");
  expect(readWorkspace().savedOpen).toBe(false);
  expect(clampWidth(344, 310)).toBe(310);
});

test("preserves an explicitly open sidebar and saved dimensions", () => {
  localStorage.setItem(WORKSPACE_KEY, JSON.stringify({ savedOpen: true, filtersOpen: true, savedWidth: 410, savedTab: "uninterested" }));
  expect(readWorkspace()).toEqual({ savedOpen: true, filtersOpen: true, savedWidth: 410, savedTab: "uninterested" });
});
