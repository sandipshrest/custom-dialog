export enum PaymentType {
  CREDIT_CARD = "CREDIT_CARD",
  DEBIT_CARD = "DEBIT_CARD",
  CASH = "CASH",
  OTHER = "OTHER",
}

export type PaymentTypeLabel = {
  label: string;
  value: PaymentType;
};

export const PaymentTypeLabels: PaymentTypeLabel[] = [
  {
    label: "Debit Card",
    value: PaymentType.DEBIT_CARD,
  },
  {
    label: "Credit Card",
    value: PaymentType.CREDIT_CARD,
  },
  {
    label: "Cash",
    value: PaymentType.CASH,
  },
  {
    label: "Other",
    value: PaymentType.OTHER,
  },
];
