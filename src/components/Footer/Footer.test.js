import { fireEvent, render, screen } from "@testing-library/react";
import Footer from "./Footer";

test("retains the refresh, user identifier and release controls", () => {
  localStorage.setItem("userUUID", "original-uuid");
  render(<Footer />);
  expect(screen.getByRole("textbox")).toHaveValue("original-uuid");
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "updated-uuid" } });
  expect(localStorage.getItem("userUUID")).toBe("updated-uuid");
  expect(screen.getByTitle("Refresh")).toBeVisible();
  expect(screen.getByRole("button", { name: "What's New" })).toBeVisible();
});
