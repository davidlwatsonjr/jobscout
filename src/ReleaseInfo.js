import { useModalBack } from "./useModalBack.js";
import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

const groups = [["feature", "New features"], ["improvement", "Improvements"], ["fix", "Fixes"]];
const text = (v, max) => typeof v === "string" && v.length > 0 && v.length <= max;
const valid = (v) => v && /^\d+\.\d+\.\d+$/.test(v.version) && /^[a-f0-9]{40}$/.test(v.build);
const isNote = (n) => n && groups.some(([type]) => n.type === type) && text(n.summary, 240);
const isEntry = (e) => e && /^\d+\.\d+\.\d+$/.test(e.version) && /^\d{4}-\d{2}-\d{2}$/.test(e.date) && Array.isArray(e.notes) && e.notes.every(isNote);
const isRoadmap = (r) => r && text(r.title, 80) && text(r.summary, 240) && ["planned", "in-development"].includes(r.status);
function runningRelease() {
  try {
    const value = JSON.parse(process.env.REACT_APP_RELEASE || "null");
    return valid(value) ? value : null;
  } catch {
    return null;
  }
}
export function UpdateNotice({ version, onUpdate, onHistory, onLater }) {
  const action = { minHeight: 44, minWidth: 88, whiteSpace: "nowrap" };
  return <Paper component="aside" aria-label="App update" elevation={8}
    sx={{ position: "fixed", bottom: "max(12px, env(safe-area-inset-bottom))", right: "max(12px, env(safe-area-inset-right))",
      left: { xs: "max(12px, env(safe-area-inset-left))", sm: "auto" }, width: { xs: "auto", sm: 360 }, zIndex: theme => theme.zIndex.modal + 1,
      p: 2, display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)", gap: 1.5, textAlign: "left",
      boxSizing: "border-box", border: 1, borderColor: "divider", borderRadius: 4,
      "@media (prefers-reduced-motion: no-preference)": { animation: "release-notice-in .25s ease-out" },
      "@keyframes release-notice-in": { from: { opacity: 0, transform: "translateY(12px)" } } }}>
    <Box aria-hidden="true" sx={{ display: "grid", placeItems: "center", width: 40, height: 40, borderRadius: 3,
      bgcolor: "action.selected", color: "primary.main" }}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M5 21h14a2 2 0 0 0 2-2v-4M3 15v4a2 2 0 0 0 2 2"/></svg>
    </Box>
    <Box>
      <Box role="status">
        <Typography variant="subtitle1" component="strong" display="block" fontWeight={700} lineHeight={1.4}>Update available</Typography>
        <Typography variant="body2" color="text.secondary">Refresh when you’re ready.</Typography>
      </Box>
      <Typography variant="body2" component="div" color="text.secondary">v{version} ·
        <Button size="small" aria-haspopup="dialog" onClick={onHistory}
          sx={{ minHeight: 44, minWidth: 0, my: -1, px: 0.5, textTransform: "none", textDecoration: "underline", "&:hover": { textDecoration: "underline" } }}>What's New</Button>
      </Typography>
    </Box>
    <Stack direction="row" gap={1} flexWrap="wrap" justifyContent="flex-end" gridColumn="1 / -1">
      <Button variant="outlined" color="inherit" sx={action} onClick={onLater}>Later</Button>
      <Button variant="contained" sx={action} onClick={onUpdate}>Update now</Button>
    </Stack>
  </Paper>;
}
export default function ReleaseInfo({ release = runningRelease() }) {
  const [latest, setLatest] = useState(null);
  const [dismissed, setDismissed] = useState("");
  const [selected, setSelected] = useState(null);
  useModalBack(selected !== null, () => setSelected(null));
  const [pending, setPending] = useState(false);
  const version = release?.version, build = release?.build;
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !version || !build) return;
    let alive = true, checking = false;
    const check = async () => {
      if (checking || !navigator.onLine || document.hidden) return;
      checking = true;
      try {
        const response = await fetch(new URL("/version.json?check=" + Date.now(), window.location.origin), {
          cache: "no-store", signal: AbortSignal.timeout(8000),
        });
        if (!response.ok) return;
        const value = await response.json();
        if (alive && valid(value)) setLatest(value.version === version && value.build === build ? null : value);
      } catch {
        // Retain the running app and retry on focus or reconnect.
      } finally {
        checking = false;
      }
    };
    void check();
    const timer = window.setInterval(check, 60000);
    window.addEventListener("focus", check);
    window.addEventListener("online", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      alive = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", check);
      window.removeEventListener("online", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [version, build]);
  const open = (value, next = false) => { setSelected(value || {}); setPending(next); };
  const history = Array.isArray(selected?.history) ? selected.history.filter(isEntry).slice(0, 50) : [];
  const entries = pending ? history.filter(e => e.version === selected.version) : history;
  const roadmap = Array.isArray(selected?.roadmap) ? selected.roadmap.filter(isRoadmap).slice(0, 25) : [];
  return (
    <>
      <Stack direction="row" justifyContent="center" spacing={1} alignItems="center" flexWrap="wrap">
        {release && <Typography component="span" variant="caption" data-build={build} data-release={version}>v{version} · {build.slice(0, 7)}</Typography>}
        <Button size="small" color="inherit" aria-haspopup="dialog" onClick={() => open(release)}>What's New</Button>
      </Stack>
      {latest && latest.build !== dismissed && <UpdateNotice version={latest.version}
        onUpdate={() => window.location.reload()} onHistory={() => open(latest, true)}
        onLater={() => setDismissed(latest.build)} />}
      <Dialog open={selected !== null} onClose={() => setSelected(null)} fullWidth maxWidth="sm" aria-labelledby="release-info-title">
        <DialogTitle id="release-info-title" sx={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:1}}>
          {pending ? "What’s new in v" + selected?.version : "What's New"}
          <IconButton aria-label="Close release history" onClick={() => setSelected(null)} sx={{width:44,height:44,flexShrink:0}}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {entries.length === 0 && <Typography>No release notes are available for this build.</Typography>}
          {entries.map((entry) => (
            <Box key={entry.version} component="section" sx={{py:2,borderBottom:1,borderColor:"divider"}}>
              <Typography variant="h6" component="h3">v{entry.version}{!pending && entry.version === version ? " · Current version" : ""}</Typography>
              <Typography variant="caption" component="time" dateTime={entry.date}>{entry.date}</Typography>
              {entry.notes.length === 0 ? <Typography>Maintenance release.</Typography> : groups.map(([type, label]) => {
                const notes = entry.notes.filter(n => n.type === type);
                return notes.length > 0 ? <Box key={type}><Typography component="h4" fontWeight={600} mt={1}>{label}</Typography><ul>{notes.map((n,i) => <li key={i}>{n.summary}</li>)}</ul></Box> : null;
              })}
            </Box>
          ))}
          {!pending && <Box component="section" sx={{pt:2}}>
            <Typography variant="h6" component="h3">Coming Soon</Typography>
            {roadmap.length === 0 ? <Typography>No public roadmap items announced yet.</Typography> : roadmap.map((item,i) => (
              <Box key={i} component="article" sx={{py:1,borderBottom:1,borderColor:"divider"}}>
                <Typography component="h4" fontWeight={600}>{item.title}</Typography>
                <Typography variant="caption">{item.status === "in-development" ? "In development" : "Planned"}</Typography>
                <Typography>{item.summary}</Typography>
              </Box>
            ))}
            {roadmap.length > 0 && <Typography variant="caption">Plans may change.</Typography>}
          </Box>}
        </DialogContent>
        <DialogActions sx={{px:3,py:1.5}}><Button variant="contained" sx={{minHeight:44}} onClick={() => setSelected(null)}>Close</Button></DialogActions>
      </Dialog>
    </>
  );
}
