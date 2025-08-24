import React, { useState } from "react";
import { PaymentType } from "../lib/constants/paymentType";
import { v4 as uuidv4 } from "uuid";

export type PaymentMethod = {
  id: string;
  method: PaymentType;
  amount: number;
  remainingAmount?: number;
};

const usePayment = () => {
  const [totalPayment, setTotalPayment] = useState<number>(300.3);

  const defaultPayment: PaymentMethod = {
    id: uuidv4(),
    method: PaymentType.DEBIT_CARD,
    amount: totalPayment,
    remainingAmount: 0,
  };

  const [payments, setPayments] = useState<PaymentMethod[]>([defaultPayment]);

  const handleAddPayment = () => {};

  return {
    totalPayment,
    setTotalPayment,
    payments,
    setPayments,
    handleAddPayment,
  };
};

export default usePayment;
