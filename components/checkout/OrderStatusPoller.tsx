"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

interface OrderStatusPollerProps {
  currentStatus: string;
}

export default function OrderStatusPoller({
  currentStatus,
}: OrderStatusPollerProps) {
  const router = useRouter();

  useEffect(() => {
    // Only poll if the order is still pending
    if (currentStatus !== "EN_ATTENTE_PAIEMENT") return;

    let attempts = 0;
    const maxAttempts = 5;

    const interval = setInterval(() => {
      attempts += 1;
      router.refresh();

      if (attempts >= maxAttempts) {
        clearInterval(interval);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [currentStatus, router]);

  return null;
}
