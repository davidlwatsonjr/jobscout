import { useModalBack } from "./useModalBack.js";
import { useEffect, useRef, useState } from "react";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import DownloadIcon from "@mui/icons-material/Download";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import StarOutlineIcon from "@mui/icons-material/StarOutline";
import TuneIcon from "@mui/icons-material/Tune";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import ExportDialog from "./ExportDialog";
import JobControls from "./JobControls";
import Footer from "./components/Footer/Footer";
import JobList from "./components/JobList/JobList";
import {
  clampWidth, FILTER_WIDTH, MAIN_MIN_WIDTH, MIN_SAVED_WIDTH, RAIL_WIDTH,
  readWorkspace, WORKSPACE_KEY,
} from "./workspacePreferences";

const scrollArea = {
  flex: 1, minHeight: 0, overflow: "auto", overscrollBehavior: "contain",
  "&:focus-visible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: -2 },
};
const panel = {
  display: "flex", flexDirection: "column", minHeight: 0, flexShrink: 0,
  bgcolor: "background.paper", backgroundImage: "none",
};
const panelHeader = {
  display: "flex", alignItems: "center", gap: 0.5, minHeight: 56,
  borderBottom: 1, borderColor: "divider", px: 1,
};
const tabs = [
  { id: "priority", label: "High Priority", icon: StarOutlineIcon },
  { id: "uninterested", label: "Uninterested", icon: DeleteOutlineIcon },
];

function PanelButton({ label, children, ...props }) {
  return (
    <Tooltip title={label}>
      <IconButton aria-label={label} {...props}>{children}</IconButton>
    </Tooltip>
  );
}

function SavedPanel({ open, mobile, selected, onSelect, onToggle, priorityJobs, uninterestedJobs, updateJob }) {
  const jobs = selected === "priority" ? priorityJobs : uninterestedJobs;
  const tabFocus = useRef(false);
  const activeTab = useRef(null);
  useEffect(() => {
    if (open && tabFocus.current) {
      activeTab.current?.focus();
      tabFocus.current = false;
    }
  }, [open, selected]);

  return (
    <>
      <Box sx={{ ...panelHeader, justifyContent: open ? "space-between" : "center" }}>
        {open && (
          <Tabs value={selected} onChange={(_, value) => onSelect(value)}
            aria-label="Saved job lists" variant="fullWidth"
            sx={{ flex: 1, minWidth: 0, minHeight: 48,
              "& .MuiTab-root": { minWidth: 0, minHeight: 48, px: 0.5, fontSize: "0.8125rem", textTransform: "none" },
            }}>
            {tabs.map(({ id, label }) => (
              <Tab key={id} id={`saved-tab-${id}`} value={id} label={label}
                aria-controls="saved-list-panel" ref={selected === id ? activeTab : null} />
            ))}
          </Tabs>
        )}
        <PanelButton label={mobile ? "Close saved jobs" : open ? "Collapse saved jobs" : "Expand saved jobs"}
          onClick={onToggle} aria-expanded={mobile ? undefined : open}
          aria-controls={!mobile && open ? "saved-list-panel" : undefined}>
          {mobile ? <CloseIcon /> : open ? <ChevronLeftIcon /> : <ChevronRightIcon />}
        </PanelButton>
      </Box>
      {open ? (
        <Box key={selected} id="saved-list-panel" role="tabpanel" aria-labelledby={`saved-tab-${selected}`}
          tabIndex={0} sx={scrollArea}>
          <Typography variant="body2" color="text.secondary" sx={{ px: 2, pt: 2, pb: 0.5 }}>
            {jobs.length} {jobs.length === 1 ? "job" : "jobs"}
          </Typography>
          {jobs.length ? <JobList jobList={jobs} updateJob={updateJob} compact /> : (
            <Typography variant="body2" color="text.secondary" sx={{ p: 2, pt: 1 }}>
              {selected === "priority" ? "Star jobs to keep them here." : "Jobs you mark as uninterested will appear here."}
            </Typography>
          )}
        </Box>
      ) : (
        <Stack spacing={1.5} alignItems="center" sx={{ pt: 1.5 }}>
          {tabs.map(({ id, label, icon: Icon }) => (
            <PanelButton key={id} label={`Open ${label} Jobs`}
              onClick={() => { tabFocus.current = true; onSelect(id); }}
              color={selected === id ? "primary" : "default"}>
              <Badge badgeContent={id === "priority" ? priorityJobs.length : uninterestedJobs.length}
                color="primary" max={99}><Icon /></Badge>
            </PanelButton>
          ))}
        </Stack>
      )}
    </>
  );
}

