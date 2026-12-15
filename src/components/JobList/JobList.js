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
import ListItemText from "@mui/material/ListItemText";
import PropTypes from "prop-types";

function JobList({ jobList, updateJob }) {
  const todayDate = new Date().toLocaleDateString();
  return (
    <List>
      {jobList?.map?.((job) => (
        <ListItem key={job.fullLinkMD5}>
          <ListItemText
            primary={
              <>
                <Link
                  href={job.fullLink}
                  underline="hover"
                  target="_blank"
                  rel="noopener noreferrer"
                  title={job.createdDate}
                >
                  {job.title}
                </Link>
                {job.createdDate === todayDate && "🌟"}
              </>
            }
            secondary={[
              job.createdDate === "Invalid Date" ? null : job.createdDate,
              new URL(job.fullLink).hostname,
            ].filter(Boolean).join(" - ")}
          />
          {!job.isHighPriority ? (
            <IconButton
              title="Mark as high priority"
              onClick={() => updateJob(job, { isHighPriority: true })}
            >
              <StarOutlineIcon />
            </IconButton>
          ) : (
            <IconButton
              title="Unmark as high priority"
              onClick={() => updateJob(job, { isHighPriority: false })}
            >
              <StarIcon />
            </IconButton>
          )}
          {!job.applied ? (
            <IconButton
              title="Mark as applied"
              onClick={() => updateJob(job, { applied: true })}
            >
              <CheckBoxOutlineBlankIcon />
            </IconButton>
          ) : (
            <IconButton
              title="Unmark as applied"
              onClick={() => updateJob(job, { applied: false })}
            >
              <CheckBoxIcon />
            </IconButton>
          )}
          {job.interested !== false ? (
            <IconButton
              title="Mark as uninterested"
              onClick={() => updateJob(job, { interested: false })}
            >
              <DeleteOutlineIcon />
            </IconButton>
          ) : (
            <IconButton
              title="Mark as interested"
              onClick={() => updateJob(job, { interested: true })}
            >
              <DeleteIcon />
            </IconButton>
          )}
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
};

export default JobList;
