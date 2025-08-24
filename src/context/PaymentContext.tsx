"use client";

import React, { createContext, useContext, ReactNode } from "react";
import usePayment, { PaymentMethod } from "@/hooks/usePayment";
import { PaymentType } from "@/lib/constants/paymentType";

// Define the shape of the context
interface PaymentContextType {
  totalPayment: number;
  setTotalPayment: React.Dispatch<React.SetStateAction<number>>;
  remainingTotal: number;
  payments: PaymentMethod[];
  setPayments: React.Dispatch<React.SetStateAction<PaymentMethod[]>>;
  handleAddPayment: () => void;
  updatePaymentMethod: (id: string, method: PaymentType) => void;
  updatePaymentAmount: (id: string, amount: number) => void;
  isMethodDisabled: (method: PaymentType, paymentId?: string) => boolean;
  formatCurrency: (amount: number) => string;
  defaultPayment: PaymentMethod;
}

// Create the context with a default value
const PaymentContext = createContext<PaymentContextType | undefined>(undefined);

// Provider component
export function PaymentProvider({ children }: { children: ReactNode }) {
  const paymentData = usePayment();
  
  return (
    <PaymentContext.Provider value={paymentData}>
      {children}
    </PaymentContext.Provider>
  );
}

// Custom hook to use the payment context
export function usePaymentContext() {
  const context = useContext(PaymentContext);
  if (context === undefined) {
    throw new Error("usePaymentContext must be used within a PaymentProvider");
  }
  return context;
}
