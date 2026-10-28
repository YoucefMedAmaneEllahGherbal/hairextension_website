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
    // Only poll if the order is still pending settlement
    if (currentStatus !== "EN_ATTENTE_PAIEMENT") return;

    let attempts = 0;
    const maxAttempts = 12; // 12 * 2.5s = 30 seconds max auto-refresh

    const interval = setInterval(() => {
      attempts += 1;
      router.refresh();

      if (attempts >= maxAttempts) {
        clearInterval(interval);
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [currentStatus, router]);

  return null;
}
