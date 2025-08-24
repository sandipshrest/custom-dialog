"use client";

import usePayment from "@/hooks/usePayment";
import { PaymentTypeLabels } from "@/lib/constants/paymentType";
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
} from "@mui/material";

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
  const { totalPayment, payments, handleAddPayment } = usePayment();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="dialog-title"
      aria-describedby="dialog-description"
    >
      <DialogTitle id="dialog-title">{title}</DialogTitle>
      <DialogContent className="space-y-4">
        <DialogContentText className="!mb-4 !text-black !text-xl !font-semibold">
          Payment receipt total: {totalPayment}{" "}
        </DialogContentText>
        {payments?.map((payment) => (
          <div className="space-y-1" key={payment.id}>
            <ButtonGroup fullWidth size="small" color="primary">
              {PaymentTypeLabels?.map(({ label, value }, index) => (
                <Button
                  className="!w-[300px]"
                  variant={value === payment.method ? "contained" : "outlined"}
                  key={value}
                >
                  {label}
                </Button>
              ))}
            </ButtonGroup>
            <div className="flex items-center gap-4">
              <Input value={payment.amount} />
              <p>Remaiing: {payment.remainingAmount}</p>
            </div>
          </div>
        ))}
        <Button variant="outlined" onClick={handleAddPayment}>
          Add Payment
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
