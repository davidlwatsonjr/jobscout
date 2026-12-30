import RefreshIcon from "@mui/icons-material/Refresh";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

export default function WorkspaceIdentity() {
  return (
    <Accordion disableGutters>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>Workspace identifier</AccordionSummary>
      <AccordionDetails sx={{ px: 1.5 }}>
        <Stack spacing={2}>
          <TextField
            label="User identifier"
            size="small"
            fullWidth
            defaultValue={localStorage.getItem("userUUID")}
            onChange={(event) => localStorage.setItem("userUUID", event.target.value)}
            helperText="Links your high-priority, applied and uninterested jobs. Use the same identifier on another device to see them there, and keep it private."
          />
          <Button startIcon={<RefreshIcon />} onClick={() => window.location.reload()}>Refresh jobs</Button>
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}
