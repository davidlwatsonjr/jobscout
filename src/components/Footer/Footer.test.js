import { render, screen } from "@testing-library/react";
import Footer from "./Footer";

test("identifies the app and keeps release, privacy and author links", () => {
  render(<Footer />);
  expect(screen.getByText("JobScout")).toBeVisible();
  expect(screen.getByRole("button", { name: "What's New" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/privacy/");
  expect(screen.getByRole("link", { name: "David Watson" })).toHaveAttribute("href", "https://davidlwatsonjr.com");
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
});
