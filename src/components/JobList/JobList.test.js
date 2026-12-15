import { render, screen } from "@testing-library/react";
import JobList from "./JobList";

test("shows the posting date before the source when available", () => {
  render(<JobList jobList={[
    { fullLinkMD5: "dated", title: "Developer", createdDate: "12/14/2026",
      fullLink: "https://weworkremotely.com/jobs/developer" },
    { fullLinkMD5: "undated", title: "Manager",
      fullLink: "https://example.com/jobs/manager" },
  ]} />);

  expect(screen.getByText("12/14/2026 - weworkremotely.com")).toBeInTheDocument();
  expect(screen.getByText("example.com")).toBeInTheDocument();
});