function ResizeHandle({ width, max, onChange }) {
  const drag = useRef(null);
  return (
    <Box role="separator" aria-label="Resize saved jobs sidebar" aria-orientation="vertical"
      aria-controls="saved-sidebar" aria-valuemin={MIN_SAVED_WIDTH} aria-valuemax={max}
      aria-valuenow={width} tabIndex={0}
      onPointerDown={(event) => {
        if (event.button !== 0 || drag.current) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { id: event.pointerId, x: event.clientX, width };
        event.currentTarget.focus();
      }}
      onPointerMove={(event) => {
        if (drag.current?.id === event.pointerId) {
          onChange(clampWidth(drag.current.width + event.clientX - drag.current.x, max));
        }
      }}
      onLostPointerCapture={() => { drag.current = null; }}
      onKeyDown={(event) => {
        const target = { ArrowLeft: width - 24, ArrowRight: width + 24, Home: MIN_SAVED_WIDTH, End: max }[event.key];
        if (target === undefined) return;
        event.preventDefault();
        onChange(clampWidth(target, max));
      }}
      sx={{
        width: 12, flexShrink: 0, cursor: "col-resize", touchAction: "none", position: "relative",
        bgcolor: "background.paper",
        "&::before": { content: '""', position: "absolute", top: 0, bottom: 0,
          left: "50%", width: "1px", bgcolor: "divider" },
        "&::after": { content: '""', position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%, -50%)", width: 4, height: 28, borderRadius: 2, bgcolor: "text.disabled" },
        "&:hover::before, &:focus-visible::before, &:active::before": { width: "3px", bgcolor: "primary.main" },
        "&:hover::after, &:focus-visible::after, &:active::after": { bgcolor: "primary.main" },
        "&:focus-visible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: -2 },
      }}
    />
  );
}

function FiltersPanel({ open, mobile, onToggle, preferences, onChange }) {
  return (
    <>
      <Box sx={{ ...panelHeader, justifyContent: open ? "space-between" : "center" }}>
        {open && <Typography component="h2" variant="subtitle1" fontWeight={600} sx={{ pl: 1 }}>Search &amp; filters</Typography>}
        <PanelButton label={mobile ? "Close search and filters" : open ? "Collapse search and filters" : "Expand search and filters"}
          aria-expanded={mobile ? undefined : open} aria-controls={!mobile && open ? "filter-panel" : undefined}
          onClick={onToggle}>
          {mobile ? <CloseIcon /> : open ? <ChevronRightIcon /> : <TuneIcon />}
        </PanelButton>
      </Box>
      {open && <Box id="filter-panel" sx={{ ...scrollArea, p: 2 }} tabIndex={0} role="region" aria-label="Search and filter controls">
        <JobControls preferences={preferences} onChange={onChange} />
      </Box>}
    </>
  );
}

