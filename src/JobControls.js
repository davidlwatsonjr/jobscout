import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { defaultPreferences } from "./jobPreferences";
import WorkspaceIdentity from "./WorkspaceIdentity";

export default function JobControls({ preferences, onChange }) {
  const field = (key, label, options = {}) => (
    <TextField
      label={label}
      value={preferences[key]}
      onChange={(event) => onChange({ ...preferences, [key]: event.target.value })}
      size="small"
      fullWidth
      {...options}
    />
  );
  const checkbox = (key, label) => (
    <FormControlLabel label={label} control={
      <Checkbox checked={preferences[key]}
        onChange={(event) => onChange({ ...preferences, [key]: event.target.checked })} />
    } />
  );
  return (
    <Stack spacing={2} sx={{ textAlign: "left" }}>
      <Stack spacing={2} direction="column">
        {field("search", "Search listings", { helperText: "Separate multiple terms with commas" })}
        {field("sort", "Sort by", { select: true, children: [
          <MenuItem key="relevance" value="relevance">Relevance</MenuItem>,
          <MenuItem key="newest" value="newest">Newest</MenuItem>,
        ] })}
      </Stack>
      <Accordion disableGutters>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          Source filters and ranking
        </AccordionSummary>
        <AccordionDetails sx={{ px: 1.5 }}>
          <Stack spacing={2}>
            {field("jobicy", "Jobicy query")}
            {field("himalayas", "Himalayas queries")}
            {field("adzuna", "Adzuna queries")}
            {checkbox("braintrustEngineering", "Show engineering listings from Braintrust only")}
            {checkbox("remoteScope", "Apply U.S. or remote filters to Jobicy, Himalayas, and Adzuna")}
            {field("relevance", "Relevance terms", { multiline: true, helperText: "Comma-separated phrases. Title matches count more." })}
            {field("sideGigs", "Contract and consulting boosts", { helperText: "Clear this field to remove these boosts." })}
            <Button onClick={() => onChange({ ...defaultPreferences })}>Reset defaults</Button>
          </Stack>
        </AccordionDetails>
      </Accordion>
      <WorkspaceIdentity />
    </Stack>
  );
}
