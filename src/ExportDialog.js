import { useModalBack } from "./useModalBack.js";
import { useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import MenuItem from "@mui/material/MenuItem";
import DownloadIcon from "@mui/icons-material/Download";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { createJobExport, downloadJobExport, exportFormats, exportRows, serializeJobExport } from "./jobExport";

export default function ExportDialog({ priorityJobs, mainJobs, preferences, total, onClose }) {
  useModalBack(true, onClose);
  const [list, setList] = useState(priorityJobs.length ? "priority" : "results");
  const [count, setCount] = useState(() => String(priorityJobs.length || mainJobs.length));
  const [format, setFormat] = useState("markdown");
  const [detail, setDetail] = useState("full");
  const [feedback, setFeedback] = useState(null);
  const [copying, setCopying] = useState(false);
  const jobs = list === "priority" ? priorityJobs : mainJobs;
  const rows = exportRows(jobs, "first", count);
  const invalid = jobs.length > 0 && rows.length === 0;

  const data = () => createJobExport(rows, { list: list === "priority" ? "high-priority" : "results",
    detail, preferences, listCount: jobs.length, fetchedCount: total });
  async function handleCopy() {
    if (!rows.length || copying) return;
    setFeedback(null);
    setCopying(true);
    try {
      await navigator.clipboard.writeText(serializeJobExport(data(), format).replace(/^\uFEFF/, ""));
      setFeedback({ severity: "success", message: "Copied to clipboard." });
    } catch {
      setFeedback({ severity: "error", message: "Could not copy. Check clipboard permissions or download instead." });
    } finally { setCopying(false); }
  }

  function handleExport(event) {
    event.preventDefault();
    if (!rows.length) return;
    try {
      downloadJobExport(data(), format);
      onClose();
    } catch {
      setFeedback({ severity: "error", message: "The download could not start. Please try again." });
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
        sx={{ position: "absolute", right: 8, top: 8, width: 44, height: 44 }}>
        <CloseIcon />
      </IconButton>
      <DialogContent dividers>
        <Stack spacing={2.5}>
          <TextField select fullWidth size="small" label="List" value={list}
            onChange={event => {
              setFeedback(null);
              setList(event.target.value);
              setCount(String(event.target.value === "priority" ? priorityJobs.length : mainJobs.length));
            }}>
            <MenuItem value="priority">High Priority Jobs ({priorityJobs.length})</MenuItem>
            <MenuItem value="results">Main results ({mainJobs.length})</MenuItem>
          </TextField>
          <TextField label="Number of jobs" type="number" size="small" value={count}
            inputProps={{ inputMode: "numeric", min: 1, max: jobs.length, step: 1 }} disabled={!jobs.length}
            onChange={event => { setFeedback(null); setCount(event.target.value); }} error={invalid}
            helperText={jobs.length ? `Choose 1–${jobs.length} in the current list order.` : "This list is empty."}
            fullWidth />
          <Stack direction="row" spacing={2} sx={{ "@media (max-width: 359px)": { flexDirection: "column", gap: 2, "& > :not(style) + :not(style)": { ml: 0 } } }}>
            <TextField select fullWidth size="small" label="Format" value={format}
              onChange={event => { setFormat(event.target.value); setFeedback(null); }}>
              {Object.entries(exportFormats).map(([id, value]) => <MenuItem key={id} value={id}>{value.label}</MenuItem>)}
            </TextField>
            <TextField select fullWidth size="small" label="Detail" value={detail}
              onChange={event => { setDetail(event.target.value); setFeedback(null); }}>
              <MenuItem value="full">Full</MenuItem>
              <MenuItem value="compact">Compact</MenuItem>
            </TextField>
          </Stack>
          <Typography variant="body2" color="text.secondary">
            {detail === "full" ? "Includes all available listing details and provider descriptions." : "Core listing details and up to 500 characters of each description."}
          </Typography>
          <Typography variant="body2" color="text.secondary" role="status">
            {rows.length ? `${rows.length} of ${jobs.length} jobs · ${exportFormats[format].label} · Current list order`
              : jobs.length ? "Choose a valid number of jobs." : "No jobs to export from this list."}
          </Typography>
          {feedback && <Alert severity={feedback.severity}>{feedback.message}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions disableSpacing sx={{ px: { xs: 2, sm: 3 }, py: 1.5, gap: 1, flexWrap: "wrap", "@media (max-width: 359px)": { gap: 0.5, "& .MuiButton-root": { px: 0.75 }, "& .MuiButton-startIcon": { display: "none" } } }}>
        <Button onClick={onClose} color="inherit" sx={{ minHeight: 44 }}>Cancel</Button>
        <Button variant="outlined" startIcon={<ContentCopyIcon />} onClick={handleCopy}
          disabled={!rows.length || copying} sx={{ whiteSpace: "nowrap", minHeight: 44 }}>Copy</Button>
        <Button variant="contained" type="submit" startIcon={<DownloadIcon />} disabled={!rows.length} sx={{ whiteSpace: "nowrap", minHeight: 44 }}>
          Download
        </Button>
      </DialogActions>
    </Dialog>
  );
}