export default function JobWorkspace({
  priorityJobs, uninterestedJobs, appliedJobs, mainJobs, updateJob, preferences,
  onPreferencesChange, total, isLoading,
}) {
  const desktop = useMediaQuery(theme => theme.breakpoints.up("lg"));
  const [layout, setLayout] = useState(readWorkspace);
  const [mobilePanel, setMobilePanel] = useState(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [viewport, setViewport] = useState(() => window.innerWidth);
  const maxWidth = clampWidth(viewport - (layout.filtersOpen ? FILTER_WIDTH : RAIL_WIDTH) - MAIN_MIN_WIDTH - 12);
  const savedWidth = clampWidth(layout.savedWidth, maxWidth);

  useEffect(() => {
    try { localStorage.setItem(WORKSPACE_KEY, JSON.stringify(layout)); }
    catch { /* Keep the current layout usable when storage is unavailable. */ }
  }, [layout]);
  useEffect(() => {
    const resize = () => setViewport(window.innerWidth);
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  useEffect(() => {
    if (desktop) setMobilePanel(null);
  }, [desktop]);

  const selectSavedTab = (savedTab) => setLayout(current => ({ ...current, savedTab, ...(desktop ? { savedOpen: true } : {}) }));
  const toggle = (key) => setLayout(current => ({ ...current, [key]: !current[key] }));
  const closeMobile = () => setMobilePanel(null);
  useModalBack(!desktop && mobilePanel !== null, closeMobile);
  const savedProps = { selected: layout.savedTab, onSelect: selectSavedTab, priorityJobs, uninterestedJobs, updateJob };
  const filterProps = { preferences, onChange: onPreferencesChange };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100vh",
      "@supports (height: 100dvh)": { height: "100dvh" }, overflow: "hidden" }}>
      <Box component="header" sx={{ borderBottom: 1, borderColor: "divider", bgcolor: "background.paper", position: "relative" }}>
        <Stack direction="row" alignItems="center" spacing={{ xs: 0.5, sm: 1.5 }}
          sx={{ px: { xs: 1, sm: 2.5 }, minHeight: 64 }}>
          {!desktop && <PanelButton label="Open saved jobs" onClick={() => setMobilePanel("saved")} aria-haspopup="dialog">
            <StarOutlineIcon />
          </PanelButton>}
          <Box component="img" src={`${process.env.PUBLIC_URL}/icon.svg`} alt=""
            sx={{ width: 32, height: 32, flexShrink: 0, "@media (max-width: 359.95px)": { display: "none" } }} />
          <Typography component="h1" variant="h5" fontWeight={700} sx={{ flex: 1, minWidth: 0, fontSize: { xs: "1.25rem", sm: "1.5rem" } }}>
            JobScout
          </Typography>
          {!desktop && <PanelButton label="Open search and filters" onClick={() => setMobilePanel("filters")} aria-haspopup="dialog">
            <TuneIcon />
          </PanelButton>}
          <Button variant="contained" startIcon={<DownloadIcon />} aria-label="Export jobs" aria-haspopup="dialog"
            onClick={() => setExportOpen(true)} sx={{ whiteSpace: "nowrap", flexShrink: 0 }}>
            Export<Box component="span" sx={{ display: { xs: "none", sm: "inline" }, ml: 0.5 }}>jobs</Box>
          </Button>
        </Stack>
        {isLoading && <LinearProgress aria-label="Loading jobs" sx={{ position: "absolute", bottom: 0, left: 0, right: 0 }} />}
      </Box>
      <Box sx={{ display: "flex", flex: 1, minHeight: 0 }}>
        {desktop && <>
          <Box component="aside" id="saved-sidebar" aria-label="Saved jobs sidebar"
            sx={{ ...panel, width: layout.savedOpen ? savedWidth : RAIL_WIDTH,
              borderRight: layout.savedOpen ? 0 : 1, borderColor: "divider" }}>
            <SavedPanel {...savedProps} open={layout.savedOpen} onToggle={() => toggle("savedOpen")} />
          </Box>
          {layout.savedOpen && <ResizeHandle width={savedWidth} max={maxWidth}
            onChange={savedWidth => setLayout(current => ({ ...current, savedWidth }))} />}
        </>}
        <Box component="main" aria-label="Job results" tabIndex={0} sx={{ ...scrollArea, minWidth: 0 }}>
          <Box sx={{ maxWidth: 960, mx: "auto", px: { xs: 1.5, sm: 3 }, py: 2.5 }}>
            <Stack spacing={0.5} sx={{ mb: 2 }}>
              <Typography component="h2" variant="h5" fontWeight={600}>Job results</Typography>
              <Typography variant="body2" color="text.secondary" role="status">
                {mainJobs.length} of {total} fetched listings shown
              </Typography>
            </Stack>
            {!!appliedJobs.length && <Accordion disableGutters sx={{ mb: 2 }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="applied-jobs" id="applied-heading">
                Applied Jobs ({appliedJobs.length})
              </AccordionSummary>
              <AccordionDetails sx={{ p: 0 }}><JobList jobList={appliedJobs} updateJob={updateJob} /></AccordionDetails>
            </Accordion>}
            <Paper variant="outlined" sx={{ overflow: "hidden", borderRadius: 2 }}>
              {mainJobs.length ? <JobList jobList={mainJobs} updateJob={updateJob} /> : (
                <Typography color="text.secondary" variant="body2" sx={{ p: 3, textAlign: "center" }}>
                  {isLoading ? "Loading jobs…" : "No matching jobs. Check your search and filters."}
                </Typography>
              )}
            </Paper>
            <Box sx={{ mt: 3, textAlign: "center" }}><Footer /></Box>
          </Box>
        </Box>
        {desktop && <Box component="aside" aria-label="Search and filters sidebar"
          sx={{ ...panel, width: layout.filtersOpen ? FILTER_WIDTH : RAIL_WIDTH, borderLeft: 1, borderColor: "divider" }}>
          <FiltersPanel {...filterProps} open={layout.filtersOpen} onToggle={() => toggle("filtersOpen")} />
        </Box>}
      </Box>
      {!desktop && <Drawer anchor="left" open={mobilePanel === "saved"} onClose={closeMobile}
        PaperProps={{ role: "dialog", "aria-label": "Saved jobs", "aria-modal": true,
          sx: { width: "min(calc(100% - 24px), 400px)", ...panel } }}>
        <SavedPanel {...savedProps} open mobile onToggle={closeMobile} />
      </Drawer>}
      {!desktop && <Drawer anchor="right" open={mobilePanel === "filters"} onClose={closeMobile}
        PaperProps={{ role: "dialog", "aria-label": "Search and filters", "aria-modal": true,
          sx: { width: "min(calc(100% - 24px), 360px)", ...panel } }}>
        <FiltersPanel {...filterProps} open mobile onToggle={closeMobile} />
      </Drawer>}
      {exportOpen && <ExportDialog priorityJobs={priorityJobs} mainJobs={mainJobs} preferences={preferences} total={total} onClose={() => setExportOpen(false)} />}
    </Box>
  );
}
