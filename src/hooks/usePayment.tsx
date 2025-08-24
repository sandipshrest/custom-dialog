import React, { useState } from "react";
import { PaymentType } from "../lib/constants/paymentType";
import { v4 as uuidv4 } from "uuid";

export type PaymentMethod = {
  id: string;
  method: PaymentType;
  amount: number;
};

const defaultPayment: PaymentMethod = {
  id: uuidv4(),
  method: PaymentType.DEBIT_CARD,
  amount: 0,
};

const usePayment = ({}) => {
  const [totalPayment, setTotalPayment] = useState<number>(300.3);
  const [payments, setPayments] = useState<PaymentMethod[]>([defaultPayment]);

  return {
    totalPayment,
    setTotalPayment,
    payments,
    setPayments,
  };
};

export default usePayment;
