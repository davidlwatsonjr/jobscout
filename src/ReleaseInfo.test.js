import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ReleaseInfo from "./ReleaseInfo";

test("shows the running release and curated roadmap without navigation", async () => {
  const release = {version:"0.2.0", build:"a".repeat(40),history:[
    {version:"0.2.0",date:"2026-12-26",notes:[{type:"feature",summary:"See new releases."}]},
    {version:"0.1.0",date:"2026-12-25",notes:[]},
  ],roadmap:[{title:"New feature",summary:"A planned improvement.",status:"planned"}]};
  render(<ReleaseInfo release={release} />);
  expect(screen.getByText("v0.2.0 · aaaaaaa")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button",{name:"What's New"}));
  expect(screen.getByRole("dialog",{name:"What's New"})).toBeVisible();
  expect(screen.getByText("See new releases.")).toBeVisible();
  expect(screen.getByText("Maintenance release.")).toBeVisible();
  expect(screen.getByRole("heading",{name:"Coming Soon"})).toBeVisible();
  expect(screen.getByText("A planned improvement.")).toBeVisible();
  fireEvent.click(screen.getByRole("button",{name:"Close",exact:true}));
  await waitFor(()=>expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
});

test("offers an accessible close icon in addition to the footer action", async () => {
  render(<ReleaseInfo release={{version:"0.2.0",build:"a".repeat(40)}} />);
  const opener=screen.getByRole("button",{name:"What's New"});
  fireEvent.click(opener);
  expect(screen.getByRole("button",{name:"Close",exact:true})).toBeVisible();
  fireEvent.click(screen.getByRole("button",{name:"Close release history",exact:true}));
  await waitFor(()=>expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
});
