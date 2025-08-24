export enum PaymentType {
  CREDIT_CARD = "CREDIT_CARD",
  DEBIT_CARD = "DEBIT_CARD",
  CASH = "CASH",
  OTHER = "OTHER",
}

export const PaymentTypeLabels: Record<PaymentType, string> = {
  [PaymentType.CREDIT_CARD]: "Credit Card",
  [PaymentType.DEBIT_CARD]: "Debit Card",
  [PaymentType.CASH]: "Cash",
  [PaymentType.OTHER]: "Other",
};
