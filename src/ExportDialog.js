import { useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import DownloadIcon from "@mui/icons-material/Download";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormLabel from "@mui/material/FormLabel";
import IconButton from "@mui/material/IconButton";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { downloadJobCsv, exportRows } from "./jobExport";

export default function ExportDialog({ priorityJobs, mainJobs, onClose }) {
  const [list, setList] = useState(priorityJobs.length ? "priority" : "results");
  const [mode, setMode] = useState("all");
  const [count, setCount] = useState("10");
  const [error, setError] = useState(false);
  const jobs = list === "priority" ? priorityJobs : mainJobs;
  const rows = exportRows(jobs, mode, count);
  const invalid = mode === "first" && rows.length === 0;

  function handleExport(event) {
    event.preventDefault();
    if (!rows.length) return;
    try {
      downloadJobCsv(rows, list === "priority" ? "high-priority" : "results");
      onClose();
    } catch {
      setError(true);
    }
  }

  return (
    <Dialog open onClose={onClose} aria-labelledby="export-title" fullWidth maxWidth="xs"
      PaperProps={{ component: "form", onSubmit: handleExport,
        sx: { m: { xs: 2, sm: 4 }, width: { xs: "calc(100% - 32px)", sm: "calc(100% - 64px)" },
          maxHeight: { xs: "calc(100% - 32px)", sm: "calc(100% - 64px)" } },
      }}>
      <DialogTitle id="export-title" sx={{ pr: 7 }}>Export jobs</DialogTitle>
      <IconButton aria-label="Close export dialog" onClick={onClose}
        sx={{ position: "absolute", right: 8, top: 8 }}>
        <CloseIcon />
      </IconButton>
      <DialogContent dividers>
        <Stack spacing={2.5}>
          <FormControl>
            <FormLabel id="export-list-label">List</FormLabel>
            <RadioGroup aria-labelledby="export-list-label" value={list}
              onChange={(event) => {
                setList(event.target.value);
                const length = event.target.value === "priority" ? priorityJobs.length : mainJobs.length;
                setCount(String(Math.min(10, Math.max(1, length))));
              }}>
              <FormControlLabel value="priority" control={<Radio />}
                label={`High Priority Jobs (${priorityJobs.length})`} />
              <FormControlLabel value="results" control={<Radio />}
                label={`Main results (${mainJobs.length})`} />
            </RadioGroup>
          </FormControl>
          <FormControl>
            <FormLabel id="export-amount-label">Amount</FormLabel>
            <RadioGroup aria-labelledby="export-amount-label" value={mode}
              onChange={(event) => {
                setMode(event.target.value);
                if (event.target.value === "first") setCount(String(Math.min(10, Math.max(1, jobs.length))));
              }}>
              <FormControlLabel value="all" control={<Radio />} label="All jobs" />
              <FormControlLabel value="first" control={<Radio />} label="First N jobs" disabled={!jobs.length} />
            </RadioGroup>
          </FormControl>
          {mode === "first" && (
            <TextField label="Number of jobs" size="small" value={count}
              inputProps={{ inputMode: "numeric", pattern: "[0-9]*" }}
              onChange={(event) => setCount(event.target.value)} error={invalid}
              helperText={jobs.length ? `Enter 1–${jobs.length}.` : "This list is empty."}
              fullWidth />
          )}
          <Typography variant="body2" color="text.secondary" role="status">
            {rows.length ? `${rows.length} of ${jobs.length} jobs · CSV · Current list order`
              : jobs.length ? "Choose a valid number of jobs." : "No jobs to export from this list."}
          </Typography>
          {error && <Alert severity="error">The download could not start. Please try again.</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 1.5 }}>
        <Button onClick={onClose} color="inherit">Cancel</Button>
        <Button variant="contained" type="submit" startIcon={<DownloadIcon />} disabled={!rows.length} sx={{ whiteSpace: "nowrap" }}>
          Export CSV
        </Button>
      </DialogActions>
    </Dialog>
  );
}
