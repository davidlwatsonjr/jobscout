export const MIN_SAVED_WIDTH = 288;
export const MAX_SAVED_WIDTH = 560;
export const DEFAULT_SAVED_WIDTH = 344;
export const FILTER_WIDTH = 320;
export const RAIL_WIDTH = 56;
export const MAIN_MIN_WIDTH = 440;
export const WORKSPACE_KEY = "jobScoutWorkspace";

export const clampWidth = (width, max = MAX_SAVED_WIDTH) =>
  Math.min(max, Math.max(MIN_SAVED_WIDTH, Math.round(width)));

export function readWorkspace() {
  const defaults = { savedOpen: false, filtersOpen: false, savedWidth: DEFAULT_SAVED_WIDTH, savedTab: "priority" };
  try {
    const saved = JSON.parse(localStorage.getItem(WORKSPACE_KEY)) || {};
    return {
      savedOpen: typeof saved.savedOpen === "boolean" ? saved.savedOpen : defaults.savedOpen,
      filtersOpen: typeof saved.filtersOpen === "boolean" ? saved.filtersOpen : defaults.filtersOpen,
      savedWidth: Number.isFinite(saved.savedWidth) ? clampWidth(saved.savedWidth) : defaults.savedWidth,
      savedTab: saved.savedTab === "uninterested" ? "uninterested" : "priority",
    };
  } catch {
    return defaults;
  }
}
