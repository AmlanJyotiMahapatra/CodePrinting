import React from "react";
import { Box, Typography } from "@mui/material";

const Footer = () => {
    return (
        <Box
            component="footer"
            sx={{
                position: "fixed",
                bottom: 0,
                left: 0,
                width: "100%",
                bgcolor: "#1e1e2f", // dark like sidebar
                color: "white",
                py: 1,
                textAlign: "center",
                zIndex: 1201,
            }}
        >
            <Typography variant="body2">
                © {new Date().getFullYear()} Cognivox Solutions | All Rights Reserved
            </Typography>
        </Box>


    );
};

export default Footer;
