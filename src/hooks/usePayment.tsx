import React, { useState, useEffect, useCallback } from "react";
import { PaymentType } from "../lib/constants/paymentType";
import { v4 as uuidv4 } from "uuid";

export type PaymentMethod = {
  id: string;
  method: PaymentType;
  amount: number;
  remainingAmount?: number;
};

// Format currency for display
const formatCurrency = (amount: number): string => {
  return amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const usePayment = () => {
  const [totalPayment, setTotalPayment] = useState<number>(300.3);
  const [remainingTotal, setRemainingTotal] = useState<number>(totalPayment);

  // Track which payment methods are used
  const [usedMethods, setUsedMethods] = useState<Set<PaymentType>>(new Set());

  const defaultPayment: PaymentMethod = {
    id: uuidv4(),
    method: PaymentType.DEBIT_CARD,
    amount: totalPayment,
    remainingAmount: 0,
  };

  const [payments, setPayments] = useState<PaymentMethod[]>([defaultPayment]);

  // Update usedMethods whenever payments change
  useEffect(() => {
    const methods = new Set<PaymentType>();
    payments.forEach((payment) => methods.add(payment.method));
    setUsedMethods(methods);

    // Calculate remaining total
    const totalPaid = payments.reduce(
      (sum, payment) => sum + payment.amount,
      0
    );
    const remaining = Math.max(0, totalPayment - totalPaid);
    setRemainingTotal(remaining);

    // Update remaining amounts for each payment
    let runningTotal = 0;
    setPayments((prevPayments) =>
      prevPayments.map((payment, index) => {
        runningTotal += payment.amount;
        const remainingAfterThisPayment = Math.max(
          0,
          totalPayment - runningTotal
        );
        return {
          ...payment,
          remainingAmount: remainingAfterThisPayment,
        };
      })
    );
  }, [payments, totalPayment]);

  const handleAddPayment = useCallback(() => {
    if (remainingTotal <= 0) return;

    // Determine which payment method is available
    let newMethod: PaymentType = PaymentType.DEBIT_CARD;

    // If cash is used, don't allow another cash payment
    if (usedMethods.has(PaymentType.CASH)) {
      // Prefer debit, then credit, then other
      if (!usedMethods.has(PaymentType.DEBIT_CARD)) {
        newMethod = PaymentType.DEBIT_CARD;
      } else if (!usedMethods.has(PaymentType.CREDIT_CARD)) {
        newMethod = PaymentType.CREDIT_CARD;
      } else {
        newMethod = PaymentType.OTHER;
      }
    }
    // If credit/debit is used, don't allow cash
    else if (
      usedMethods.has(PaymentType.CREDIT_CARD) ||
      usedMethods.has(PaymentType.DEBIT_CARD)
    ) {
      if (!usedMethods.has(PaymentType.DEBIT_CARD)) {
        newMethod = PaymentType.DEBIT_CARD;
      } else if (!usedMethods.has(PaymentType.CREDIT_CARD)) {
        newMethod = PaymentType.CREDIT_CARD;
      } else {
        newMethod = PaymentType.OTHER;
      }
    } else {
      // No restrictions yet, we can use any payment method
      newMethod = PaymentType.DEBIT_CARD; // Default to debit card
    }

    const newPayment: PaymentMethod = {
      id: uuidv4(),
      method: newMethod,
      amount: Number(remainingTotal.toFixed(2)),
      remainingAmount: 0,
    };

    setPayments((prev) => [...prev, newPayment]);
  }, [remainingTotal, usedMethods]);

  const updatePaymentMethod = useCallback((id: string, method: PaymentType) => {
    setPayments((prevPayments) =>
      prevPayments.map((payment) => {
        if (payment.id === id) {
          return {
            ...payment,
            method,
          };
        }
        return payment;
      })
    );
  }, []);

  const updatePaymentAmount = useCallback((id: string, amount: number) => {
    setPayments((prevPayments) => {
      // Get the payment to update
      const paymentToUpdate = prevPayments.find((p) => p.id === id);
      if (!paymentToUpdate) return prevPayments;

      // Update the payment
      return prevPayments.map((payment) =>
        payment.id === id ? { ...payment, amount } : payment
      );
    });
  }, []);

  // Check if a method should be disabled
  const isMethodDisabled = useCallback(
    (method: PaymentType, paymentId?: string): boolean => {
      // For a specific payment, check if switching to this method should be disabled
      if (paymentId) {
        const currentPayment = payments.find((p) => p.id === paymentId);
        const otherPayments = payments.filter((p) => p.id !== paymentId);

        // Check if method is already used by other payments
        const otherMethodsUsed = new Set<PaymentType>();
        otherPayments.forEach((p) => otherMethodsUsed.add(p.method));

        // If cash is already used in any other payment, disable cash for this payment
        if (
          otherMethodsUsed.has(PaymentType.CASH) &&
          method === PaymentType.CASH
        ) {
          return true;
        }

        // If cash is already used, disable other payment methods for this payment
        if (
          otherMethodsUsed.has(PaymentType.CASH) &&
          method === PaymentType.OTHER
        ) {
          return true;
        }

        // If credit or debit is used in any other payment, disable cash for this payment
        if (
          (otherMethodsUsed.has(PaymentType.CREDIT_CARD) ||
            otherMethodsUsed.has(PaymentType.DEBIT_CARD)) &&
          method === PaymentType.CASH
        ) {
          return true;
        }
      } else {
        // For new payments, check if method should be disabled based on existing payments

        // If cash is already used in any payment, disable cash for new payments
        if (usedMethods.has(PaymentType.CASH) && method === PaymentType.CASH) {
          return true;
        }

        // If cash is already used, disable other payment methods for new payments
        if (usedMethods.has(PaymentType.CASH) && method === PaymentType.OTHER) {
          return true;
        }

        // If credit or debit is used, disable cash for new payments
        if (
          (usedMethods.has(PaymentType.CREDIT_CARD) ||
            usedMethods.has(PaymentType.DEBIT_CARD)) &&
          method === PaymentType.CASH
        ) {
          return true;
        }
      }

      return false;
    },
    [usedMethods, payments]
  );

  return {
    totalPayment,
    setTotalPayment,
    remainingTotal,
    payments,
    setPayments,
    handleAddPayment,
    updatePaymentMethod,
    updatePaymentAmount,
    isMethodDisabled,
    formatCurrency,
  };
};

export default usePayment;
