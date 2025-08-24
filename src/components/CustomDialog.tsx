import { PaymentType, PaymentTypeLabels } from "@/lib/constants/paymentType";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  ButtonProps,
  ButtonGroup,
  Input,
  TextField,
  Typography,
  Box,
  Divider,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useCallback } from "react";
import { usePaymentContext } from "@/context/PaymentContext";

type DialogAction = {
  label: string;
  onClick: () => void;
  color?: ButtonProps["color"];
  variant?: ButtonProps["variant"];
};

interface CustomDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  actions: DialogAction[];
}

export default function CustomDialog({
  open,
  onClose,
  title,
  actions,
}: CustomDialogProps) {
  const {
    totalPayment,
    payments,
    remainingTotal,
    handleAddPayment,
    updatePaymentMethod,
    updatePaymentAmount,
    formatCurrency,
  } = usePaymentContext();

  const handleAmountChange = useCallback(
    (id: string, value: string) => {
      const amount = parseFloat(value) || 0;
      updatePaymentAmount(id, amount);
    },
    [updatePaymentAmount]
  );

  console.log("Rendering CustomDialog with payments:", payments);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="dialog-title"
      aria-describedby="dialog-description"
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle id="dialog-title">{title}</DialogTitle>
      <DialogContent>
        <Box sx={{ mt: 2, mb: 3 }}>
          <DialogContentText
            sx={{
              mb: 2,
              color: "text.primary",
              fontWeight: 600,
              fontSize: "1.1rem",
            }}
          >
            Payment receipt total: ${formatCurrency(totalPayment)}
          </DialogContentText>

          {/* <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Remaining: ${formatCurrency(remainingTotal)}
            </Typography>
          </Box> */}
          <Divider sx={{ mb: 2 }} />
        </Box>

        {payments?.map((payment, index) => (
          <Box key={payment.id} sx={{ mb: 3 }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Payment #{index + 1}
            </Typography>

            <ButtonGroup
              fullWidth
              size="small"
              color="primary"
              sx={{ mb: 1.5 }}
            >
              {PaymentTypeLabels?.map(({ label, value }) => (
                <Button
                  key={value}
                  variant={value === payment.method ? "contained" : "outlined"}
                  onClick={() => updatePaymentMethod(payment.id, value, index)}
                  disabled={!payment.enabledButtons?.some(
                    (btn) => btn.value === value
                  )}
                >
                  {label}
                </Button>
              ))}
            </ButtonGroup>

            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <TextField
                label="Amount"
                type="number"
                size="small"
                fullWidth
                value={
                  payment.method === PaymentType.CASH
                    ? Math.round(payment.amount)
                    : payment.amount
                }
                onChange={(e) => handleAmountChange(payment.id, e.target.value)}
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 0.5 }}>$</Typography>,
                }}
              />
              <Typography variant="body2" sx={{ minWidth: 150 }}>
                Remaining: ${formatCurrency(payment.remainingAmount ?? 0)}
              </Typography>
            </Box>
          </Box>
        ))}

        <Button
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={handleAddPayment}
          disabled={remainingTotal <= 0}
          fullWidth
          sx={{ mt: 1 }}
        >
          Add Payment Method
        </Button>
      </DialogContent>

      <DialogActions>
        {actions.map((action, index) => (
          <Button
            key={index}
            onClick={action.onClick}
            color={action.color || "primary"}
            variant={action.variant || "text"}
          >
            {action.label}
          </Button>
        ))}
      </DialogActions>
    </Dialog>
  );
}
