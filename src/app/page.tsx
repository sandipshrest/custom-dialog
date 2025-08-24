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
import CustomDialog from "../components/CustomDialog";
import { usePaymentContext } from "@/context/PaymentContext";
import { v4 as uuidv4 } from "uuid";
import { PaymentType, PaymentTypeLabels } from "@/lib/constants/paymentType";

export default function Home() {
  const [open, setOpen] = useState(false);
  const { payments, setPayments, totalPayment } = usePaymentContext();

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    // Create a new payment with a new ID when closing
    setPayments([
      {
        id: uuidv4(),
        method: PaymentType.DEBIT_CARD,
        amount: totalPayment,
        remainingAmount: 0,
        enabledButtons: PaymentTypeLabels,
      },
    ]);
  };

  const completePayment = () => {
    // Make a deep copy of the current payments
    const finalPayments = JSON.parse(JSON.stringify(payments));

    // Log the payments first
    console.log("Payments completed:", finalPayments);

    // Then close the dialog and reset for next use
    setOpen(false);

    // Reset payments after completing
    setTimeout(() => {
      setPayments([
        {
          id: uuidv4(),
          method: PaymentType.DEBIT_CARD,
          amount: totalPayment,
          remainingAmount: 0,
          enabledButtons: PaymentTypeLabels,
        },
      ]);
    }, 100);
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
            and create custom payment dialogs.
          </Typography>

          <Button
            variant="contained"
            color="primary"
            onClick={handleOpen}
            sx={{ mt: 2 }}
          >
            Open Payment Dialog
          </Button>

          {open && (
            <CustomDialog
              open={open}
              onClose={handleClose}
              title="Checkout"
              actions={[
                { label: "Cancel", onClick: handleClose, color: "inherit" },
                {
                  label: "Complete Payment",
                  onClick: completePayment,
                  color: "primary",
                  variant: "contained",
                },
              ]}
            />
          )}
        </Paper>
      </Container>
    </Box>
  );
}
