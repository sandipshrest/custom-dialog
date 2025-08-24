import React, { useState, useEffect, useCallback, useMemo } from "react";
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

  // Create a memoized defaultPayment to avoid recreation on each render
  const defaultPayment = useMemo(
    () => ({
      id: uuidv4(),
      method: PaymentType.DEBIT_CARD,
      amount: totalPayment,
      remainingAmount: 0,
    }),
    [totalPayment]
  );

  const [payments, setPayments] = useState<PaymentMethod[]>([]);

  // Initialize payments with defaultPayment when the component mounts
  useEffect(() => {
    if (payments.length === 0) {
      setPayments([
        {
          id: uuidv4(),
          method: PaymentType.DEBIT_CARD,
          amount: totalPayment,
          remainingAmount: 0,
        },
      ]);
    }
  }, [payments.length, totalPayment]);

  // Update usedMethods and calculate remaining amounts whenever payments change
  useEffect(() => {
    // Update used methods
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
  }, [payments, totalPayment]);

  // Separate effect to update the remaining amounts
  // This prevents the infinite loop by not having setPayments dependent on payments
  useEffect(() => {
    // Skip calculation if no payments
    if (!payments.length) return;

    // Calculate remaining amounts for each payment without creating a new payments array
    let runningTotal = 0;
    const updatedPayments = payments.map((payment) => {
      runningTotal += payment.amount;
      const remainingAfterThisPayment = Math.max(
        0,
        totalPayment - runningTotal
      );
      return {
        ...payment,
        remainingAmount: remainingAfterThisPayment,
      };
    });

    // Only update if the remaining amounts have changed
    const hasChanged = updatedPayments.some(
      (payment, index) =>
        payment.remainingAmount !== payments[index].remainingAmount
    );

    if (hasChanged) {
      setPayments(updatedPayments);
    }
  }, [totalPayment, payments.length]);

  const handleAddPayment = useCallback(() => {
    if (remainingTotal <= 0) return;

    // Always set the default payment method to DEBIT_CARD
    const newMethod: PaymentType = PaymentType.DEBIT_CARD;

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
      // Find the payment to update
      const paymentIndex = prevPayments.findIndex((p) => p.id === id);
      if (paymentIndex === -1) return prevPayments;

      // Create a new array with the updated payment
      const updatedPayments = [...prevPayments];
      updatedPayments[paymentIndex] = {
        ...updatedPayments[paymentIndex],
        amount,
      };

      return updatedPayments;
    });
  }, []);

  // Check if a method should be disabled
  const isMethodDisabled = useCallback(
    (method: PaymentType, paymentId?: string): boolean => {
      // For a specific payment, check if switching to this method should be disabled
      if (paymentId) {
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
    defaultPayment,
  };
};

export default usePayment;
