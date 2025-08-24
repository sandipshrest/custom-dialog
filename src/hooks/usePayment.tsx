import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  PaymentType,
  PaymentTypeLabel,
  PaymentTypeLabels,
} from "../lib/constants/paymentType";
import { v4 as uuidv4 } from "uuid";

export type PaymentMethod = {
  id: string;
  method: PaymentType;
  amount: number;
  remainingAmount?: number;
  enabledButtons?: PaymentTypeLabel[];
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
      enabledButtons: PaymentTypeLabels,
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
          enabledButtons: PaymentTypeLabels,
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

    const lastPayment = payments[payments.length - 1];
    const enabledButtons = PaymentTypeLabels?.filter(({ value }) => {
      if (
        value === PaymentType.CREDIT_CARD ||
        value === PaymentType.DEBIT_CARD
      ) {
        return true;
      }
      if (value === PaymentType.OTHER) {
        if (lastPayment.method === PaymentType.CASH) {
          return false;
        }
        return true;
      }
      if (value === PaymentType.CASH) {
        if (lastPayment.method === PaymentType.OTHER) {
          return true;
        }
        return false;
      }
      // Disable cash if already used
      if (
        lastPayment.method === PaymentType.CASH &&
        value !== PaymentType.CASH
      ) {
        return false;
      }
    });

    const newPayment: PaymentMethod = {
      id: uuidv4(),
      method: newMethod,
      amount: Number(remainingTotal.toFixed(2)),
      remainingAmount: 0,
      enabledButtons,
    };

    setPayments((prev) => [...prev, newPayment]);
  }, [remainingTotal, usedMethods]);

  const updatePaymentMethod = useCallback(
    (id: string, method: PaymentType, index: number) => {
      setPayments((payments) => {
        const prevPayments: PaymentMethod[] = payments.slice(0, index);

        const currentPayment: PaymentMethod = payments.find(
          (p) => p.id === id
        ) as PaymentMethod;

        const nextPayments: PaymentMethod[] = payments.slice(index + 1);
        if (method === PaymentType.CASH) {
          prevPayments?.map((payment) => {
            payment.enabledButtons = PaymentTypeLabels?.filter(
              (btn) => btn.value !== PaymentType.CASH
            );

            return payment;
          });

          nextPayments?.map((payment) => {
            payment.enabledButtons = PaymentTypeLabels?.filter(
              (btn) =>
                btn.value !== PaymentType.CASH &&
                btn.value !== PaymentType.OTHER
            );
            return payment;
          });
        }

        if (method === PaymentType.OTHER) {
          prevPayments?.map((payment) => {
            payment.enabledButtons = PaymentTypeLabels;
            return payment;
          });
          nextPayments?.map((payment) => {
            payment.enabledButtons = PaymentTypeLabels;
            return payment;
          });
        }

        if (
          method === PaymentType.CREDIT_CARD ||
          method === PaymentType.DEBIT_CARD
        ) {
          prevPayments?.map((payment) => {
            payment.enabledButtons = PaymentTypeLabels;
            return payment;
          });

          nextPayments?.map((payment) => {
            payment.enabledButtons = PaymentTypeLabels?.filter(
              (btn) => btn.value !== PaymentType.CASH
            );
            return payment;
          });
        }

        return [
          ...prevPayments,
          { ...currentPayment, method },
          ...nextPayments,
        ];
      });
    },
    []
  );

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

  return {
    totalPayment,
    setTotalPayment,
    remainingTotal,
    payments,
    setPayments,
    handleAddPayment,
    updatePaymentMethod,
    updatePaymentAmount,
    formatCurrency,
    defaultPayment,
  };
};

export default usePayment;
