import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import ReleaseInfo from "../../ReleaseInfo";

const linkStyle = { display: "inline-flex", alignItems: "center", minHeight: 44 };

function Footer() {
  return (
    <Stack component="footer" direction={{ xs: "column", sm: "row" }}
      alignItems="center" justifyContent="space-between" columnGap={2}>
      <Stack direction="row" alignItems="center" justifyContent="center" flexWrap="wrap" columnGap={1}>
        <Typography component="span" variant="body2" fontWeight={600}>JobScout</Typography>
        <ReleaseInfo />
      </Stack>
      <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 2.5 }}>
        <Link variant="body2" href="/privacy/" sx={linkStyle}>Privacy Policy</Link>
        <Link variant="body2" href="https://davidlwatsonjr.com" sx={linkStyle}>David Watson</Link>
      </Box>
    </Stack>
  );
}

export default Footer;
