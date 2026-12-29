import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { WORKSPACE_KEY } from "./workspacePreferences";
import * as jobExport from "./jobExport";

localStorage.setItem("userUUID", "test-user");
const App = require("./App").default;

const job = (id, title, extra = {}) => ({
  fullLinkMD5: id, title, fullLink: `https://example.com/${id}`,
  source: "Fixture", createdDate: "12/20/2026", ...extra,
});
const jobs = [
  job("a", "Engineering Manager", { isHighPriority: true }),
  job("b", "Developer", { isHighPriority: true, createdDate: "12/21/2026" }),
  job("c", "Principal Engineer", { applied: true }),
  job("d", "Designer", { interested: false }),
];
const originalFetch = global.fetch;
let desktop = true;

beforeEach(() => {
  localStorage.setItem("jobList", JSON.stringify(jobs));
  localStorage.removeItem("jobPreferences");
  localStorage.removeItem(WORKSPACE_KEY);
  desktop = true;
  window.innerWidth = 1440;
  window.matchMedia = jest.fn().mockImplementation(query => ({
    matches: desktop && query.includes("1200"), media: query,
    addListener: jest.fn(), removeListener: jest.fn(),
    addEventListener: jest.fn(), removeEventListener: jest.fn(),
  }));
  global.fetch = jest.fn(async (_, options) => ({
    ok: true,
    json: async () => options?.method === "PUT" ? JSON.parse(options.body) : { jobs },
  }));
});
afterEach(() => { global.fetch = originalFetch; });

async function ready() {
  render(<App />);
  await waitFor(() => expect(screen.queryByRole("progressbar")).not.toBeInTheDocument());
}

test("desktop saved lists are independently collapsible, resizable and persistent", async () => {
  await ready();
  const saved = screen.getByRole("complementary", { name: "Saved jobs sidebar" });
  expect(within(saved).queryByRole("tabpanel")).not.toBeInTheDocument();
  expect(screen.queryByRole("textbox", { name: "Search listings" })).not.toBeInTheDocument();
  fireEvent.click(within(saved).getByRole("button", { name: "Open High Priority Jobs" }));
  fireEvent.click(screen.getByRole("button", { name: "Expand search and filters" }));
  expect(within(saved).getByText("Engineering Manager")).toBeVisible();
  fireEvent.click(within(saved).getByRole("tab", { name: "Uninterested" }));
  expect(within(saved).getByText("Designer")).toBeVisible();
  expect(within(saved).queryByText("Engineering Manager")).not.toBeInTheDocument();
  const handle = screen.getByRole("separator", { name: "Resize saved jobs sidebar" });
  expect(handle).toHaveAttribute("aria-valuenow", "344");
  fireEvent.keyDown(handle, { key: "End" });
  expect(handle.getAttribute("aria-valuenow")).toBe(handle.getAttribute("aria-valuemax"));
  fireEvent.click(within(saved).getByRole("button", { name: "Collapse saved jobs" }));
  expect(within(saved).queryByRole("tabpanel")).not.toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "Search listings" })).toBeVisible();
  fireEvent.click(within(saved).getByRole("button", { name: "Open High Priority Jobs" }));
  expect(within(saved).getByText("Engineering Manager")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Collapse search and filters" }));
  expect(screen.queryByRole("textbox", { name: "Search listings" })).not.toBeInTheDocument();
  expect(within(saved).getByText("Engineering Manager")).toBeVisible();
  expect(JSON.parse(localStorage.getItem(WORKSPACE_KEY))).toMatchObject({
    savedOpen: true, savedTab: "priority", filtersOpen: false,
  });
});

