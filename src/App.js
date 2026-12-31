import { useCallback, useEffect, useMemo, useState } from "react";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import JobWorkspace from "./JobWorkspace";
import {
  defaultPreferences,
  savedJobSections,
  selectJobs,
} from "./jobPreferences";
import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";

if (!localStorage.getItem("userUUID")) {
  localStorage.setItem("userUUID", crypto.randomUUID());
}

const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#6fe3bb",
    },
  },
});

const JOBS_API_URL = "https://jobs.davidlwatsonjr.com/jobs";

function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [shouldListReload, setShouldListReload] = useState(false);
  const [jobList, setJobList] = useState(
    localStorage.getItem("jobList")
      ? JSON.parse(localStorage.getItem("jobList"))
      : [],
  );

  const [preferences, setPreferences] = useState(() => {
    try {
      return { ...defaultPreferences, ...JSON.parse(localStorage.getItem("jobPreferences")) };
    } catch {
      return { ...defaultPreferences };
    }
  });
  const listedJobs = useMemo(() => selectJobs(jobList, preferences), [jobList, preferences]);
  const savedJobs = useMemo(
    () => selectJobs(jobList, preferences, { includeSaved: true }),
    [jobList, preferences],
  );
  const mainJobs = listedJobs.filter((job) => job.interested !== false);
  const sections = savedJobSections.map((section) => ({
    ...section,
    jobs: savedJobs.filter(section.matches),
  }));

  const loadList = useCallback(async () => {
    const url = new URL(JOBS_API_URL);
    const pageParams = new URLSearchParams(window.location.search);
    for (const name of ["memoryCacher", "gcStorageCacher"]) {
      if (pageParams.get(name) === "off") url.searchParams.set(name, "off");
    }
    const response = await fetch(url.toString(), {
      ...(url.search ? { cache: "no-store" } : {}),
      headers: { "x-useruuid": localStorage.getItem("userUUID") },
    });
    const { jobs } = await response.json();
    setJobList(jobs);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (shouldListReload && !isLoading) {
      setIsLoading(true);
      setShouldListReload(false);
      loadList();
    }
  }, [shouldListReload, isLoading, loadList]);

  useEffect(() => {
    try {
      localStorage.setItem("jobList", JSON.stringify(jobList));
    } catch {
      // The current list remains usable if the browser's storage is full.
    }
  }, [jobList]);

  useEffect(() => {
    try {
      localStorage.setItem("jobPreferences", JSON.stringify(preferences));
    } catch {
      // The current preferences remain usable for this session.
    }
  }, [preferences]);

  useEffect(() => {
    setShouldListReload(true);
  }, []);

  const updateJobInJobList = (job) => {
    const newJobList = jobList.map((j) =>
      j.fullLinkMD5 === job.fullLinkMD5 ? { ...j, ...job } : j,
    );
    setJobList(newJobList);
  };

  const persistJobProperties = async (job, properties) => {
    const response = await fetch(`${JOBS_API_URL}/${job.fullLinkMD5}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "x-useruuid": localStorage.getItem("userUUID"),
      },
      body: JSON.stringify(properties),
    });
    if (!response.ok) {
      throw new Error("Failed to update job");
    }
    return await response.json();
  };

  const updateJob = async (job, properties) => {
    updateJobInJobList({ ...job, ...properties });
    try {
      const persistedJob = await persistJobProperties(job, properties);
      updateJobInJobList(persistedJob);
    } catch (e) {
      console.error(`Reloading job list because of error ${e}`);
      setShouldListReload(true);
    }
  };

  const jobsFor = (id) => sections.find(section => section.id === id).jobs;

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline enableColorScheme />
      <JobWorkspace
        priorityJobs={jobsFor("priority")}
        uninterestedJobs={jobsFor("uninterested")}
        appliedJobs={jobsFor("applied")}
        mainJobs={mainJobs}
        updateJob={updateJob}
        preferences={preferences}
        onPreferencesChange={setPreferences}
        total={jobList.length}
        isLoading={isLoading}
      />
    </ThemeProvider>
  );
}

export default App;
