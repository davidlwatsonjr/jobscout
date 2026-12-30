import { fireEvent, render, screen } from "@testing-library/react";
import WorkspaceIdentity from "./WorkspaceIdentity";

test("retains the user identifier and refresh controls", () => {
  localStorage.setItem("userUUID", "original-uuid");
  render(<WorkspaceIdentity />);
  fireEvent.click(screen.getByRole("button", { name: "Workspace identifier" }));
  const field = screen.getByRole("textbox", { name: "User identifier" });
  expect(field).toHaveValue("original-uuid");
  fireEvent.change(field, { target: { value: "updated-uuid" } });
  expect(localStorage.getItem("userUUID")).toBe("updated-uuid");
  expect(screen.getByRole("button", { name: "Refresh jobs" })).toBeVisible();
});