test("export uses filtered main results or saved ranked jobs, validates count and supports Escape", async () => {
  await ready();
  fireEvent.click(screen.getByRole("button", { name: "Expand search and filters" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Search listings" }), { target: { value: "Principal" } });
  expect(screen.getByRole("status").textContent).toBe("1 of 4 fetched listings shown");
  const main = screen.getByRole("main");
  expect(within(main).queryByText("Engineering Manager")).not.toBeInTheDocument();
  const open = screen.getByRole("button", { name: /Export/i });
  const download = jest.spyOn(jobExport, "downloadJobExport").mockImplementation(() => {});
  fireEvent.click(open);
  const dialog = screen.getByRole("dialog", { name: "Export jobs" });
  expect(within(dialog).getByRole("combobox", { name: "List" })).toHaveTextContent("High Priority Jobs (2)");
  const count = within(dialog).getByRole("spinbutton", { name: "Number of jobs" });
  expect(count).toHaveValue(2);
  fireEvent.change(count, { target: { value: "3" } });
  expect(within(dialog).getByRole("button", { name: "Download" })).toBeDisabled();
  fireEvent.change(count, { target: { value: "1" } });
  expect(within(dialog).getByRole("button", { name: "Download" })).toBeEnabled();
  fireEvent.click(within(dialog).getByRole("button", { name: "Download" }));
  expect(download).toHaveBeenLastCalledWith(expect.objectContaining({ jobs: [expect.objectContaining({ title: jobs[0].title, rank: 1 })], context: expect.objectContaining({ list: "high-priority", listCount: 2, exportedCount: 1 }) }), "markdown");
  fireEvent.click(open);
  fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  fireEvent.click(open);
  fireEvent.mouseDown(screen.getByRole("combobox", { name: "List" }));
  fireEvent.click(screen.getByRole("option", { name: "Main results (1)" }));
  expect(screen.getByRole("spinbutton", { name: "Number of jobs" })).toHaveValue(1);
  expect(screen.getByText("1 of 1 jobs · Markdown · Current list order")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Download" }));
  expect(download).toHaveBeenLastCalledWith(expect.objectContaining({ jobs: [expect.objectContaining({ title: jobs[2].title })], context: expect.objectContaining({ list: "results", filters: expect.objectContaining({ search: "Principal" }) }) }), "markdown");
  fireEvent.click(open);
  fireEvent.click(screen.getByRole("button", { name: "Close export dialog" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  expect(download).toHaveBeenCalledTimes(2);
  download.mockRestore();
});

test("narrow workspace opens both drawers without crowding the results", async () => {
  desktop = false;
  await ready();
  expect(screen.queryByRole("complementary", { name: "Saved jobs sidebar" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Open saved jobs" }));
  const saved = screen.getByRole("dialog", { name: "Saved jobs" });
  expect(within(saved).getByRole("tab", { name: "High Priority" })).toBeVisible();
  fireEvent.click(within(saved).getByRole("button", { name: "Close saved jobs" }));
  await waitFor(() => expect(screen.queryByRole("dialog", { name: "Saved jobs" })).not.toBeInTheDocument());
  fireEvent.click(screen.getByRole("button", { name: "Open search and filters" }));
  const filters = screen.getByRole("dialog", { name: "Search and filters" });
  expect(within(filters).getByRole("textbox", { name: "Search listings" })).toBeVisible();
  fireEvent.keyDown(filters, { key: "Escape" });
  await waitFor(() => expect(screen.queryByRole("dialog", { name: "Search and filters" })).not.toBeInTheDocument());
});

test("export defaults to full Markdown and can copy compact JSON or download CSV", async () => {
  await ready();
  const writeText = jest.fn().mockResolvedValue(undefined);
  const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  const download = jest.spyOn(jobExport, "downloadJobExport").mockImplementation(() => {});
  try {
    fireEvent.click(screen.getByRole("button", { name: /Export/i }));
    const dialog = screen.getByRole("dialog", { name: "Export jobs" });
    expect(within(dialog).getByRole("combobox", { name: "Format" })).toHaveTextContent("Markdown");
    expect(within(dialog).getByRole("combobox", { name: "Detail" })).toHaveTextContent("Full");
    fireEvent.mouseDown(within(dialog).getByRole("combobox", { name: "Format" }));
    fireEvent.click(screen.getByRole("option", { name: "JSON" }));
    fireEvent.mouseDown(within(dialog).getByRole("combobox", { name: "Detail" }));
    fireEvent.click(screen.getByRole("option", { name: "Compact" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Copy" }));
    await waitFor(() => expect(screen.getByText("Copied to clipboard.")).toBeVisible());
    expect(JSON.parse(writeText.mock.calls[0][0]).context).toMatchObject({ detail: "compact", exportedCount: 2 });
    writeText.mockRejectedValueOnce(new Error("denied"));
    fireEvent.click(within(dialog).getByRole("button", { name: "Copy" }));
    await waitFor(() => expect(screen.getByText(/Could not copy/)).toBeVisible());
    fireEvent.mouseDown(within(dialog).getByRole("combobox", { name: "Format" }));
    fireEvent.click(screen.getByRole("option", { name: "CSV" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Download" }));
    expect(download).toHaveBeenCalledWith(expect.objectContaining({ context: expect.objectContaining({ detail: "compact" }) }), "csv");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(window.history.state?.__dwatsonModalHistory).toBeUndefined());
  } finally {
    download.mockRestore();
    if (original) Object.defineProperty(navigator, "clipboard", original);
    else delete navigator.clipboard;
  }
});


test("Back dismisses the mobile saved-jobs drawer without leaving the current URL", async () => {
  desktop = false;
  await waitFor(() => expect(window.history.state?.__dwatsonModalHistory).toBeUndefined());
  const url = window.location.href;
  await ready();
  fireEvent.click(screen.getByRole("button", {name: "Open saved jobs"}));
  expect(screen.getByRole("dialog", {name: "Saved jobs"})).toBeVisible();
  expect(window.history.state?.__dwatsonModalHistory).toBeDefined();
  window.history.back();
  await waitFor(() => expect(screen.queryByRole("dialog", {name: "Saved jobs"})).not.toBeInTheDocument());
  expect(window.location.href).toBe(url);
});
