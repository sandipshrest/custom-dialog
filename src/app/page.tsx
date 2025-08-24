"use client";

import { useState } from "react";
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  AppBar,
  Toolbar,
} from "@mui/material";
import CustomDialog from "./components/CustomDialog";

export default function Home() {
  const [open, setOpen] = useState(false);

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Custom Dialog Demo
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Paper elevation={3} sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="h4" gutterBottom>
            Material UI with Next.js
          </Typography>

          <Typography variant="body1" paragraph>
            This is a simple demo showing how to use Material UI with Next.js
            and create custom dialogs.
          </Typography>

          <Button
            variant="contained"
            color="primary"
            onClick={handleOpen}
            sx={{ mt: 2 }}
          >
            Open Dialog
          </Button>

          <CustomDialog
            open={open}
            onClose={handleClose}
            title="Sample Dialog"
            content="This is a custom dialog created with Material UI components."
            actions={[
              { label: "Cancel", onClick: handleClose, color: "inherit" },
              {
                label: "Confirm",
                onClick: handleClose,
                color: "primary",
                variant: "contained",
              },
            ]}
          />
        </Paper>
      </Container>
    </Box>
  );
}
