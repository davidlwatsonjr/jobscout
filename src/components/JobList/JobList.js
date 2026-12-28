import CheckBoxIcon from "@mui/icons-material/CheckBox";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import DeleteIcon from "@mui/icons-material/Delete";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import StarIcon from "@mui/icons-material/Star";
import StarOutlineIcon from "@mui/icons-material/StarOutline";
import IconButton from "@mui/material/IconButton";
import Link from "@mui/material/Link";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import PropTypes from "prop-types";

function JobAction({ label, active, color, onClick, children }) {
  return (
    <Tooltip title={label}>
      <IconButton aria-label={label} aria-pressed={Boolean(active)}
        color={active ? color : "default"} onClick={onClick}>
        {children}
      </IconButton>
    </Tooltip>
  );
}

function JobList({ jobList = [], updateJob, compact = false }) {
  const todayDate = new Date().toLocaleDateString();
  return (
    <List disablePadding>
      {jobList.map((job, index) => (
        <ListItem key={job.fullLinkMD5} divider={index < jobList.length - 1}
          sx={{
            display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto",
            gridTemplateAreas: compact ? '"title title" "metadata actions"' : {
              xs: '"title title" "metadata actions"', sm: '"title actions" "metadata actions"',
            },
            px: compact ? 2 : { xs: 1.5, sm: 2 }, py: 1,
            columnGap: 1, rowGap: 0,
          }}>
          <Typography component="div" variant="body1" sx={{ gridArea: "title", minWidth: 0, overflowWrap: "anywhere" }}>
            <Link href={job.fullLink} underline="hover" target="_blank"
              rel="noopener noreferrer" title={job.createdDate} fontWeight={500}>
              {job.title}
            </Link>
            {job.createdDate === todayDate && "🌟"}
          </Typography>
          <Typography component="div" variant="body2" color="text.secondary"
            sx={{ gridArea: "metadata", minWidth: 0, overflowWrap: "anywhere" }}>
            {[
              job.createdDate === "Invalid Date" ? null : job.createdDate,
              new URL(job.fullLink).hostname,
            ].filter(Boolean).join(" - ")}
          </Typography>
          <Stack direction="row" alignItems="center" justifyContent="flex-end" sx={{ gridArea: "actions" }}>
            <JobAction label={job.isHighPriority ? "Unmark as high priority" : "Mark as high priority"}
              active={job.isHighPriority} color="primary"
              onClick={() => updateJob(job, { isHighPriority: !job.isHighPriority })}>
              {job.isHighPriority ? <StarIcon /> : <StarOutlineIcon />}
            </JobAction>
            <JobAction label={job.applied ? "Unmark as applied" : "Mark as applied"}
              active={job.applied} color="primary"
              onClick={() => updateJob(job, { applied: !job.applied })}>
              {job.applied ? <CheckBoxIcon /> : <CheckBoxOutlineBlankIcon />}
            </JobAction>
            <JobAction label={job.interested === false ? "Mark as interested" : "Mark as uninterested"}
              active={job.interested === false} color="default"
              onClick={() => updateJob(job, { interested: job.interested === false })}>
              {job.interested === false ? <DeleteIcon /> : <DeleteOutlineIcon />}
            </JobAction>
          </Stack>
        </ListItem>
      ))}
    </List>
  );
}

JobList.propTypes = {
  jobList: PropTypes.arrayOf(
    PropTypes.shape({
      fullLinkMD5: PropTypes.string,
      fullLink: PropTypes.string,
      title: PropTypes.string,
      createdDate: PropTypes.string,
    }),
  ),
  updateJob: PropTypes.func,
  compact: PropTypes.bool,
};

export default JobList;
